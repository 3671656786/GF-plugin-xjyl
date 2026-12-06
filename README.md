# 星甲娱乐（GF-plugin-xjyl）

咔咔珂（Kakake）QQ 官方机器人娱乐插件，3.0 模块化版本。

**宿主仓库**：[tc-404/kakake](https://github.com/tc-404/kakake)（咔咔珂本体，本插件依赖它运行）

![version](https://img.shields.io/github/v/release/3671656786/GF-plugin-xjyl?label=version&color=007ec6)
![框架](https://img.shields.io/badge/框架-咔咔珂%20kakake-28a745)
![platform](https://img.shields.io/badge/platform-QQ%20Official%20Bot-4c88d9)
![node](https://img.shields.io/badge/node-%3E%3D20-339933)
[![license](https://img.shields.io/badge/license-All%20Rights%20Reserved-red)](README.md#授权与二次分发)

> ## ⚠️ 不接受 Pull Request
>
> **本仓库不接收 PR，提交会被直接关闭。** 有问题或想法请提交 **issue**：
> - 🐛 Bug → 用「反馈 Bug」模板（写清复现步骤和版本）
> - 💡 点子 → 用「功能建议」模板
>
> 原因：插件自动更新会**验证官方签名**，发布包必须由维护者用官方账号签发；接受外部 PR 会破坏这条信任链。详见 [贡献指南](.github/CONTRIBUTING.md)。

## 功能

副本 / BOSS / 天下楼 / 转生 / 强化 / 探索 / 挖矿 / 打工 / 钓鱼 / 做菜 / 赌场 / 转盘 / 抽卡 / 银行 / 商店 / 交易行 / 装备升级与转移 / 联盟 / 排行榜 / 音乐点歌 / B 站解析 / 超能力 / 时空门 / 新手指引 / 每日任务 / 群管 / 网页控制台；战斗自动用药。

- 详细使用说明：[使用指南.md](使用指南.md)
- 完整功能文档：[插件文档.md](插件文档.md)
- 更新记录：[插件文档.md](插件文档.md) 内的更新公告，或 GitHub Releases 页面

## 安装

1. 从 Releases 下载 `GF-plugin-xjyl-vX.Y.Z.zip`，解压得到插件目录。
2. 将整个 `GF-plugin-xjyl` 目录放入咔咔珂的 `plugins/` 下。
3. 在控制台插件列表打开总开关即可加载。

## 依赖：Sharp 图片引擎（宿主一键安装）

本插件的「今日运势」图片卡片、部分图片渲染依赖 **Sharp**。Sharp 由**宿主统一提供**，插件不自带、也不在插件内安装。

- 如果运势图正常显示、控制台「系统管理 → Sharp」显示已安装，则无需操作。
- 如果提示 Sharp 未安装 / 运势图不显示：在**宿主控制台 → 设置（或系统管理）→ 图片引擎 Sharp → 点「一键安装」**，装完无需重启即可使用。
- 宿主仓库：[tc-404/kakake](https://github.com/tc-404/kakake)。详细部署见宿主的说明文档。

> Sharp 只影响图片渲染；装不上时其余玩法（战斗、农场、经济等）照常可用，只是运势卡会退化为文字或原图。

## 网页控制台

插件启用后，控制台插件列表中点击「打开控制台」。首次登录默认密码见使用指南，登录后请尽快修改。

## 授权与二次分发

版权所有 © 2026 3671656786。保留所有权利（All Rights Reserved）。

未经授权禁止再分发。授权后二次分发时**必须同时保留**：

1. 原仓库地址：https://github.com/3671656786/GF-plugin-xjyl
2. 原作者：3671656786
3. 改动内容说明（列出相对原版本的全部修改）

授权申请邮箱：3671656786@qq.com（主题：星甲娱乐授权申请）。

**已授权清单**：已批准 1 项授权 —— **XJYL-2026-001** 授权 `kakake-plugin-main`（咔咔珂宿主插件市场，https://github.com/tc-404/kakake-plugin-main ）下载分发本插件。完整备案表（编号 + 仓库 / 下载链接）见 [LICENSE](LICENSE) 的「二、已授权清单（编号备案）」一节 —— 只有列在表中的编号才是有效授权，可凭编号核对来源真伪。

**免责声明**：作者本人（3671656786）及本仓库（GF-plugin-xjyl）对插件的分发、使用、再分发或衍生修改**不承担任何法律责任**（含功能缺陷、数据丢失、账号风险及交易纠纷等）。完整条款见 [LICENSE](LICENSE)。
