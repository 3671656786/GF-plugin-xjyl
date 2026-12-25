// lib/media/parseCmd.mjs —— 3.5.9-rc.2 解析命令 + 群自动解析开关
// 3.5.9-rc.1：默认解析引擎改为 ParseFlow 接口（lib/media/api-parse.mjs）；旧版解析引擎保留为群级开关（默认关，可手动开启）
import { S, dget, dset, escMd, mdImg } from "./../core/base.mjs?v=v1797591139340";
import { reply, row, btn, sendVideo, sendMedia } from "./../core/qq.mjs?v=v1797591139340";
import { isGm } from "./../core/util.mjs?v=v1797591139340";
import { isOwner } from "./../admin/admin.mjs?v=v1797591139340";
import { parseLink, findUrl, detectPlatform, 平台名 } from "./parse.mjs?v=v1797591139340";
import { 上传视频取信息, 预检体积, 上传体积上限 } from "./upload-video.mjs?v=v1797591139340";
import { 接口解析, 读解析接口配置, 保存解析接口密钥, 脱敏密钥 } from "./api-parse.mjs?v=v1797591139340";

const 档开关 = "游戏数据/设置/自动解析.json";   // key=群openid → "开"/"关"
// 3.5.8-rc.4：老版 B站解析样式开关（默认关）—— 仅在旧版解析开启时对 B站 生效
const 档老版样式 = "游戏数据/设置/老版解析样式.json";
// 3.5.9-rc.1：旧版解析引擎开关（默认关）—— 开启后本群改用旧版解析（宿主/本地各平台解析），关闭用接口解析
const 档旧版解析 = "游戏数据/设置/旧版解析.json";

export function 自动解析开(ctx, 群) {
  return ds2(ctx, 档开关, S(群)) === "开";
}
// 默认关：读档异常 / 私聊 / 无记录一律返回 false，保证不会误入老版样式
export function 老版解析样式开(ctx, 群) {
  const g = S(群);
  if (!g) return false;
  try { return ds2(ctx, 档老版样式, g) === "开"; } catch (e) { return false; }
}
// 3.5.9-rc.1：旧版解析开关（默认关；读档异常 / 私聊 / 无记录一律 false → 走接口解析）
export function 旧版解析开(ctx, 群) {
  const g = S(群);
  if (!g) return false;
  try { return ds2(ctx, 档旧版解析, g) === "开"; } catch (e) { return false; }
}
function ds2(ctx, rel, key) {
  const v = dget(ctx, rel, key, "");
  return v === undefined || v === null ? "" : String(v);
}

// 3.5.8-rc.4：老版解析样式开关命令（群主/管理员/主人）
export async function 老版解析样式开关(ctx, t, ev, 开) {
  const g = S(t && t.group_openid);
  if (!g) { await reply(ctx, t, "老版解析样式只能在群里开关。", { 标题: "⚙️ 老版解析样式" }); return; }
  const ok = (() => { try { return isGm(ev) || isOwner(ctx, ev); } catch (e) { return false; } })();
  if (!ok) {
    await reply(ctx, t, "只有群主 / 管理员 / 主人可以设置老版解析样式。", { 标题: "⚙️ 权限不足" });
    return;
  }
  dset(ctx, 档老版样式, g, 开 ? "开" : "关");
  const 另一词 = 开 ? "星甲关闭老版解析样式" : "星甲开启老版解析样式";
  await reply(ctx, t, [
    "## ⚙️ 老版解析样式已" + (开 ? "开启" : "关闭"),
    "",
    "> " + (开
      ? "本群 **B站链接** 将使用老版卡片样式（元信息 + 封面 + 视频本体）。仅在本群开启「旧版解析」时生效；老版样式不支持体积预检，大视频可能发送失败。"
      : "本群 B站链接恢复新版解析（含体积预检、分片上传、四阶段提示）。"),
    "> 设置只对**本群**生效，默认关闭。",
    "",
    "> 旧版解析开关：`星甲开启旧版解析` / `星甲关闭旧版解析`",
    "> 恢复：`" + 另一词 + "`"
  ].join("\n"), {
    标题: "⚙️ 老版解析样式" + (开 ? "开启" : "关闭"),
    行组: [row(btn("lp1", 开 ? "关闭老版解析样式" : "开启老版解析样式", 开 ? "关闭老版解析样式" : "开启老版解析样式"), btn("lp2", "解析帮助", "解析帮助"))]
  });
}

