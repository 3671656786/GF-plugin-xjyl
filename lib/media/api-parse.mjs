// lib/media/api-parse.mjs —— 3.5.9-rc.2：ParseFlow 视频解析 API 接口（默认解析引擎）
// 参考完整插件 GF-plugin-parseflow：
//   接口：POST {地址}/api/v1/media/parse
//   请求头：Content-Type: application/json / Authorization: Bearer <apk_...>
//   请求体：{ text: "<链接或分享文案>" }
//   返回：json.data → platformName/platform/title/author/description/cover/videoUrl/audioUrl/images/downloadHeaders
// 失败自动重试：网络错误 / 超时 / 429 / 5xx 重试（间隔 3 秒，最多 2 次）；400/401/403/422 不重试。
// 密钥与地址存插件控制台配置（dataPath/config.json）：解析接口密钥 / 解析接口地址。
import { S } from "./../core/base.mjs?v=v1797591139340";
import { 读控制台配置, 写控制台配置 } from "./../admin/admin.mjs?v=v1797591139340";
import { detectPlatform } from "./parse.mjs?v=v1797591139340";

export const 默认解析接口地址 = "https://api.xiaoxiaoqi.xyz";
const 请求超时毫秒 = 60000;
const 重试间隔毫秒 = 3000;
const 最多重试 = 2;

/** 读取解析接口配置（地址 / 密钥 / 是否已配置） */
export function 读解析接口配置(ctx) {
  let c = {};
  try { c = 读控制台配置(ctx) || {}; } catch (e) { c = {}; }
  const 地址 = (S(c["解析接口地址"]).trim() || 默认解析接口地址).replace(/\/+$/, "");
  const 密钥 = S(c["解析接口密钥"]).trim();
  return { 地址, 密钥, 已配置: !!密钥 };
}

/** 保存解析接口密钥（空字符串 = 清除） */
export function 保存解析接口密钥(ctx, 密钥) {
  写控制台配置(ctx, { 解析接口密钥: S(密钥).trim() });
}

/** 保存解析接口地址（留空恢复默认） */
export function 保存解析接口地址(ctx, 地址) {
  const v = S(地址).trim().replace(/\/+$/, "");
  写控制台配置(ctx, { 解析接口地址: v || 默认解析接口地址 });
}

/** 密钥脱敏显示 */
export function 脱敏密钥(key) {
  const k = S(key);
  if (!k) return "";
  return k.length <= 8 ? k.slice(0, 2) + "…" + k.slice(-2) : k.slice(0, 6) + "…" + k.slice(-4);
}

/* 按 HTTP 状态码给出面向普通用户的中文提示（同 GF-plugin-parseflow） */
const HTTP提示 = {
  400: "参数错误：分享文本可能为空或超过 4096 字符上限",
  401: "接口密钥无效或已过期：主人请发 `星甲解析密钥 <apk_...>` 或到控制台「设置 → 解析接口」检查密钥",
  403: "接口账号被禁用或积分不足：请到 ParseFlow 用户中心检查账号状态",
  404: "解析接口不存在：请检查解析接口地址配置是否正确",
  405: "请求方式不允许：请联系接口服务端排查",
  422: "平台未识别或解析失败：请确认链接来自受支持的平台且分享链接有效",
  429: "请求过于频繁（触发限流）：请稍后重试",
  500: "解析服务内部错误：请稍后重试",
  503: "解析服务已暂停：请稍后再试"
};

function 组装错误(status, json) {
  const 详情 = S(json && json.message).trim();
  const 提示 = HTTP提示[status] || "";
  const 请求号 = json && json.requestId ? "（请求ID " + json.requestId + "）" : "";
  let msg;
  if (提示) msg = 提示 + (详情 ? "（服务端信息：" + 详情 + "）" : "") + 请求号;
  else {
    const 码 = json && json.code !== undefined && json.code !== null ? "HTTP " + status + " / code " + json.code : "HTTP " + status;
    msg = (详情 || 码) + 请求号 + (详情 ? "（" + 码 + "）" : "");
  }
  const e = new Error(msg);
  e.retryable = status === 429 || status === 500 || status === 502 || status === 503;
  return e;
}

/* 单次请求（不含重试），成功返回 json.data */
async function 请求一次(地址, 密钥, 文本) {
  let res;
  try {
    res = await fetch(地址 + "/api/v1/media/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + 密钥 },
      body: JSON.stringify({ text: 文本 }),
      signal: AbortSignal.timeout(请求超时毫秒)
    });
  } catch (e) {
    const 超时 = e && (e.name === "TimeoutError" || e.name === "AbortError");
    const err = new Error(超时
      ? "解析接口请求超时（" + Math.round(请求超时毫秒 / 1000) + " 秒没有响应），请稍后重试"
      : "无法连接解析接口：" + (e && e.message ? e.message : String(e)));
    err.retryable = true;
    throw err;
  }
  const json = await res.json().catch(() => ({ code: res.status, message: "HTTP " + res.status }));
  if (res.status < 200 || res.status >= 300) throw 组装错误(res.status, json);
  const data = json && json.data;
  if (!data || typeof data !== "object") {
    const err = new Error("解析接口返回数据为空");
    err.retryable = false;
    throw err;
  }
  // 3.5.9-rc.2：meta 携带本次请求耗时 / 限流 / 积分消耗（失败时为 0）
  return { data, meta: (json && json.meta && typeof json.meta === "object") ? json.meta : {} };
}

