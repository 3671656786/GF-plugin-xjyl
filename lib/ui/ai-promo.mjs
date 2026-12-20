// lib/ui/ai-promo.mjs —— 3.5.8-rc.1：菜单常驻板块「AI 工具推荐」（海报 + 蓝字链接）
// 海报随数据包分发：data/默认资源/ai_promo/workbuddy-invite-poster.png
// 链接仿「同款插件」写法：markdown [文字](url) 隐藏真实地址，显示为蓝色可点字体。
// 海报缺失/上传失败时降级为「链接照常可点 + 缺失说明」，不影响菜单打开。
import fs from "node:fs";
import { 解析插件相对路径 } from "./../core/qq.mjs?v=v1797591139340";
import { 运势素材上传 } from "./../ui/card.mjs?v=v1797591139340";

export const AI工具推荐名 = "🤖 AI 工具推荐";
export const AI工具推荐链接 = "https://www.workbuddy.cn/events/invite?inviteCode=jgcaet17lnbrdz";
export const AI海报相对路径 = "默认资源/ai_promo/workbuddy-invite-poster.png";

// 同一机器人进程只上传一次海报；失败不缓存，下次打开菜单自动重试
let 海报链接缓存 = null;

// 蓝色链接文字：简短、醒目、方便点击（markdown [文字](url)，真实地址不露出）
export function AI工具推荐蓝链() {
  return "[点我注册 WorkBuddy · 领 2000 积分](" + AI工具推荐链接 + ")";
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

// 生成常驻板块正文（markdown 行数组，不含块标题）
// 返回 { 行: string[], 缺图: boolean }
export async function AI推荐正文(ctx) {
  const 链接 = AI工具推荐蓝链();
  const url = await 取AI海报链接(ctx);
  if (url) {
    return {
      行: [
        "![" + AI工具推荐名 + "海报 #370px #645px](" + url + ")",
        "",
        "扫码注册领 2000 积分：" + 链接
      ],
      缺图: false
    };
  }
  // 缺图降级：隐藏图片，保留链接 + 缺失说明（引导主人更新数据包）
  return {
    行: [
      AI工具推荐名 + "：" + 链接,
      "",
      "> ⚠️ 海报未加载（数据包缺失），发 `星甲更新数据` 下载数据包后可显示海报；上方链接照常可点。"
    ],
    缺图: true
  };
}
