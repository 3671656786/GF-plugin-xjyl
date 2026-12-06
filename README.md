# 星甲娱乐（GF-plugin-xjyl）· QQ 官方机器人娱乐插件

![版本](https://img.shields.io/badge/version-3.5.4--rc.3-blue.svg)
![框架](https://img.shields.io/badge/框架-咔咔珂%20kakake-0f766e.svg)
![平台](https://img.shields.io/badge/platform-QQ%20Official%20Bot-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)
![License](https://img.shields.io/badge/license-All%20Rights%20Reserved-red.svg)

**星甲娱乐**（插件 ID `GF-plugin-xjyl`）是运行在 **[咔咔珂（kakake）](https://github.com/tc-404/kakake)** 上的 **QQ 官方机器人娱乐插件**：
副本 / BOSS / 农场 / 药园 / 宠物 / 经济 / 群管 / 网页控制台，玩法全、指令多，数据和日志全部落在插件自己的目录里。

> 运行框架：**咔咔珂 kakake** — <https://github.com/tc-404/kakake>
> 本插件按它的插件规范开发：`GF-` 前缀（QQ 官方机器人）、`package.json` + `plugin.json` + ESM 入口 + 文档，
> 后台页面用 `ctx.router.page` 以远程 React 模块（`webuiModule`）形式挂载。

> ## ⚠️ 不接受 Pull Request
>
> 本仓库**不接收 PR，提交会被直接关闭**。有问题请提交 **issue**（Bug 用「反馈 Bug」模板，点子用「功能建议」模板）。
> 原因：插件自动更新会**验证官方签名**，发布包必须由维护者签发；接受外部 PR 会破坏这条信任链。详见 [贡献指南](.github/CONTRIBUTING.md)。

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

## ✨ 功能

- **战斗养成**：副本 / BOSS / 天下楼 / 转生 / 强化 / 装备词条 / 队伍 / 自动用药
- **生活经营**：农场 / 菜地 / 药园 / 宠物 / 厨房 / 钓鱼 / 做菜 / 时空门
- **经济系统**：星羽 / 星核 / 存款 / 银行 / 商店 / 交易行 / 联盟 / 股票 / 贷款 / 信用分 / 世界资金 / 赌场 / 转盘 / 抽卡
- **社交娱乐**：婚姻 / 音乐点歌 / B 站等视频解析 / 超能力 / 今日运势 / 每日任务 / 骰子 / 军衔
- **管理**：群管 / 封禁 / 全服倍率 / 主人管理 / 管理日志 / 网页控制台 / 插件自动更新
- **图片功能（3.5.4）**：群主/主人可开启，运行状态等界面用宿主 Sharp 渲染到背景图上（5 张随机取 1），以 md 内嵌图片发送

详细玩法见 [使用指南.md](使用指南.md) 与 [插件文档.md](插件文档.md)。

### 登录控制台

打开控制台先输密码，密码写在插件配置里（`data/<AppID>/GF-plugin-xjyl/config.json` 的「控制台密码」键）。

- **初始密码 `12345678`**，登录后请尽快改掉
- **新密码规则**：≥ 8 位，且同时包含大写字母、小写字母、数字、特殊符号
- **连续错误锁定**：同一 IP 连续 3 次错误 → 锁 24 小时；可在控制台「系统设置」或插件配置里解锁
- 登录令牌默认 7 天有效；改密码后其他设备立即掉线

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

## ⚙️ 插件配置弹窗

控制台插件列表点「插件配置」，可直接改（保存即生效，不重载）：

| 配置项 | 作用 |
| --- | --- |
| 最高权限者 openid | 拥有全部管理权限的唯一账号；留空用出厂默认 |
| 追加主人 | 多个 openid 用逗号/换行分隔，追加为主人；移除用 `星甲删主人#openid` 或控制台主人管理 |
| 控制台密码 | 网页控制台登录密码（初始 `12345678`）；建议用控制台 `/password` 接口改 |
| 常驻公告 | 每条消息底部灰字，留空关闭；最多显示 5 行 |
| 控制台解锁IP | 填 IP 解锁单个，填 `*` 解锁全部；保存后登录时自动清锁 |

## 🔐 忘记密码 / 被锁死了怎么办

1. **首选**：控制台插件列表 →「插件配置」，用「控制台解锁IP」和「控制台密码」两项，不需要进控制台。
2. **忘记密码且进不去配置**：删掉 `data/<AppID>/GF-plugin-xjyl/config.json` 里的「控制台密码」键（或整个文件后重载），会恢复初始密码 `12345678`，所有登录同时失效。
3. **IP 被锁**：插件配置填该 IP（或 `*`）保存；或删 `data/<AppID>/GF-plugin-xjyl/系统/控制台登录锁定.json` 后重载。
4. 登录/锁定事件写在 `data/<AppID>/GF-plugin-xjyl/log/控制台登录.jsonl`，可直接查看。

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

## 🧩 跨插件调用接口（同宿主插件互调）

### 兼容性

宿主 GF 协议管理器的 `ctx.getPluginExports(id)` 会返回**目标插件入口模块的导出对象**，只要目标插件状态为 `loaded`。
因此同宿主的另一个插件可以这样做：

```js
// 在另一个插件里
const xjyl = ctx.getPluginExports?.("GF-plugin-xjyl");
if (!xjyl || xjyl.跨插件接口版本?.split(".")[0] !== "1") {
  // 目标未加载，或接口主版本不兼容 → 自己降级处理
  return;
}
const r = xjyl.取玩家属性(ctx, "目标openid或编号");
if (r.ok) console.log(r.战力, r.星羽);
```

**约束与规范**：

1. **版本门禁**：先检查 `跨插件接口版本`（当前 `1.0.0`），**主版本不同必须重新适配**，不要硬调。
2. **传你自己的 ctx**：所有接口第一参是 `ctx`（调用方的），插件会用 `ctx.dataPath` 读写**本插件**的数据目录；不要用别的插件的路径去猜。
3. **不抛异常**：所有接口保证返回对象，失败是 `{ ok:false, 原因 }`；调用方仍应 try/catch 兜底。
4. **不要用它发消息**：这些接口只读写数据；发消息请用你自己的 `ctx.actions.call`。
5. **只读优先**：除 `写管理日志` 外都是读操作；写操作会明确标注，调用前确认权限。
6. **加载顺序**：请在目标插件 `loaded` 之后再取（`getPluginExports` 在未加载时返回 `undefined`）。

### 接口清单

| 函数 | 入参 | 返回 |
| --- | --- | --- |
| `取插件信息(ctx)` | — | `{ ok, 插件ID, 名称, 版本, 接口版本, 数据目录, 安装源目录 }` |
| `取玩家属性(ctx, 玩家)` | 玩家 = openid 或编号 | `{ ok, 编号, 昵称, 等级, 战力, 星羽, 星核, 存款, 血量, 血量上限 }` |
| `取全服概览(ctx)` | — | `{ ok, 玩家数, 战斗中 }` |
| `取排行榜(ctx, sort, limit)` | sort 支持 战力/等级/星羽/星核/存款/转生，默认战力；limit 默认 10，最大 100 | `{ ok, 排序, 列表:[{id,编号,昵称,战力,…}] }` |
| `读玩家存档(ctx, 玩家, 键)` | 键名见 `lib/core/util.mjs` 的 `P` 表（如 `星羽`、`等级`） | `{ ok, 玩家, 键, 值 }` |
| `取世界资金(ctx)` | — | `{ ok, 余额 }` |
| `取下载源(ctx)` | — | `{ ok, 键, 名 }` |
| `取主人名单(ctx)` | — | `{ ok, 名单:[openid] }` |
| `写管理日志(ctx, 动作, 说明)` | 均为字符串 | `{ ok }` |

> 这些接口在 `lib/api/bridge.mjs` 实现，由 `index.mjs` 显式导出。**不要依赖 `export *` 的偶然导出**；跨插件只调用上表列出的稳定接口。

## 🧩 代码结构

- `index.mjs`：入口。导出 `plugin_init` / `plugin_onmessage` / `plugin_cleanup`，以及宿主配置用的 `plugin_config_ui` / `plugin_get_config` / `plugin_set_config`，还有本页的跨插件接口。
- `lib/core/`：基础设施（数据读写 `base.mjs`、QQ 消息 `qq.mjs`、路由 `router.mjs`、工具 `util.mjs`）。
- `lib/game/`：玩法与更新（玩家 / 战斗 / 农场 / 经济 / 在线更新 / 图片开关 / 运行状态图）。
- `lib/admin/`：管理面板与网页后台接口（`admin.mjs` / `webui.mjs`）。
- `lib/api/bridge.mjs`：跨插件调用接口（稳定契约）。
- `webui/`：网页控制台（React 远程模块）。
- `data/默认资源/`：自带资源（文本在代码包，图片在数据包）。

## 🔄 更新记录

见 [更新公告.md](更新公告.md) 与 [插件文档.md](插件文档.md) 内的更新公告，或 GitHub Releases。

## 📄 授权与二次分发

版权所有 © 2026 3671656786。保留所有权利（All Rights Reserved）。

未经授权禁止再分发。授权后二次分发时**必须同时保留**：

1. 原仓库地址：<https://github.com/3671656786/GF-plugin-xjyl>
2. 原作者：3671656786
3. 改动内容说明（列出相对原版本的全部修改）

授权申请：<3671656786@qq.com>（主题：星甲娱乐授权申请）。
已授权清单见 [LICENSE](LICENSE) 的「已授权清单（编号备案）」一节。

**免责声明**：作者及本仓库对插件的分发、使用、再分发或衍生修改不承担任何法律责任（含功能缺陷、数据丢失、账号风险及交易纠纷等）。完整条款见 [LICENSE](LICENSE)。
