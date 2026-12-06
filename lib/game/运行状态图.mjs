// lib/game/运行状态图.mjs —— 3.5.4：用 Sharp 把运行状态渲染到随机背景图上
// 依赖宿主 Sharp（取Sharp 来自 card.mjs）；渲染失败一律返回 null，由调用方降级纯文字。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { S } from "./../core/base.mjs?v=v1796574263315";
import { 取Sharp, escXml, 运势字体 } from "./../ui/card.mjs?v=v1796574263315";

// 3.5.4：自带资源在插件目录的 data/ 下；不依赖宿主是否传 pluginPath（自定位兜底）
const 自身目录 = path.dirname(fileURLToPath(import.meta.url));
const 插件根 = path.resolve(自身目录, "..", "..");

export function 列出运行背景(ctx) {
  const 候选 = [];
  const 插件路径 = S(ctx && ctx.pluginPath);
  if (插件路径) 候选.push(path.join(插件路径, "data", "默认资源", "running_status_image"));
  候选.push(path.join(插件根, "data", "默认资源", "running_status_image"));
  for (const dir of 候选) {
    try {
      if (!dir || !fs.existsSync(dir)) continue;
      const 图 = fs.readdirSync(dir)
        .filter((n) => /\.(png|jpe?g|webp)$/i.test(n))
        .sort()
        .map((n) => path.join(dir, n));
      if (图.length) return 图;
    } catch (e) { /* 继续下一个候选 */ }
  }
  return [];
}

// SVG 叠层：底部半透明卡片上写「进程 / 全服 / 存储 / 环境」四区
export function 运行状态SVG(w, h, 数) {
  const 粉 = "#7dd3fc";
  const pad = Math.round(w * 0.075);
  const 行高 = Math.round(h * 0.052);
  const 卡高 = Math.round(行高 * 10 + pad * 1.2);
  const 卡宽 = w - pad * 2;
  const 卡Y = h - 卡高 - Math.round(pad * 0.7);
  const 左 = pad + Math.round(pad * 0.35);
  const 右 = pad + 卡宽 - Math.round(pad * 0.35);
  const p = [];
  p.push('<rect x="' + pad + '" y="' + 卡Y + '" width="' + 卡宽 + '" height="' + 卡高 + '" rx="26" ry="26" fill="rgba(10,14,28,0.76)" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>');
  p.push('<text x="' + 左 + '" y="' + (卡Y + 行高 * 1.15) + '" font-family="' + 运势字体 + '" font-size="' + Math.round(行高 * 0.72) + '" font-weight="700" fill="#ffffff">🛰️ 运行状态</text>');
  p.push('<text x="' + 右 + '" y="' + (卡Y + 行高 * 1.15) + '" text-anchor="end" font-family="' + 运势字体 + '" font-size="' + Math.round(行高 * 0.45) + '" fill="' + 粉 + '">' + escXml(S(数.时间 || "")) + '</text>');
  let y = 卡Y + 行高 * 2;
  for (const [标题, 值] of (数.分区 || [])) {
    p.push('<text x="' + 左 + '" y="' + y + '" font-family="' + 运势字体 + '" font-size="' + Math.round(行高 * 0.5) + '" font-weight="700" fill="' + 粉 + '">' + escXml(标题) + '</text>');
    y += 行高;
    const 段 = String(值 || "");
    const 每行 = Math.max(1, Math.ceil(段.length / 26));
    for (let i = 0; i < 每行; i++) {
      p.push('<text x="' + (左 + 行高 * 0.4) + '" y="' + y + '" font-family="' + 运势字体 + '" font-size="' + Math.round(行高 * 0.46) + '" fill="rgba(255,255,255,0.92)">' + escXml(段.slice(i * 26, i * 26 + 26)) + '</text>');
      y += 行高 * 0.82;
    }
    y += 行高 * 0.25;
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' + p.join("\n") + '</svg>';
}

/** 渲染运行状态图 → base64 PNG；Sharp 不可用 / 无背景图 → null */
export async function 渲染运行状态图(ctx, 数) {
  const sharp = await 取Sharp(ctx);
  if (!sharp) return null;
  const 图列 = 列出运行背景(ctx);
  if (!图列.length) return null;
  const w = 720, h = 1280;
  try {
    const 底图 = 图列[Math.floor(Math.random() * 图列.length)];
    const 层 = await sharp(fs.readFileSync(底图)).resize(w, h, { fit: "cover", position: "centre" }).ensureAlpha().png().toBuffer();
    const 叠 = await sharp(Buffer.from(运行状态SVG(w, h, 数 || {}))).png().toBuffer();
    const out = await sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: 层, top: 0, left: 0 }, { input: 叠, top: 0, left: 0 }]).png().toBuffer();
    return out.toString("base64");
  } catch (e) {
    if (ctx.logger && ctx.logger.warn) ctx.logger.warn("[xjyl] 运行状态图渲染失败:", e && e.message ? e.message : String(e));
    return null;
  }
}