// 3.5.9-rc.1：旧版解析开关命令（群主/管理员/主人，默认关）
export async function 旧版解析开关(ctx, t, ev, 开) {
  const g = S(t && t.group_openid);
  if (!g) { await reply(ctx, t, "旧版解析只能在群里开关。", { 标题: "⚙️ 旧版解析" }); return; }
  const ok = (() => { try { return isGm(ev) || isOwner(ctx, ev); } catch (e) { return false; } })();
  if (!ok) {
    await reply(ctx, t, "只有群主 / 管理员 / 主人可以设置旧版解析。", { 标题: "⚙️ 权限不足" });
    return;
  }
  dset(ctx, 档旧版解析, g, 开 ? "开" : "关");
  const 另一词 = 开 ? "星甲关闭旧版解析" : "星甲开启旧版解析";
  await reply(ctx, t, [
    "## ⚙️ 旧版解析已" + (开 ? "开启" : "关闭"),
    "",
    "> " + (开
      ? "本群改用**旧版解析引擎**（宿主引擎 + 本地各平台解析），不消耗接口额度；B站可再开启「老版解析样式」使用老卡片。"
      : "本群默认使用 **ParseFlow 接口解析**（需配置接口密钥）。"),
    "> 设置只对**本群**生效，默认关闭。网盘链接始终走旧版本地识别。",
    "",
    "> 恢复：`" + 另一词 + "`"
  ].join("\n"), {
    标题: "⚙️ 旧版解析" + (开 ? "开启" : "关闭"),
    行组: [row(btn("op1", 开 ? "关闭旧版解析" : "开启旧版解析", 开 ? "星甲关闭旧版解析" : "星甲开启旧版解析"), btn("op2", "解析帮助", "解析帮助"))]
  });
}

// 3.5.9-rc.1：解析接口密钥命令（主人）—— 查看 / 设置 / 清除；与控制台「设置 → 解析接口」共用同一配置
export async function 解析密钥命令(ctx, t, u, ev, 参数) {
  const 主人 = (() => { try { return isOwner(ctx, ev); } catch (e) { return false; } })();
  if (!主人) { await reply(ctx, t, "只有主人可以查看或设置解析接口密钥。", { 标题: "🔑 解析接口密钥" }); return; }
  const p = S(参数).trim();
  const 配置 = 读解析接口配置(ctx);
  if (!p) {
    await reply(ctx, t, [
      "## 🔑 解析接口密钥",
      "接口地址：`" + 配置.地址 + "`",
      "当前状态：" + (配置.已配置 ? "**已配置**（" + 脱敏密钥(配置.密钥) + "）" : "**未配置**"),
      "默认解析：**接口解析**（旧版解析需群主/管理员/主人在群里发 `星甲开启旧版解析`）",
      "",
      "设置：`星甲解析密钥 <apk_...>`（密钥在 ParseFlow 用户中心 → API 密钥 创建）",
      "清除：`星甲解析密钥 清除`",
      "> 也可在控制台「设置 → 解析接口」填写，两处共用同一配置。"
    ].join("\n"), {
      标题: "🔑 解析接口密钥",
      行组: [row(btn("pk1", "解析帮助", "解析帮助"), btn("pk2", "菜单", "菜单"))]
    });
    return;
  }
  if (/^(清除|清空|删除|取消|off|reset)$/i.test(p)) {
    保存解析接口密钥(ctx, "");
    await reply(ctx, t, "🧹 **已清除解析接口密钥**\n\n之后接口解析会提示未配置密钥；请重新设置，或在群里发 `星甲开启旧版解析` 改用旧版解析。", {
      标题: "🔑 解析接口密钥",
      行组: [row(btn("pk3", "解析帮助", "解析帮助"), btn("pk4", "菜单", "菜单"))]
    });
    return;
  }
  if (!/^apk_\S{4,}$/.test(p)) {
    await reply(ctx, t, "❌ 密钥格式不对：应以 `apk_` 开头（在 ParseFlow 用户中心 → API 密钥 创建）。", { 标题: "🔑 解析接口密钥" });
    return;
  }
  保存解析接口密钥(ctx, p);
  await reply(ctx, t, [
    "## ✅ 解析接口密钥已保存",
    "",
    "> 密钥：" + 脱敏密钥(p),
    "> 接口地址：`" + 读解析接口配置(ctx).地址 + "`",
    "> 默认已使用接口解析；发 `星甲解析 <链接>` 测试。"
  ].join("\n"), {
    标题: "🔑 解析接口密钥",
    行组: [row(btn("pk5", "解析帮助", "解析帮助"), btn("pk6", "菜单", "菜单"))]
  });
}

