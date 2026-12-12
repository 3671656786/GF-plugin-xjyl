// lib/api/bridge.mjs —— 跨插件调用接口（3.5.4）
// 供同宿主其他插件通过 ctx.getPluginExports("GF-plugin-xjyl") 调用。
// 约定：
//   1) 所有函数纯读/显式写，第一参都是 ctx（调用方传自己的 ctx，dataPath 指向本插件数据目录）。
//   2) 返回普通对象，不抛异常；失败时返回 { ok:false, 原因 }。
//   3) 只暴露稳定、无副作用或副作用明确的方法；不要直接依赖本模块去发消息。
import path from "node:path";
import { fileURLToPath } from "node:url";
import { S, 版本, ds, dget, dn, dall, dset } from "./../core/base.mjs?v=v1797063840982";
import { P } from "./../core/util.mjs?v=v1797063840982";
import { players } from "./../game/alliance.mjs?v=v1797063840982";
import { attrs, pwrOf, gid } from "./../game/player.mjs?v=v1797063840982";
import { 读世界资金 } from "./../game/credit.mjs?v=v1797063840982";
import { 取源, 默认源键 } from "./../game/update.mjs?v=v1797063840982";

/** 接口契约版本：调用方应检查此版本，主版本不同需重新适配 */
export const 跨插件接口版本 = "1.0.0";

function 安全( fn, 兜底) {
  try { return fn(); } catch (e) { return 兜底; }
}

// 3.5.4：宿主只暴露 getPluginExports（模块导出），不暴露目标插件的 ctx。
// 调用方传自己的 ctx（dataPath = data/<账号>/<调用方ID>），这里提取账号段，
// 内部改用一个 dataPath 指向 data/<账号>/GF-plugin-xjyl 的派生 ctx —— 否则
// dget/dset 会读/写**调用方插件**的数据目录，导致跨插件永远读到空数据。
const 自身目录 = path.dirname(fileURLToPath(import.meta.url));
const 插件根 = path.resolve(自身目录, "..", "..");

function 定位星甲ctx(ctx) {
  const 原 = S(ctx && ctx.dataPath).replace(/\\/g, "/");
  const 段 = 原.split("/").filter(Boolean);
  const data在 = 段.map((x) => x.toLowerCase()).lastIndexOf("data");
  // 标准结构：data/<账号>/<插件ID>，账号就在 data 的下一段
  if (data在 >= 0 && 段.length > data在 + 1) {
    const 账号 = 段[data在 + 1];
    const 前缀 = 段.slice(0, data在).join("/");
    const dataPath = (前缀 ? 前缀 + "/" : "") + "data/" + 账号 + "/GF-plugin-xjyl";
    return Object.assign({}, ctx, { dataPath });
  }
  // 退路：从模块自身位置反推插件根，再拼 dataPath（仍在宿主 data/ 下时）
  if (插件根) return Object.assign({}, ctx, { dataPath: path.join(插件根, "..", "..", "data", path.basename(插件根)) });
  return ctx;
}

/** 插件基础信息（版本 / 接口版本 / 数据目录约定） */
export function 取插件信息(ctx) {
  const c = 定位星甲ctx(ctx);
  return {
    ok: true,
    插件ID: "GF-plugin-xjyl",
    名称: "星甲娱乐",
    版本: 版本,
    接口版本: 跨插件接口版本,
    数据目录: S(c && c.dataPath) || "",
    安装源目录: S(ctx && ctx.pluginPath) || ""
  };
}

/** 玩家属性快照：入参「玩家」可为 openid 或游戏编号 */
export function 取玩家属性(ctx, 玩家) {
  if (!玩家) return { ok: false, 原因: "缺少玩家标识" };
  const c = 定位星甲ctx(ctx);
  return 安全(() => {
    const a = attrs(c, String(玩家));
    if (!a) return { ok: false, 原因: "查不到该玩家" };
    return {
      ok: true,
      编号: a.u || gid(c, a.u) || "",
      昵称: S(a.昵称),
      等级: Number(a.等级) || 0,
      战力: pwrOf(c, a.u),
      星羽: Number(a.星羽) || 0,
      星核: Number(a.星核) || 0,
      存款: Number(a.存款) || 0,
      血量: Math.max(0, Number(a.血量) || 0),
      血量上限: Number(a.血量上限) || 0
    };
  }, { ok: false, 原因: "读取玩家属性失败" });
}