/* 3.5.9-rc.2：把响应 meta 归一化（兼容 rateLimit / ratelimit 两种写法，缺失一律 null） */
function 解析元信息(meta) {
  const m = (meta && typeof meta === "object") ? meta : {};
  const 限 = (m.rateLimit && typeof m.rateLimit === "object")
    ? m.rateLimit
    : ((m.ratelimit && typeof m.ratelimit === "object") ? m.ratelimit : {});
  const 数 = (v) => {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  return {
    耗时毫秒: 数(m.elapsedMs),
    限流上限: 数(限.limit),
    限流剩余: 数(限.remaining),
    消耗积分: 数(m.creditsCost),
    剩余积分: 数(m.creditsRemaining)
  };
}

/* 平台名 → 星甲平台代码兜底（接口返回的平台字段与链接识别互相补位） */
function 平台代码(url, data) {
  const 识别 = detectPlatform(url);
  if (识别) return 识别;
  const s = (S(data && data.platform) + " " + S(data && data.platformName)).toLowerCase();
  if (/blbl|bili|哔哩|b站/.test(s)) return "blbl";
  if (/douyin|dy|抖音/.test(s)) return "dy";
  if (/xhs|xiaohongshu|rednote|小红书/.test(s)) return "xhs";
  if (/kuaishou|ks|快手/.test(s)) return "ks";
  if (/tiktok|tt/.test(s)) return "tt";
  if (/youtube|yt/.test(s)) return "yt";
  if (/twitter|(^|\s)x(\s|$)|推特/.test(s)) return "x";
  if (/telegram|tg/.test(s)) return "tg";
  return "";
}

/* 把接口 data 归一化成星甲解析结果结构（与 lib/media/parse.mjs 的 parseLink 返回一致） */
function 归一化(url, data, meta) {
  const 图 = Array.isArray(data.images) ? data.images.map((x) => S(x)).filter((x) => /^https?:\/\//i.test(x)) : [];
  const 视频 = /^https?:\/\//i.test(S(data.videoUrl)) ? S(data.videoUrl) : (/^https?:\/\//i.test(S(data.audioUrl)) ? S(data.audioUrl) : "");
  const 下载头 = (() => {
    if (!data.downloadHeaders || typeof data.downloadHeaders !== "object") return undefined;
    const o = {};
    for (const [k, v] of Object.entries(data.downloadHeaders)) {
      if (/^[A-Za-z0-9-]+$/.test(k) && (typeof v === "string" || typeof v === "number")) o[k] = String(v);
    }
    return Object.keys(o).length ? o : undefined;
  })();
  const 统计 = (() => {
    const s = data.stats && typeof data.stats === "object" ? Object.assign({}, data.stats) : {};
    if (!s.views) {
      const v = Number(data.views ?? data.viewCount ?? data.playCount);
      if (Number.isFinite(v) && v > 0) s.views = v;
    }
    return s;
  })();
  const 时长 = data.duration ?? data.durationSec ?? null;
  // 3.5.9-rc.2：视频大小（sizeText 如 "93.71MB"，未知为空串；videoSizeMb 数值，未知为 null）
  const 大小文本 = S(data.sizeText).trim();
  const 大小MB = (() => {
    const v = data.videoSizeMb;
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
  })();
  return {
    ok: true,
    platform: 平台代码(url, data),
    platformName: S(data.platformName || data.platform),
    type: 视频 ? "video" : (图.length ? "image" : "text"),
    title: S(data.title).slice(0, 120) || "链接解析",
    author: S(data.author),
    cover: /^https?:\/\//i.test(S(data.cover)) ? S(data.cover) : (图[0] || ""),
    videoUrl: 视频,
    images: 图,
    description: S(data.description).slice(0, 200),
    duration: 时长 === "" ? null : 时长,
    stats: 统计,
    downloadHeaders: 下载头,
    大小文本,
    视频大小MB: 大小MB,
    接口信息: 解析元信息(meta),
    来源: "接口解析"
  };
}

/**
 * 接口解析：带失败自动重试（网络/超时/429/5xx），返回与 parseLink 相同结构
 *   { ok:true, platform, type, title, author, cover, videoUrl, images, description, duration, stats, downloadHeaders }
 *   或 { ok:false, platform:"", message:"..." }
 */
export async function 接口解析(ctx, url, 日志) {
  const 配置 = 读解析接口配置(ctx);
  if (!配置.已配置) {
    return {
      ok: false, platform: "", type: "", title: "", author: "", cover: "", videoUrl: "", images: [], description: "", duration: null,
      message: "未配置解析接口密钥：主人请发 `星甲解析密钥 <apk_...>`，或到控制台「设置 → 解析接口」填写。也可在群里发 `星甲开启旧版解析` 改用旧版解析。"
    };
  }
  const 文本 = S(url).trim();
  if (!文本) return { ok: false, platform: "", type: "", title: "", author: "", cover: "", videoUrl: "", images: [], description: "", duration: null, message: "请提供链接或分享文案" };
  let 最后错误 = null;
  for (let 次 = 0; 次 <= 最多重试; 次++) {
    try {
      const { data, meta } = await 请求一次(配置.地址, 配置.密钥, 文本);
      return 归一化(文本, data, meta);
    } catch (e) {
      最后错误 = e;
      if (!e.retryable || 次 >= 最多重试) break;
      try { if (ctx && ctx.logger && ctx.logger.warn) ctx.logger.warn("[xjyl] 接口解析失败（第 " + (次 + 1) + " 次），3 秒后重试：" + (e && e.message ? e.message : e)); } catch (x) { /* ignore */ }
      await new Promise((r) => setTimeout(r, 重试间隔毫秒));
    }
  }
  return {
    ok: false, platform: "", type: "", title: "", author: "", cover: "", videoUrl: "", images: [], description: "", duration: null,
    message: (最后错误 && 最后错误.message) ? 最后错误.message : "接口解析失败"
  };
}

export default 接口解析;