// 3.5.8-rc.4：统一解析入口 —— 所有路径（手动 / 自动 / 带标题文字）都只走这里。
// 3.5.9-rc.1：默认走接口解析；旧版解析（群级开关，默认关）或网盘链接走旧版解析引擎。
export async function 统一解析(ctx, t, 文本, 静默) {
  const 链 = findUrl(文本);
  if (!链) { if (!静默) await reply(ctx, t, "没找到链接。用法：`星甲解析 <链接>`", { 标题: "🔗 解析" }); return; }
  const 群 = t && t.group_openid;
  const 平台 = detectPlatform(链);
  if (旧版解析开(ctx, 群) || 平台 === "pan") {
    // 旧版模式：B站且开了「老版解析样式」→ 老卡片；其余走旧版解析引擎（宿主/本地）
    if (平台 === "blbl" && 老版解析样式开(ctx, 群)) {
      try {
        const { biliDo } = await import("./music.mjs?v=v1797591139340");
        if (await biliDo(ctx, t, 链)) return;
      } catch (e) {
        if (ctx && ctx.logger && ctx.logger.warn) ctx.logger.warn("[xjyl] 老版解析样式异常，已回退旧版解析:", e && e.message);
      }
    }
    await 发解析结果(ctx, t, 链, 静默);
    return;
  }
  await 接口发解析结果(ctx, t, 链, 静默);
}

// 开关命令（群主/管理员/主人）
export async function 自动解析开关(ctx, t, u, ev, 开) {
  const g = S(t && t.group_openid);
  if (!g) { await reply(ctx, t, "自动解析只能在群里开关。", { 标题: "⚙️ 自动解析" }); return; }
  const ok = isGm(ev) || isOwner(ctx, ev);
  if (!ok) {
    await reply(ctx, t, "只有群主 / 管理员 / 主人可以设置自动解析。", { 标题: "⚙️ 权限不足" });
    return;
  }
  dset(ctx, 档开关, g, 开 ? "开" : "关");
  const 说明 = 开
    ? ["> 本群现在**所有链接都会自动解析**，不需要前缀。", "> 关闭：发 `星甲关闭自动解析`。", "> 手动解析（`星甲解析`）依然可用，两者共存。"]
    : ["> 本群已关闭自动解析。发 `星甲解析 <链接>` 或 `星甲<链接>` 仍可手动解析。"];
  await reply(ctx, t, [
    "## ⚙️ 自动解析已" + (开 ? "开启" : "关闭"),
    ""
  ].concat(说明).join("\n"), {
    标题: "⚙️ 自动解析" + (开 ? "开启" : "关闭"),
    行组: [row(btn("ap1", 开 ? "关闭自动解析" : "开启自动解析", 开 ? "星甲关闭自动解析" : "星甲开启自动解析"), btn("ap2", "解析帮助", "星甲解析帮助"))]
  });
}

// 3.5.9-rc.1：接口解析（ParseFlow 接口）—— 阶段 1 提示后调接口，再交给统一呈现
async function 接口发解析结果(ctx, t, url, 静默) {
  const 平台 = detectPlatform(url);
  await reply(ctx, t, "① 正在解析 " + (平台名[平台] || "链接") + "…", { 标题: "🔗 解析中", 无绑定引导: true, 无耗时: true });
  const r = await 接口解析(ctx, url);
  if (!r.ok) {
    await reply(ctx, t, "① 解析失败：" + escMd(r.message), { 标题: "🔗 解析失败" });
    return;
  }
  await 发送解析结果(ctx, t, url, r, 平台 || r.platform);
}

// 旧版解析（宿主引擎 / 本地各平台解析）并发送结果
export async function 发解析结果(ctx, t, 文本, 静默) {
  const url = findUrl(文本);
  if (!url) { if (!静默) await reply(ctx, t, "没找到链接。用法：`星甲解析 <链接>`", { 标题: "🔗 解析" }); return; }
  const 平台 = detectPlatform(url);
  if (!平台) { if (!静默) await reply(ctx, t, "这个链接不是支持的视频平台（支持 B站/抖音/小红书/快手/TikTok/YouTube/X/Telegram/网盘）。", { 标题: "🔗 解析" }); return; }

  // 阶段 1/4：解析中
  await reply(ctx, t, "① 正在解析 " + (平台名[平台] || "链接") + "…", { 标题: "🔗 解析中", 无绑定引导: true, 无耗时: true });
  const r = await parseLink(url);
  if (!r.ok) {
    await reply(ctx, t, "① 解析失败：" + escMd(r.message), { 标题: "🔗 解析失败" });
    return;
  }
  await 发送解析结果(ctx, t, url, r, 平台);
}

