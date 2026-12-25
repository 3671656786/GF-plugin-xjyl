# 星甲娱乐（GF-plugin-xjyl）· QQ 官方机器人娱乐插件

![版本](https://img.shields.io/badge/version-3.5.9--rc.2-blue.svg)
![框架](https://img.shields.io/badge/框架-咔咔珂%20kakake-0f766e.svg)
![平台](https://img.shields.io/badge/platform-QQ%20Official%20Bot-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)
![License](https://img.shields.io/badge/license-All%20Rights%20Reserved-red.svg)

## 🧭 快捷跳转

| 我想… | 直达 |
| --- | --- |
| 安装 / 更新插件 | [📦 下载与安装](#install) · [✅ 兼容性](#compat) · [🔄 自动更新](#autoupdate) |
| 看有什么玩法 / 指令 | [✨ 功能](#features) |
| 登录网页控制台 | [⚙️ 配置弹窗](#console) · [🔐 忘记密码](#forgotpwd) |
| 查数据 / 日志在哪 | [📊 数据与日志](#data) · [🔌 后端接口](#backend) |
| **别的插件调用星甲数据** | [🧩 跨插件调用接口](#crossapi) · [📘 详细调用方法](#apidetail) |
| 排查问题 / 看版本变更 | [更新记录](#changelog) · [授权与二次分发](#license) |

> 💡 跨插件开发者请直接看 **[📘 详细 API 调用方法](#apidetail)**：含同步 / 异步（视频解析）完整可运行示例、状态码与限流处理。

**星甲娱乐**（插件 ID `GF-plugin-xjyl`）是运行在 **[咔咔珂（kakake）](https://github.com/tc-404/kakake)** 上的 **QQ 官方机器人娱乐插件**：
副本 / BOSS / 农场 / 药园 / 宠物 / 经济 / 群管 / 网页控制台，玩法全、指令多，数据和日志全部落在插件自己的目录里。

> 运行框架：**咔咔珂 kakake** — <https://github.com/tc-404/kakake>
> 本插件按它的插件规范开发：`GF-` 前缀（QQ 官方机器人）、`package.json` + `plugin.json` + ESM 入口 + 文档，
> 后台页面用 `ctx.router.page` 以远程 React 模块（`webuiModule`）形式挂载。

> ## ⚠️ 不接受 Pull Request
>
> 本仓库**不接收 PR，提交会被直接关闭**。有问题请提交 **issue**（Bug 用「反馈 Bug」模板，点子用「功能建议」模板）。
> 原因：插件自动更新会**验证官方签名**，发布包必须由维护者签发；接受外部 PR 会破坏这条信任链。详见 [贡献指南](.github/CONTRIBUTING.md)。

<a id="install"></a>

## 📦 下载与安装

**方式一：发布包（推荐）**

到 [Releases](https://github.com/3671656786/GF-plugin-xjyl/releases) 下载最新版本的两个包：

| 包 | 内容 | 是否必须 |
| --- | --- | --- |
| `GF-plugin-xjyl-vX.Y.Z.zip` | 插件代码、文本配置、网页控制台 | ✅ 必须 |
| `GF-plugin-xjyl-data-vX.Y.Z.zip` | **所有非文本文件**（运势图、运行状态背景图等），解压出同名 `GF-plugin-xjyl/` 文件夹 | 建议一起装 |

把代码包解压到 `kakake/plugins/GF-plugin-xjyl/`；再把数据包解压到**同一个目录**（两个包解压出的文件夹同名，会合并，不会被宿主认成新插件）。

```
kakake/plugins/GF-plugin-xjyl/
├── index.mjs            # 入口（导出 plugin_init 等，以及跨插件接口）
├── package.json
├── plugin.json
├── lib/                 # 游戏逻辑 / 后端接口 / 更新 / 跨插件 bridge
├── webui/               # 网页控制台（React 远程模块）
├── data/默认资源/        # text/*.json 在代码包；*.png/*.jpg 在数据包
├── 使用指南.md
├── 插件文档.md
└── 更新公告.md
```

然后在控制台完成三步：

1. **插件管理**里打开 `星甲娱乐` 的总开关；
2. 在对应的 **QQ 官方连接**上打开它的连接开关（框架按账号生成运行副本 `plugins_two/<AppID>/GF-plugin-xjyl/`）；
3. 打开它的后台页面，用初始密码 `12345678` 登录，**立刻改掉**（见下方「忘记密码 / 被锁死」）。

**方式二：克隆源码**

```bash
git clone https://github.com/3671656786/GF-plugin-xjyl.git kakake/plugins/GF-plugin-xjyl
```

> 目录名**必须**是 `GF-plugin-xjyl`：框架按前缀识别插件类型，目录名就是插件 ID，同时决定数据目录 `data/<AppID>/GF-plugin-xjyl/`。改名会让已有玩家数据、密码、设置全部对不上。

<a id="compat"></a>

## ✅ 兼容性

| 项 | 要求 |
| --- | --- |
| 运行框架 | [咔咔珂 kakake](https://github.com/tc-404/kakake)（插件系统：`plugins/` + `plugins_two/<账号>/`） |
| Node.js | **≥ 20**（推荐 22 LTS，与框架便携包内置运行时一致） |
| 连接类型 | QQ 官方机器人（Gateway WebSocket / HTTPS Webhook） |
| 插件类型前缀 | `GF-` |
| 运行时依赖 | **Sharp 由宿主统一提供**，插件不自带。今日运势图片卡 / 运行状态图片需要它；未安装时自动退回文字，其他玩法不受影响 |
| 数据包 | 3.5.0 起代码包与数据包分离；3.5.4 起**所有非文本文件**都在数据包 |
| 版本规则 | 3.5.0 起支持预发布（`vX.Y.Z-rc.N`）与正式版；**3.5.0 起在线更新不支持回退**（代码包），需降级请手动装旧包 |

<a id="features"></a>

## ✨ 功能

- **战斗养成**：副本 / BOSS / 天下楼 / 转生 / 强化 / 装备词条 / 队伍 / 自动用药
- **生活经营**：农场 / 菜地 / 药园 / 宠物 / 厨房 / 钓鱼 / 做菜 / 时空门
- **经济系统**：星羽 / 星核 / 存款 / 银行 / 商店 / 交易行 / 联盟 / 股票 / 贷款 / 信用分 / 世界资金 / 赌场 / 转盘 / 抽卡
- **社交娱乐**：婚姻 / 音乐点歌 / 视频解析（默认 ParseFlow 接口解析，可切旧版解析） / 超能力 / 今日运势 / 每日任务 / 骰子 / 军衔
- **管理**：群管 / 封禁 / 全服倍率 / 主人管理 / 管理日志 / 网页控制台 / 插件自动更新
- **图片功能（3.5.4）**：群主/主人可开启，运行状态等界面用宿主 Sharp 渲染到背景图上（5 张随机取 1），以 md 内嵌图片发送

详细玩法见 [使用指南.md](使用指南.md) 与 [插件文档.md](插件文档.md)。

### 登录控制台

打开控制台先输密码，密码写在插件配置里（`data/<AppID>/GF-plugin-xjyl/config.json` 的「控制台密码」键）。

- **初始密码 `12345678`**，登录后请尽快改掉
- **新密码规则**：≥ 8 位，且同时包含大写字母、小写字母、数字、特殊符号
- **连续错误锁定**：同一 IP 连续 3 次错误 → 锁 24 小时；可在控制台「系统设置」或插件配置里解锁
- 登录令牌默认 7 天有效；改密码后其他设备立即掉线

<a id="autoupdate"></a>

## 🔄 插件自动更新

「系统设置 → 插件更新」面板可检查/安装正式版或预发布版：

- **更新通道**：正式版 / 预发布，切换即检查该通道最新版本
- **代码包 / 数据包分离**：日常更新只下代码包（约 1MB）；图片等资源在独立数据包，按需用「更新数据包」补齐
- **数据包只补缺失**：已存在或你改过的文件不会被覆盖，并提示跳过数量
- **签名验证**：安装前验证官方签名；未通过会要求你显式承担风险（409 + 风险确认）
- **实时进度**：下载按字节显示百分比与阶段
- **备份**：升级前自动备份，`data/`、日志、你没提交的文件都不会丢
- **不支持回退**：低于当前版本会被拒绝（代码包）
- **预发布每次确认**：安装 rc 版本每次都要额外确认风险，不缓存同意

<a id="console"></a>

## ⚙️ 插件配置弹窗

控制台插件列表点「插件配置」，可直接改（保存即生效，不重载）：

| 配置项 | 作用 |
| --- | --- |
| 最高权限者 openid | 拥有全部管理权限的唯一账号；留空用出厂默认 |
| 追加主人 | 多个 openid 用逗号/换行分隔，追加为主人；移除用 `星甲删主人#openid` 或控制台主人管理 |
| 控制台密码 | 网页控制台登录密码（初始 `12345678`）；建议用控制台 `/password` 接口改 |
| 常驻公告 | 每条消息底部灰字，留空关闭；最多显示 5 行 |
| 控制台解锁IP | 填 IP 解锁单个，填 `*` 解锁全部；保存后登录时自动清锁 |

<a id="forgotpwd"></a>

## 🔐 忘记密码 / 被锁死了怎么办

1. **首选**：控制台插件列表 →「插件配置」，用「控制台解锁IP」和「控制台密码」两项，不需要进控制台。
2. **忘记密码且进不去配置**：删掉 `data/<AppID>/GF-plugin-xjyl/config.json` 里的「控制台密码」键（或整个文件后重载），会恢复初始密码 `12345678`，所有登录同时失效。
3. **IP 被锁**：插件配置填该 IP（或 `*`）保存；或删 `data/<AppID>/GF-plugin-xjyl/系统/控制台登录锁定.json` 后重载。
4. 登录/锁定事件写在 `data/<AppID>/GF-plugin-xjyl/log/控制台登录.jsonl`，可直接查看。

<a id="data"></a>

## 📊 数据与日志

所有玩家数据都在 `ctx.dataPath`（即 `data/<AppID>/GF-plugin-xjyl/`），**升级插件不会丢**：

| 路径 | 内容 |
| --- | --- |
| `游戏数据/账号总数.json` | 玩家编号分配 |
| `游戏数据/星舰数据/*.json` | 每个玩家的属性（星羽/等级/战力/血量和上限/词条/强化/转生…），按数据键分文件 |
| `游戏数据/是否开号.json`、`游戏数据/游戏ID.json` | 开号与绑定关系 |
| `游戏数据/设置/*.json` | 群开关 / 图片功能 / 更新源 / 主人 / 常驻公告等 |
| `系统/更新缓存.json`、`系统/更新缓存-rc.json` | 正式版 / 预发布通道的检查结果缓存 |
| `系统/数据包版本.json` | 当前已安装数据包版本 |
| `系统/控制台登录锁定.json` | 各 IP 的失败次数与锁定截止时间 |
| `log/控制台登录.jsonl` | 登录 / 锁定 / 改密审计日志 |
| `config.json` | 控制台密码、最高权限者、主人名单、常驻公告等配置 |
| `系统/更新缓存-*.json` 以外的 `系统/` 文件 | 进度、令牌等运行状态 |

> 自带静态资源在**插件目录**的 `data/默认资源/`（不在玩家数据目录）：`text/*.json` 是题库/运势文案，在代码包；`image/`、`running_status_image/` 等图片在数据包。

<a id="backend"></a>

## 🔌 后端接口

网页控制台接口由 `ctx.router` 注册，实际地址形如：

```
/api/Plugin/ext/GF-plugin-xjyl/<路径>
/api/Plugin/ext/GF-plugin-xjyl/<账号>/<路径>
```

除 `/login` 外**全部要求登录令牌**（请求头 `Authorization: Bearer <token>` / `X-Token`，或 `?token=`），否则 `401 { code:-1, message:"未登录或会话已过期…" }`。
成功返回 `{ code:0, data:… }`，失败 `{ code:-1, message:"…" }`。

常用分组（完整清单见 `lib/admin/webui.mjs` 的 `table`）：

| 分组 | 代表接口 |
| --- | --- |
| 登录 | `POST /login`、`POST /password`、`POST /logout` |
| 玩家 | `GET /players`、`GET /player`、`POST /player/update`、`POST /player/items`、`POST /player/ban`、`POST /player/reset` |
| 服务器 | `GET /server`、`GET /stats`、`GET /server/rates`、`POST /server/multiplier` |
| 经济 | `GET /economy`、`POST /economy/fund`、`GET /stocks`、`POST /stocks/bounds` |
| 日常 | `GET /farm`、`GET /dungeons`、`GET /rankings`、`GET /dashboard` |
| 消息 | `GET /chats`、`GET /msgs`、`GET /msg-dates`、`POST /send`、`POST /recall` |
| 设置 | `GET /config`、`POST /config`、`GET /owners`、`POST /owners` |
| 更新 | `GET /update/status`、`POST /update/check`、`POST /update/install`、`POST /update/data`、`POST /update/source` |
| 系统 | `GET /sharp`、`GET /commands`、`GET /logs`、`POST /system/cleanup` |

<a id="crossapi"></a>

## 🧩 跨插件调用接口（同宿主插件互调）

同宿主的**另一个 GF 插件**可以读取星甲娱乐的玩家数据、排行榜、世界资金等，无需读文件、无需知道数据目录结构。

### 一、兼容性

| 项 | 说明 |
| --- | --- |
| 宿主 | 咔咔珂 kakake，**GF 协议管理器**（宿主源码 `getPluginExports` 返回入口模块导出） |
| 机制 | `ctx.getPluginExports("GF-plugin-xjyl")` → 目标插件入口模块的导出对象 |
| 前置 | 星甲娱乐必须处于 `loaded`；未加载时返回 `undefined` |
| 接口契约版本 | `2.0.0`（导出常量 `跨插件接口版本`）；**主版本号不同必须重新适配** |
| 运行时依赖 | 无。不要求调用方安装 sharp 等 |
| 返回状态码 | `http`：`200` 成功 / `400` 参数错误或查无数据 / `429` 系统错误或**调用超限**（详见下文） |

> ⚠️ 宿主**只暴露模块导出，不暴露目标插件的 ctx**。所以调用方传**自己的 ctx** 即可——bridge 内部会自动从 `ctx.dataPath` 提取账号，定位到星甲的数据目录（`data/<账号>/GF-plugin-xjyl`）。调用方**不需要、也无法**手动提供星甲的 ctx。

### 二、最小可用示例（照抄即可）

```js
// ===== 在你的插件里 =====
export async function plugin_onmessage(ctx, event) {
  const xjyl = ctx.getPluginExports?.("GF-plugin-xjyl");
  if (!xjyl) return; // 星甲没装 / 没加载 → 自己降级

  // 1) 版本门禁：契约主版本必须匹配（当前 2.x）
  if (String(xjyl.跨插件接口版本 || "").split(".")[0] !== "2") return;

  // 2) 传你自己的 ctx（bridge 内部会定位星甲数据目录）
  const r = xjyl.取玩家属性(ctx, event.author?.user_openid);

  // 3) 只看 http 状态码（2.0.0 起已无 ok 字段）
  if (r.http === 400) { console.warn("[my-plugin] 参数/查无数据：", r.原因); return; }
  if (r.http === 429) { console.warn("[my-plugin] 系统错误/限流，稍后重试：", r.原因); return; }
  if (r.http !== 200) { console.warn("[my-plugin] 未知状态：", r); return; }
  console.log(r.昵称, r.战力, r.星羽);

  // 4) 发消息仍用你自己的 actions.call（跨插件接口不负责发消息）
  await ctx.actions.call(`/v2/users/${event.author.user_openid}/messages`, {
    msg_type: 0,
    content: `你的星甲战力是 ${r.战力}`
  });
}
```

### 三、调用规范（务必遵守）

1. **先判空再判版本**：`getPluginExports` 可能返回 `undefined`（目标未加载/未安装）；再比对主版本号。
2. **第一参传你自己的 ctx**：不要构造假 ctx、不要猜星甲路径。bridge 内部按 `data/<账号>/GF-plugin-xjyl` 自动定位。
3. **一律看 `http`**：接口**不抛异常**，只返回 `http` 数字状态码（见下表）；外层仍建议 try/catch 兜底。
4. **不要用它发消息**：接口只读写数据；发消息用你自己的 `ctx.actions.call`。
5. **只读优先**：除 `写管理日志` 外都是纯读。`写管理日志` 仅追加一条审计日志，不改游戏数据。
6. **加载顺序**：在星甲 `loaded` 之后再取；游戏刚启动时可延迟重试，不要只取一次就缓存 `undefined`。
7. **缓存要谨慎**：玩家数据会实时变化，不要长期缓存；需要实时性就每次调用。


#### HTTP 状态码规范（1.1.0 起，所有接口统一）

| http | 含义 | 调用方处理 |
| --- | --- | --- |
| `200` | 成功 | 按返回字段正常消费 |
| `400` | 参数错误 / 查无数据（如缺玩家标识、玩家未开号、未知数据键、未转职） | 属于"业务上没有"，通常提示用户或跳过，**不要重试** |
| `429` | 系统错误 / 异常 / 限流 | 降级或稍后重试；不要当成"没有数据" |

2.0.0 起**只有 `http` 数字**（`ok` 已移除，无调用方）。
示例：`{ http:200, 昵称:"..." }` / `{ http:400, 原因:"缺少玩家标识" }` / `{ http:429, 原因:"调用过于频繁…" }`。

**每分钟调用上限**（按「调用方插件 + 接口名」计数，每分钟整点重置）：

| 类别 | 上限 | 涉及接口 |
| --- | --- | --- |
| 普通只读 | 60 次/分 | 取插件信息、取玩家属性、取世界资金、取下载源、取主人名单、写管理日志、取玩家职业/信用、取道具数量、识别视频平台 |
| 重计算 | 30 次/分 | 取排行榜、取玩家背包/装备/贷款/农场/宠物、取今日进度、取股票持仓 |
| 网络型 | 10 次/分 | 解析视频链接 |

超限返回 `http:429`，原因里写明上限；调用方应稍后重试，不要当成"没有数据"。



### 四、接口总览（按分组）

共 **21 个接口**（19 同步 + 2 异步视频接口）。完整签名与返回见下方「接口清单」。

| 分组 | 代表接口 |
| --- | --- |
| 插件信息 | `取插件信息(ctx)` · `取下载源(ctx)` · `取主人名单(ctx)` · `写管理日志(ctx, 动作, 说明)` |
| 玩家数据 | `取玩家属性(ctx, 玩家)` · `取玩家职业(ctx, 玩家)` · `取玩家背包(ctx, 玩家)` · `取玩家装备(ctx, 玩家)` · `取玩家信用(ctx, 玩家)` · `取玩家贷款(ctx, 玩家)` · `取道具数量(ctx, 玩家, 道具名)` · `读玩家存档(ctx, 玩家, 键)` · `取今日进度(ctx, 玩家)` |
| 全服数据 | `取全服概览(ctx)` · `取排行榜(ctx, sort, limit)` · `取世界资金(ctx)` |
| 生活玩法 | `取玩家农场(ctx, 玩家)` · `取玩家宠物(ctx, 玩家)` · `取股票持仓(ctx, 玩家)` |
| 视频解析（异步） | `识别视频平台(ctx, 链接)` · `解析视频链接(ctx, 链接)` |

> 除 `写管理日志` 外全部只读；`写管理日志` 仅追加审计日志，不改游戏数据。
> 视频解析接口必须 `await`，限流 10 次/分；其余同步接口见上文限流表。

### 五、接口清单（含参数 / 返回 / 示例）

#### 1. `取插件信息(ctx)` — 探测可用性与版本

```js
const info = xjyl.取插件信息(ctx);
// { http:200, 插件ID:"GF-plugin-xjyl", 名称:"星甲娱乐",
//   http:200, 版本:"3.5.5", 接口版本:"2.0.0",
//   数据目录:"<...>/data/1904279123/GF-plugin-xjyl", 安装源目录:"<...>/plugins/GF-plugin-xjyl" }
```

用途：启动时探测、显示兼容版本、确认目标是否正确加载。`ok` 恒为 `true`（只要拿到了模块）。

#### 2. `取玩家属性(ctx, 玩家)` — 玩家战力 / 货币 / 血量快照

- `玩家`：`openid` **或** 游戏编号，字符串/数字均可。
- 返回：`{ ok, 编号, 昵称, 等级, 战力, 星羽, 星核, 存款, 血量, 血量上限 }`
- 失败：`{ http:400|429, 原因:"缺少玩家标识" | "查不到该玩家（未开号）" | "读取玩家属性失败" }`

```js
const r = xjyl.取玩家属性(ctx, "abc123openid");
if (r.ok) {
  console.log(`#${r.编号} ${r.昵称} Lv.${r.等级} 战力${r.战力}`);
  console.log(`星羽${r.星羽} 星核${r.星核} 存款${r.存款} 血量${r.血量}/${r.血量上限}`);
}
```

#### 3. `取全服概览(ctx)` — 玩家数与战斗中数量

- 返回：`{ http:200, 玩家数:number, 战斗中:number }`

```js
const s = xjyl.取全服概览(ctx);
console.log(`全服 ${s.玩家数} 人，战斗中 ${s.战斗中}`);
```

#### 4. `取排行榜(ctx, sort, limit)` — 全服排行

- `sort`：`战力` / `等级` / `星羽` / `星核` / `存款` / `转生`，**默认 `战力`**，非法值回退战力。
- `limit`：默认 `10`，范围 1~100（超出自动夹紧）。
- 返回：`{ http:200, 排序, 列表:[{ id, 编号, 昵称, 战力, 等级, 星羽, 星核, 存款, 转生 }] }`

```js
const r = xjyl.取排行榜(ctx, "战力", 5);
if (r.ok) for (const [i, p] of r.列表.entries()) {
  console.log(`#${i + 1} ${p.昵称} 战力${p.战力}`);
}
```

#### 5. `读玩家存档(ctx, 玩家, 键)` — 读单项原始存档

- `键`：数据键名，对应 `lib/core/util.mjs` 里的 `P` 表；常用：`星羽`、`星核`、`存款`、`金币`、`等级`、`经验`、`战力`、`血量`、`血量上限`、`攻击`、`暴击`、`闪避`、`转生`、`强化`、`贡献`、`昵称`。
- 返回：`{ http:200, 玩家, 键, 值 }`；**键不存在返回空字符串**，未知键返回 `http:400`。
- 失败：`{ http:400|429, 原因:"缺少玩家或键名" | "未知的数据键：xxx" | "读取存档失败" }`

```js
const r = xjyl.读玩家存档(ctx, "abc123openid", "星羽");
console.log(r.ok ? r.值 : r.原因);
```

#### 6. `取世界资金(ctx)` — 全服资金池余额

- 返回：`{ http:200, 余额:number }`

```js
const r = xjyl.取世界资金(ctx);
console.log("世界资金", r.余额);
```

#### 7. `取下载源(ctx)` — 星甲当前更新源偏好

- 返回：`{ http:200, 键, 名 }`，如 `{ http:200, 键:"catmak", 名:"catmak.name 加速" }`

用途：同宿主的更新类插件对齐下载源。

```js
const r = xjyl.取下载源(ctx);
console.log("星甲用的源：", r.名);
```

#### 8. `取主人名单(ctx)` — 星甲主人 openid 列表

- 返回：`{ http:200, 名单:["openid1", ...] }`

用途：同宿主权限互通参考（**仅参考**，你的插件权限判断仍应用自己的逻辑）。

```js
const r = xjyl.取主人名单(ctx);
if (r.ok && r.名单.includes(myOpenid)) { /* 是星甲主人 */ }
```

#### 9. `写管理日志(ctx, 动作, 说明)` — 追加审计日志（唯一写接口）

- `动作` / `说明`：字符串；`动作` 必填。
- 返回：`{ http:200 }` / `{ http:400|429, 原因 }`
- 写入位置：星甲数据目录的 `系统/管理日志.json`，只在管理日志面板可见，**不改变任何游戏数据**。

```js
const r = xjyl.写管理日志(ctx, "跨插件查询", "另一个插件查询了排行榜");
```

#### 10~19. 只读接口（1.1.0 起）

这 10 个都是**只读**、第二参为玩家标识（openid 或编号），返回 `{ ok, http, 玩家, … }`。
玩家不存在/未开号/未转职等"业务上没有"的情况返回 `http:400`（不是 429）。

| 接口 | 返回字段 | 400 场景 |
| --- | --- | --- |
| `取玩家职业(ctx, 玩家)` | `职业` | 未转职 |
| `取玩家背包(ctx, 玩家)` | `数量`, `物品:[{名,数量,…}]` | 玩家不存在 |
| `取玩家装备(ctx, 玩家)` | `槽位:{武器,护甲,…}` | 玩家不存在 |
| `取玩家信用(ctx, 玩家)` | `信用分`, `奖励分` | 玩家不存在 |
| `取玩家贷款(ctx, 玩家)` | `贷款`（未贷为 `null`，仍是 200） | 玩家不存在 |
| `取玩家农场(ctx, 玩家)` | `农场`, `成长` | 玩家不存在 |
| `取玩家宠物(ctx, 玩家)` | `宠物`（未领养为空档，仍是 200） | 玩家不存在 |
| `取今日进度(ctx, 玩家)` | `进度:{探索,钓鱼,做菜,…}` | 玩家不存在 |
| `取股票持仓(ctx, 玩家)` | `持仓`（未持仓为空，仍是 200） | 玩家不存在 |
| `取道具数量(ctx, 玩家, 道具名)` | `道具`, `数量` | 缺玩家/道具名 |

```js
// 组合示例：一次拿到玩家的战力、职业、背包数量与今日进度
const base = xjyl.取玩家属性(ctx, openid);
if (base.http !== 200) return; // 400=没有该玩家；429=稍后重试
const job = xjyl.取玩家职业(ctx, openid);   // 未转职 → 400，属正常业务分支
const bag = xjyl.取玩家背包(ctx, openid);
const day = xjyl.取今日进度(ctx, openid);
console.log(base.战力, job.http === 200 ? job.职业 : "未转职", bag.数量, day.进度);
```

#### 20~21. 视频解析接口（2.0.0 新增，**异步**，限流 10 次/分）

```js
// ① 纯本地识别平台（不发网络请求）
const p = await xjyl.识别视频平台(ctx, "https://www.bilibili.com/video/BV1xx411c7mD");
// { http:200, 链接, 平台:"blbl", 平台名:"B站" }；未识别 → http:400

// ② 解析链接（会请求目标站点；支持 B站/抖音/小红书/快手/TikTok/YouTube/X/Telegram/网盘）
const v = await xjyl.解析视频链接(ctx, 链接);
if (v.http === 200) {
  console.log(v.标题, v.作者, v.视频链接, v.封面, v.图片, v.时长);
} else if (v.http === 400) {
  // 未识别平台 / 作品删除 / 需登录 / 网络不通 → 业务失败
} else if (v.http === 429) {
  // 超过 10 次/分钟，稍后重试
}
```

> ⚠️ 这两个接口必须 `await`（返回 Promise）；其余 19 个是同步接口。

### 六、失败处理与降级策略

所有接口**不抛异常**，但调用方仍应做完整降级：

```js
function 安全调用(fn, 兜底) {
  try {
    const r = fn();
    return r && r.ok ? r : null;
  } catch (e) {
    console.warn("[my-plugin] 跨插件调用异常：", e && e.message);
    return null;
  }
}

const xjyl = ctx.getPluginExports?.("GF-plugin-xjyl");
const r = 安全调用(() => xjyl?.取玩家属性(ctx, openid));
if (!r) {
  // 星甲没装 / 没加载 / 版本不兼容 / 读取失败 → 走你自己的兜底
  await ctx.actions.call(path, { msg_type: 0, content: "暂时无法查询星甲数据" });
  return;
}
```

常见失败原因：

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `getPluginExports` 返回 `undefined` | 星甲未安装 / 未加载 / 加载顺序未完成 | 延迟重试，或直接使用兜底 |
| `http:400, 原因:"查不到该玩家（未开号）"` | openid 未在星甲注册 | 提示用户先玩星甲，**不要重试** |
| `http:400, 原因:"未知的数据键：xxx"` | 键名不在 `P` 表 | 改用 `取玩家属性` 或核对键名 |
| `http:429` | 星甲内部异常 / 限流 | 降级或稍后重试 |
| 主版本不匹配 | 星甲升级到 2.x | 按新文档适配，不要硬调 |

### 七、实现位置与版本演进

- 实现：`lib/api/bridge.mjs`；由 `index.mjs` **显式导出**（不要依赖 `export *` 的偶然导出）。
- 契约常量：`跨插件接口版本`，当前 `2.0.0`。
- 版本规则：
  - **主版本**（1→2）：不兼容变更，调用方必须适配。
  - **次版本**（1.0→1.1）：新增接口或字段，旧调用方无需改动。
  - **修订**（1.0.0→1.0.1）：bug 修复，行为不变。
- 1.1.0：新增 `http` 字段与 10 个只读接口（`ok` 同时保留）。
- 2.0.0：**移除 `ok` 字段**（无调用方）、新增视频解析接口与每分钟限流；**主版本变更，调用方必须改判 `http`**。
- 新增接口只会加次版本号；**上表列出的接口签名在 1.x 内保持稳定**。


<a id="apidetail"></a>

### 八、详细 API 调用方法（含完整示例）

> 这一节是**给别的插件作者看的实操手册**。前置条件：两个插件在同一个咔咔珂宿主下、同一账号运行，星甲已 `loaded`。
> 契约版本 `2.0.0`：**没有 `ok` 字段**，一律用 `http` 判断；视频解析是**唯一需要 `await`** 的接口。

#### 7.1 三步固定套路

```js
// ① 拿接口（可能 undefined：星甲没装 / 没加载 / 加载顺序未完成）
const xjyl = ctx.getPluginExports?.("GF-plugin-xjyl");
if (!xjyl) return;

// ② 版本门禁（主版本不同 => 契约不兼容，不要硬调）
if (String(xjyl.跨插件接口版本 || "").split(".")[0] !== "2") return;

// ③ 传你自己的 ctx（不要构造假 ctx，bridge 会按 data/<账号>/GF-plugin-xjyl 自动定位）
const r = xjyl.取玩家属性(ctx, openid);
```

#### 7.2 同步接口：查玩家 → 发消息（完整可运行）

```js
export async function plugin_onmessage(ctx, event) {
  const openid = event.author?.user_openid;
  if (!openid) return;

  const xjyl = ctx.getPluginExports?.("GF-plugin-xjyl");
  if (!xjyl || String(xjyl.跨插件接口版本 || "").split(".")[0] !== "2") {
    await ctx.actions.call(`/v2/users/${openid}/messages`, {
      msg_type: 0, content: "星甲数据暂不可用，请稍后再试"
    });
    return;
  }

  // 同步接口：直接调用，返回值不是 Promise
  const r = xjyl.取玩家属性(ctx, openid);   // 60 次/分
  if (r.http === 400) {                     // 业务上没有：未开号 / 参数错
    await ctx.actions.call(`/v2/users/${openid}/messages`, {
      msg_type: 0, content: "你还没玩过星甲，先去开号吧"
    });
    return;                                  // 注意：400 不要重试
  }
  if (r.http === 429) {                     // 系统错误 / 超限
    console.warn("[my-plugin] 稍后重试：", r.原因);
    return;
  }
  // 只有 200 才消费数据
  const text = `战力 ${r.战力} · Lv.${r.等级} · 星羽 ${r.星羽}`;
  await ctx.actions.call(`/v2/users/${openid}/messages`, { msg_type: 0, content: text });
}
```

#### 7.3 异步接口：视频解析（重点，**必须 await**）

视频解析要请求外部站点，所以是异步的，且限流最严（**10 次/分**）。

```js
export async function 解析并发图(ctx, event) {
  const 链接 = 从消息里提取链接(event);      // 你自己的提取逻辑
  if (!链接) return;

  const xjyl = ctx.getPluginExports?.("GF-plugin-xjyl");
  if (!xjyl || String(xjyl.跨插件接口版本 || "").split(".")[0] !== "2") return;

  // 第一步：纯本地识别平台（不发网络请求，但同样计入 10 次/分）
  const p = await xjyl.识别视频平台(ctx, 链接);
  if (p.http === 400) {
    await ctx.actions.call(消息路径(event), { msg_type: 0, content: "这个链接不是支持的视频平台" });
    return;
  }
  if (p.http === 429) { console.warn("平台识别超限：", p.原因); return; }
  console.log("识别到平台：", p.平台, p.平台名);   // 如 blbl / B站

  // 第二步：真正解析（会请求目标站点）
  const v = await xjyl.解析视频链接(ctx, 链接);
  if (v.http === 400) {
    // 未识别平台 / 作品删除 / 需登录 / 网络不通 —— 都是业务失败，不要重试
    await ctx.actions.call(消息路径(event), { msg_type: 0, content: "解析失败：" + v.原因 });
    return;
  }
  if (v.http === 429) {
    // 超过 10 次/分钟 —— 稍后重试，别当成"没有视频"
    await ctx.actions.call(消息路径(event), { msg_type: 0, content: "解析太频繁了，稍后再试" });
    return;
  }

  // 200：字段按需取，多数平台都有标题/作者/封面
  const 文本 = [
    "标题：" + v.标题,
    "作者：" + (v.作者 || "未知"),
    "时长：" + (v.时长 || "未知"),
    "直链：" + (v.视频链接 || "（无直链，可能是图文动态）")
  ].filter(Boolean).join("\n");
  await ctx.actions.call(消息路径(event), { msg_type: 0, content: 文本 });

  // 有封面就发图片消息（msg_type=7 富媒体需先上传，按你宿主的方式处理）
  if (v.封面) console.log("封面地址：", v.封面);
  if (v.图片 && v.图片.length) console.log("图文图片：", v.图片);
}
```

**视频解析返回字段（`http:200` 时）**

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `平台` | string | `blbl`/`dy`/`xhs`/`ks`/`yt`/`tt`/`x`/`tg`/`pan` |
| `标题` / `作者` | string | 多数平台有；图文动态可能为空 |
| `封面` | string | 封面图 URL，可能为空 |
| `视频链接` | string | 可播放直链，可能为空（图文/网盘无直链） |
| `图片` | string[] | 图文动态的图片列表 |
| `描述` | string | 简介 / 无直链时的说明 |
| `时长` | number\|null | 秒，部分平台不返回 |

> 支持平台：B站 / 抖音 / 小红书 / 快手 / TikTok / YouTube / X / Telegram / 网盘。
> 网盘链接只做识别与说明，不提供直链（需客户端打开）。

#### 7.4 状态码速查（务必按此分支）

```js
const r = await 任意接口(...);   // 同步接口不用 await
switch (r.http) {
  case 200: /* 成功，用 r.字段 */ break;
  case 400: /* 业务上没有 / 参数错 —— 提示用户，不要重试 */ break;
  case 429: /* 系统异常或调用超限 —— 降级或稍后重试 */ break;
  default:  /* 理论不会发生，按失败兜底 */ break;
}
```

#### 7.5 组合查询：一次拿多维数据

```js
const openid = event.author.user_openid;
const 战力 = xjyl.取玩家属性(ctx, openid);        // 60/分
const 职业 = xjyl.取玩家职业(ctx, openid);        // 60/分，未转职 → 400
const 背包 = xjyl.取玩家背包(ctx, openid);        // 30/分
const 今日 = xjyl.取今日进度(ctx, openid);        // 30/分

const 文本 = [
  "战力：" + (战力.http === 200 ? 战力.战力 : "未开号"),
  "职业：" + (职业.http === 200 ? 职业.职业 : "未转职"),
  "背包：" + (背包.http === 200 ? 背包.数量 + " 件" : "-"),
  "今日探索：" + (今日.http === 200 ? (今日.进度.探索 || 0) + " 次" : "-")
].join("\n");
```

#### 7.6 常见坑

| 坑 | 正确做法 |
| --- | --- |
| 把视频接口当同步用（忘了 `await`） | 拿到的是 Promise，`r.http` 是 `undefined` → 必须 `await` |
| 对 `400` 做重试 | 400 是"业务上没有"（未开号/未转职/链接不支持），重试无用 |
| 老代码用 `r.ok` | 2.0.0 已移除，一律改 `r.http === 200` |
| 传自己构造的假 ctx / 猜星甲路径 | 直接传你的 `ctx`，bridge 自动定位数据目录 |
| 只取一次 `getPluginExports` 就永久缓存 | 宿主刚启动可能还没加载星甲，要延迟重试 |


## 🧩 代码结构

- `index.mjs`：入口。导出 `plugin_init` / `plugin_onmessage` / `plugin_cleanup`，以及宿主配置用的 `plugin_config_ui` / `plugin_get_config` / `plugin_set_config`，还有本页的跨插件接口。
- `lib/core/`：基础设施（数据读写 `base.mjs`、QQ 消息 `qq.mjs`、路由 `router.mjs`、工具 `util.mjs`）。
- `lib/game/`：玩法与更新（玩家 / 战斗 / 农场 / 经济 / 在线更新 / 图片开关 / 运行状态图）。
- `lib/admin/`：管理面板与网页后台接口（`admin.mjs` / `webui.mjs`）。
- `lib/api/bridge.mjs`：跨插件调用接口（稳定契约）。
- `webui/`：网页控制台（React 远程模块）。
- `data/默认资源/`：自带资源（文本在代码包，图片在数据包）。

<a id="changelog"></a>

## 🔄 更新记录

见 [更新公告.md](更新公告.md) 与 [插件文档.md](插件文档.md) 内的更新公告，或 GitHub Releases。

<a id="license"></a>

## 📄 授权与二次分发

版权所有 © 2026 3671656786。保留所有权利（All Rights Reserved）。

未经授权禁止再分发。授权后二次分发时**必须同时保留**：

1. 原仓库地址：<https://github.com/3671656786/GF-plugin-xjyl>
2. 原作者：3671656786
3. 改动内容说明（列出相对原版本的全部修改）

授权申请：<3671656786@qq.com>（主题：星甲娱乐授权申请）。
已授权清单见 [LICENSE](LICENSE) 的「已授权清单（编号备案）」一节。

**免责声明**：作者及本仓库对插件的分发、使用、再分发或衍生修改不承担任何法律责任（含功能缺陷、数据丢失、账号风险及交易纠纷等）。完整条款见 [LICENSE](LICENSE)。
