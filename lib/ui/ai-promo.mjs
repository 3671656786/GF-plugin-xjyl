// lib/ui/ai-promo.mjs —— 3.5.8-rc.3：菜单常驻入口 + 独立面板「AI 工具推荐」
// 菜单里只放一行蓝字入口（不传图、不占地方）；点开 `星甲AI工具推荐` 单独面板再展示海报 + 蓝字链接。
// 海报随数据包分发：data/默认资源/ai_promo/workbuddy-invite-poster.png
// 链接仿「同款插件」写法：markdown [文字](url) 隐藏真实地址，显示为蓝色可点字体。
// 海报缺失/上传失败时面板降级为「链接照常可点 + 缺失说明」，不影响命令执行。
import fs from "node:fs";
import { 解析插件相对路径, reply, row, btn } from "./../core/qq.mjs?v=v1797591139340";
import { 运势素材上传 } from "./../ui/card.mjs?v=v1797591139340";

export const AI工具推荐名 = "🤖 AI 工具推荐";
export const AI工具推荐链接 = "https://www.workbuddy.cn/events/invite?inviteCode=jgcaet17lnbrdz";
export const AI海报相对路径 = "默认资源/ai_promo/workbuddy-invite-poster.png";

// 同一机器人进程只上传一次海报；失败不缓存，下次打开面板自动重试
let 海报链接缓存 = null;

// 蓝色链接文字：简短、醒目、方便点击（markdown [文字](url)，真实地址不露出）
export function AI工具推荐蓝链() {
  return "[点我注册 WorkBuddy · 领 2000 积分](" + AI工具推荐链接 + ")";
}

// 菜单里的常驻入口行（纯文本，蓝字指令；不触发图片上传）
export function AI推荐入口() {
  return "**▍" + AI工具推荐名 + "**\n\n> 详情：" + AI工具推荐蓝链() + "　·　发 `星甲AI工具推荐` 查看海报";
}

// 读取海报 → 上传拿 qqbot-media:// URL；失败返回 null（调用方给缺失说明）
export async function 取AI海报链接(ctx) {
  if (海报链接缓存) return 海报链接缓存;
  try {
    const p = 解析插件相对路径(ctx, AI海报相对路径);
    if (!p || !fs.existsSync(p)) return null;
    const buf = fs.readFileSync(p);
    const url = await 运势素材上传(ctx, buf, "png");
    if (typeof url === "string" && url.indexOf("qqbot-media://") === 0) {
      海报链接缓存 = url;
      return url;
    }
  } catch (e) {
    if (ctx && ctx.logger && ctx.logger.warn) ctx.logger.warn("[xjyl] AI推荐海报上传失败:", e && e.message);
  }
  return null;
}

// 独立面板：海报大图 + 蓝字链接；缺图降级为「链接照常可点 + 缺失说明」
export async function AI推荐面板(ctx, t) {
  const 链接 = AI工具推荐蓝链();
  const url = await 取AI海报链接(ctx);
  const 行 = [];
  if (url) {
    // 海报原图 750×1110（比例 0.6757），按同宽等比缩放 #555px #821px，避免压窄变形
    行.push("![" + AI工具推荐名 + "海报 #555px #821px](" + url + ")");
    行.push("");
    行.push("扫码注册 WorkBuddy 领 2000 积分：" + 链接);
  } else {
    行.push("用 WorkBuddy 轻松搞定工作大小事，找个 AI 搭子帮你干活，还能一起拿积分。");
    行.push("");
    行.push(链接);
    行.push("");
    行.push("> ⚠️ 海报未加载（数据包缺失），发 `星甲更新数据` 下载数据包后可显示海报；上方链接照常可点。");
  }
  await reply(ctx, t, 行.join("\n"), {
    标题: AI工具推荐名,
    行组: [row(btn("ai_m", "星甲菜单", "星甲菜单"), btn("ai_fm", "完整菜单", "完整菜单"))]
  });
}