// 阶段 2/4 ~ 4/4：解析成功展示 → 体积预检 → 上传视频（接口/旧版共用）
async function 发送解析结果(ctx, t, url, r, 平台) {
  // 阶段 2/4：解析成功（元信息 + 封面 + 图集）
  const 平台码 = r.platform || 平台;
  // 3.5.9-rc.2：第二步「解析成功」展示接口返回的 大小 / 耗时 / 限流 / 积分 字段
  const 信息 = (r && r.接口信息) || {};
  const 大小 = (() => {
    const t = S(r.大小文本).trim();
    if (t) return t;
    const n = r.视频大小MB;
    return (typeof n === "number" && Number.isFinite(n)) ? n.toFixed(2) + "MB" : "";
  })();
  const 耗时 = (() => {
    const ms = 信息.耗时毫秒;
    if (typeof ms !== "number" || !Number.isFinite(ms)) return "";
    return ms >= 1000 ? (ms / 1000).toFixed(2) + " 秒" : Math.round(ms) + " 毫秒";
  })();
  const 限流 = (() => {
    const 上限 = 信息.限流上限, 剩余 = 信息.限流剩余;
    if (typeof 剩余 === "number" && typeof 上限 === "number") return "剩余 " + 剩余 + " / 上限 " + 上限;
    if (typeof 剩余 === "number") return "剩余 " + 剩余;
    if (typeof 上限 === "number") return "上限 " + 上限;
    return "";
  })();
  const lines = [
    "## " + escMd(r.title || "链接解析"),
    "",
    "② **解析成功** · " + (平台名[平台码] || r.platformName || 平台码) + (r.type ? " · " + (r.type === "image" ? "图文" : "视频") : ""),
    r.author ? "**作者** " + escMd(r.author) : "",
    r.duration ? "**时长** " + (typeof r.duration === "number" ? r.duration + " 秒" : r.duration) : "",
    r.stats && r.stats.views ? "**播放** " + r.stats.views : "",
    大小 ? "**大小** " + escMd(大小) : "",
    耗时 ? "**耗时** " + 耗时 : "",
    限流 ? "**限流** " + 限流 : "",
    typeof 信息.消耗积分 === "number" ? "**消耗积分** " + 信息.消耗积分 : "",
    typeof 信息.剩余积分 === "number" ? "**剩余积分** " + 信息.剩余积分 : ""
  ].filter(Boolean);
  let 正文 = lines.join("\n");
  if (r.description) 正文 += "\n\n**简介** " + escMd(r.description.slice(0, 150));
  if (/^https?:\/\//i.test(r.cover)) 正文 += "\n\n" + mdImg(r.cover, "封面");
  if (r.images && r.images.length) {
    正文 += "\n\n**图集**（" + r.images.length + " 张）：";
    for (const im of r.images.slice(0, 9)) if (/^https?:\/\//i.test(im)) 正文 += "\n" + mdImg(im, "图");
  }
  await reply(ctx, t, 正文, { 标题: "", 无绑定引导: true, 无耗时: true });

  if (!/^https?:\/\//i.test(r.videoUrl)) return;   // 纯图文没有视频本体

  // 3.4.4：带宽闸门 —— 上行20M/下行50M，大视频下载+上传耗时太久且超官方软限制30MB。
  // 超过上限直接给链接，不启动上传，避免玩家干等几分钟。
  // 3.5.9-rc.1：带上接口返回的 downloadHeaders 预检；拿不到体积返回 -1 仍尝试上传
  const 体积 = await 预检体积(r.videoUrl, 平台码, r.downloadHeaders);
  if (体积 > 上传体积上限) {
    await reply(ctx, t, "③ 视频较大（约 " + (体积 / 1024 / 1024).toFixed(0) + "MB），超出机器人上传上限，请直接点链接播放：\n[▶ 播放视频](" + r.videoUrl + ")", { 标题: "🔗 视频链接", 无绑定引导: true });
    return;
  }

  // 阶段 3/4：正在上传（不再静默吞异常：提示发不出来就记下，最后一起反馈）
  let 阶段3失败 = "";
  try {
    await reply(ctx, t, "③ 正在上传视频，请稍候…", { 标题: "🔗 上传中", 无绑定引导: true, 无耗时: true });
  } catch (e) { 阶段3失败 = e && e.message ? e.message : String(e); }

  // 3.4.4：直链交给腾讯服务器下载会被防盗链 403 → 带 Referer 自己下载 + 官方直传/分片上传
  // 3.5.9-rc.1：优先用接口 downloadHeaders 下载，失败再退回内置 Referer
  let 成功 = false, 失败原因 = "";
  try {
    const info = await 上传视频取信息(ctx, t, r.videoUrl, 平台码, undefined, r.downloadHeaders);
    await sendMedia(ctx, t, info, "");
    成功 = true;
  } catch (e) {
    失败原因 = e && e.message ? e.message : String(e);
    if (ctx.logger && ctx.logger.warn) ctx.logger.warn("[xjyl] 本地上传失败:", e);
  }
  // 3.4.5：不再走 URL 直传兜底 —— 官方服务器下载 CDN 直链必 403（实测 40093007），
  // 白白浪费 16 秒且必定失败。失败直接给诊断原因，玩家至少知道发生了什么。
  // 阶段 4/4：结果
  // 成功时视频本身就是结果，不再发第 5 条（msg_id 5 分钟内最多被动回复 5 次，留余量）
  if (!成功) {
    // 把确切失败原因发给用户，便于定位；仍然给出播放链接兜底
    const 诊断 = (阶段3失败 ? "提示发送失败：" + 阶段3失败 + "；" : "") + 失败原因;
    await reply(ctx, t, "④ 视频发送失败：" + escMd(诊断.slice(0, 200)) + "\n[▶ 点这里播放视频](" + r.videoUrl + ")", { 标题: "🔗 视频直链", 无绑定引导: true });
  }
}

export async function 解析帮助(ctx, t, ev) {
  // 3.4.13：普通用户不能开关自动解析 —— 帮助里的开关按钮只给群主/管理员/主人
  const 可管 = (() => { try { return !!(ev && (isGm(ev) || isOwner(ctx, ev))); } catch (e) { return false; } })();
  const 接口 = 读解析接口配置(ctx);
  await reply(ctx, t, [
    "## 🔗 视频 / 图文解析",
    "",
    "默认 **ParseFlow 接口解析**（`" + 接口.地址 + "`）· 密钥状态：" + (接口.已配置 ? "**已配置**" : "**未配置**") + (接口.已配置 ? "" : "（主人发 `星甲解析密钥 <apk_...>` 或到控制台「设置 → 解析接口」填写）"),
    "支持：**B站 / 抖音 / 小红书 / 快手 / TikTok / YouTube / X(推特) / Telegram**（网盘链接始终走旧版本地识别）",
    "",
    "**手动解析**（任何时候可用）：",
    "> `星甲解析 <链接>` 或把链接直接跟在 `星甲` 后面发给我",
    "",
    "**自动解析**（群主/管理员/主人设置）：",
    "> `星甲开启自动解析` → 本群所有链接自动解析，无需前缀",
    "> `星甲关闭自动解析` → 关闭（默认关闭）",
    "",
    "**旧版解析**（群主/管理员/主人设置，默认关）：",
    "> `星甲开启旧版解析` → 本群改用旧版解析引擎（宿主/本地解析，不走接口）",
    "> `星甲关闭旧版解析` → 恢复接口解析（默认）",
    "",
    "**老版解析样式**（仅旧版解析 + B站生效，默认关）：",
    "> `星甲开启老版解析样式` / `星甲关闭老版解析样式`",
    "",
    "> 解析不落盘、不缓存。"
  ].join("\n"), {
    标题: "🔗 解析帮助",
    行组: 可管 ? [
      row(btn("ph1", "开启自动解析", "星甲开启自动解析"), btn("ph2", "关闭自动解析", "星甲关闭自动解析")),
      row(btn("ph6", "开启旧版解析", "星甲开启旧版解析"), btn("ph7", "关闭旧版解析", "星甲关闭旧版解析")),
      row(btn("ph4", "开启老版样式", "星甲开启老版解析样式"), btn("ph5", "关闭老版样式", "星甲关闭老版解析样式"))
    ] : [row(btn("ph3", "🎬手动解析说明", "星甲完整菜单"))]
  });
}