/** 玩家数 / 在线会话等概览 */
export function 取全服概览(ctx) {
  const c = 定位星甲ctx(ctx);
  return 安全(() => {
    const 表 = players(c) || [];
    let 战斗中 = 0;
    try {
      const all = dall(c, P.战斗) || {};
      for (const k of Object.keys(all)) { const v = all[k]; if (v && typeof v === "object" && !v.结果) 战斗中 += 1; }
    } catch (e) { /* ignore */ }
    return { ok: true, 玩家数: 表.length, 战斗中: 战斗中 };
  }, { ok: false, 原因: "读取全服概览失败" });
}

/** 排行榜：sort 支持 战力/等级/星羽/星核/存款 等，limit 默认 10 */
export function 取排行榜(ctx, sort, limit) {
  const c = 定位星甲ctx(ctx);
  return 安全(() => {
    const 键 = ["战力", "等级", "星羽", "星核", "存款", "转生"].indexOf(S(sort)) >= 0 ? S(sort) : "战力";
    const 表 = (players(c) || []).map((x) => ({
      id: x, 编号: gid(c, x), 昵称: ds(c, P.昵称, x, "无名"),
      战力: pwrOf(c, x), 等级: dn(c, P.等级, x, 1),
      星羽: dn(c, P.星羽, x, 0), 星核: dn(c, P.星核, x, 0), 存款: dn(c, P.存款, x, 0),
      转生: dn(c, P.转生, x, 0)
    }));
    表.sort((a, b) => Number(b[键]) - Number(a[键]));
    return { ok: true, 排序: 键, 列表: 表.slice(0, Math.max(1, Math.min(100, Number(limit) || 10))) };
  }, { ok: false, 原因: "读取排行榜失败" });
}

/** 读取某个玩家的某项原始存档（键名见插件文档「数据表」） */
export function 读玩家存档(ctx, 玩家, 键) {
  if (!玩家 || !键) return { ok: false, 原因: "缺少玩家或键名" };
  const c = 定位星甲ctx(ctx);
  return 安全(() => {
    const 表键 = P[S(键)];
    if (!表键) return { ok: false, 原因: "未知的数据键：" + S(键) };
    const v = dget(c, 表键, S(玩家), "");
    return { ok: true, 玩家: S(玩家), 键: S(键), 值: v };
  }, { ok: false, 原因: "读取存档失败" });
}

/** 世界资金余额 */
export function 取世界资金(ctx) {
  const c = 定位星甲ctx(ctx);
  return 安全(() => ({ ok: true, 余额: Number(读世界资金(c)) || 0 }), { ok: false, 原因: "读取世界资金失败" });
}

/** 当前下载源偏好（供同宿主更新类插件对齐源配置） */
export function 取下载源(ctx) {
  return 安全(() => {
    const 源 = 取源(S(ds(定位星甲ctx(ctx), "系统/更新源.json", "源", "")) || 默认源键);
    return { ok: true, 键: 源 && 源.键, 名: 源 && 源.名 };
  }, { ok: false, 原因: "读取下载源失败" });
}

/** 主人名单（openid 数组），用于同宿主权限互通参考 */
export function 取主人名单(ctx) {
  const c = 定位星甲ctx(ctx);
  return 安全(() => {
    const v = dget(c, P.主人名单, "列表", []);
    const 列 = Array.isArray(v) ? v : [];
    return { ok: true, 名单: 列.map((x) => S(x)).filter(Boolean) };
  }, { ok: false, 原因: "读取主人名单失败" });
}

/** 跨插件写操作白名单示例：追加一条管理日志（不改变游戏数据） */
export function 写管理日志(ctx, 动作, 说明) {
  if (!动作) return { ok: false, 原因: "缺少动作名" };
  const c = 定位星甲ctx(ctx);
  return 安全(() => {
    dset(c, "系统/管理日志.json", String(Date.now()), { 动作: S(动作), 说明: S(说明), 时间: Date.now() });
    return { ok: true };
  }, { ok: false, 原因: "写管理日志失败" });
}
