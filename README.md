<div align="center">

<img src="./docs/assets/banner.svg" alt="Pocket Soil · 素材苗床 Seedbed" width="100%" />

# Pocket Soil · 素材苗床 Seedbed

**让收藏不只是被保存，而是能够被整理、找到并再次使用。**

面向设计者与创作者的跨来源私人收藏整理平台——把散落在视频平台、代码社区和浏览器中的收藏集中到一处，
通过批量导入、AI 标签、主题整理和搜索，重新发现已经收藏过的内容。

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-1b3a2a?style=flat-square)](./LICENSE)
[![Based on Karakeep](https://img.shields.io/badge/Based%20on-Karakeep-5f9e5a?style=flat-square)](https://github.com/karakeep-app/karakeep)
[![TypeScript](https://img.shields.io/badge/TypeScript-Next.js%20%2B%20React-c67b4e?style=flat-square)](#技术栈)
[![Status](https://img.shields.io/badge/Status-早期开发-d9b36c?style=flat-square)](#当前状态)

[功能一览](#功能一览) · [收藏的旅程](#一条收藏的旅程) · [界面预览](#界面预览) · [技术栈](#技术栈) · [本地开发](#本地开发) · [开源来源](#开源来源与许可证)

</div>

> [!IMPORTANT]
> **二次开发声明**：本项目基于开源项目 [Karakeep](https://github.com/karakeep-app/karakeep) 修改开发，
> Karakeep 由 [Localhost Labs Ltd](https://localhostlabs.co.uk/) 所有。本仓库遵循
> [GNU Affero General Public License v3.0（AGPL-3.0）](./LICENSE)；若将修改后的版本通过网络向用户提供服务，
> 需按许可证要求向这些用户提供对应源代码。第三方组件仍分别遵循其各自许可证。

---

## 为什么做它

收藏夹越攒越多，真正要用的那一条却总找不到：

| 痛点 | 素材苗床的做法 |
| --- | --- |
| 收藏散落在 Bilibili、GitHub、浏览器书签等各处 | **集中导入**：多来源统一管理链接与收藏夹 |
| 只存了链接，想不起为什么收藏 | **快速理解**：保留标题、简介、来源及原始链接，减少重复打开确认 |
| 手工打标签太累，标签越打越乱 | **辅助整理**：个人标签库 + AI 推荐标签，用户随时可改 |
| 找的时候只能靠记忆翻 | **准确找回**：关键词、标签、主题、来源多维筛选 |
| 存完就吃灰，再也不打开 | **再次使用**：逐张整理未标记收藏 +「今日漫游」再发现 |

## 一条收藏的旅程

<div align="center">
<img src="./docs/assets/collection-flow.svg" alt="导入 → 预览去重 → AI 标签 → 今日漫游" width="100%" />
</div>

## 功能一览

<table>
<tr>
<td width="33%" valign="top">

### 📥 多平台导入
单链接与批量粘贴；Bilibili 公开收藏夹、GitHub Stars、浏览器书签 HTML 导入；导入前预览勾选。

</td>
<td width="33%" valign="top">

### 🧹 去重与任务
重复链接识别，已有收藏不被新导入覆盖；后台任务带进度、失败记录与重试。

</td>
<td width="33%" valign="top">

### 🏷️ AI 标签
按标题与简介推荐 3–5 个标签，优先复用个人标签库；可增删替换，支持重新运行匹配。

</td>
</tr>
<tr>
<td width="33%" valign="top">

### 🌱 今日漫游
从未归档收藏抽取推荐卡片，未漫游优先、随机轮换；跳过/喜欢冷却 7 天，不感兴趣冷却 30 天。

</td>
<td width="33%" valign="top">

### 🔐 多用户隔离
注册登录与私人数据隔离，收藏默认仅本人可见；中英界面切换，无封面精简卡片布局。

</td>
<td width="33%" valign="top">

### 🪙 点数计费
AI 标签金币扣费、幂等防重、**失败自动退款**；欢迎金币与首次免费额度，管理员可调额并留流水。

</td>
</tr>
</table>

> 小红书、抖音目前为入口及建设中提示，尚未实现导入——在平台规则允许的范围内继续评估更多收藏来源。

## 界面预览

<div align="center">
<img src="./screenshots/homepage.png" alt="素材苗床首页" width="100%" />
<br />
<sub>素材苗床中文品牌界面：精简卡片布局，重点突出标题、简介、标签与来源。</sub>
</div>

## 当前已经实现

<details open>
<summary><b>收藏导入</b></summary>

- 单链接收藏与批量粘贴链接。
- Bilibili 公开收藏夹读取，提取视频标题、网址和公开简介。
- GitHub Stars 读取与导入。
- 小红书、抖音入口及建设中提示。
- 浏览器书签 HTML 等原有导入方式。
- 导入前预览、全选、全不选、反选及逐条勾选。
- 重复链接识别，已有收藏不会被新导入内容覆盖。
- 后台导入任务、处理进度、失败记录和重试。

</details>

<details open>
<summary><b>AI 标签与人工整理</b></summary>

- 导入时根据标题和简介推荐 3–5 个标签。
- 优先复用个人标签库，减少相似、重复标签。
- 用户可以增加、删除或替换 AI 标签。
- 「整理未标记收藏」和逐张整理流程。
- 支持重新运行 AI 标签匹配。

</details>

<details open>
<summary><b>账号与计费</b></summary>

- 多用户注册、登录及私人数据隔离。
- 新用户欢迎金币与首次免费 AI 标签额度。
- AI 标签金币扣费、幂等防重和失败自动退款。
- 管理员可以发放或扣减金币、发放额外免费额度。
- 内部或管理员账号可以设置为永久免费。
- 金币流水和管理员调整记录。

</details>

<details open>
<summary><b>今日漫游</b></summary>

- 从本人未归档链接收藏中抽取推荐卡片，未漫游过的优先，顺序随机轮换。
- 卡片展示标题、简介、来源、标签与真实推荐理由（如收藏天数），可打开原链接；打开不等于已使用，不做记录。
- 支持跳过、喜欢与不感兴趣反馈并持久化：跳过/喜欢冷却 7 天，不感兴趣冷却 30 天，冷却期内不重复出现。
- 无收藏与全部冷却中都有明确空状态说明。

</details>

<details open>
<summary><b>界面</b></summary>

- 「素材苗床」中文品牌界面。
- 中文与英文界面切换。
- 适合桌面端收藏整理的精简卡片布局。
- 无封面模式，重点突出标题、简介、标签和来源。

</details>

## 系统结构

<div align="center">
<img src="./docs/assets/architecture.svg" alt="Web / tRPC / Workers / SQLite / Meilisearch 架构" width="100%" />
</div>

## 技术栈

| 层 | 选型 |
| --- | --- |
| 前端 | Next.js、React、TypeScript、Tailwind CSS |
| 接口 | tRPC（`packages/trpc`） |
| 数据库 | SQLite、Drizzle ORM（迁移由 `@karakeep/db` 管理） |
| 搜索 | Meilisearch |
| 后台任务 | Worker 与任务队列（`apps/workers`） |
| 部署 | Docker Compose |
| 测试 | Vitest |
| 包管理 | pnpm workspace |

## 本地开发

本项目使用 Docker 运行本地开发环境。AI 服务密钥应只写入本地环境配置文件，不能提交到 Git。

| 入口 | 位置 |
| --- | --- |
| Web 应用 | `http://localhost:3000`（`apps/web`） |
| 后台任务 | `apps/workers` |
| 业务接口 | `packages/trpc` |
| 数据库迁移 | 由 `@karakeep/db` 管理 |

项目内的开发记录：

- [Bilibili 导入说明](./SEEDBED-BILIBILI-IMPORT.md)
- [GitHub Stars 导入说明](./SEEDBED-GITHUB-IMPORT.md)
- [界面设计说明](./SEEDBED-UI-DESIGN.md)
- [P0 开发计划](./SEEDBED-P0-PLAN.md)

## 隐私与安全原则

- 收藏默认仅本人可见。
- 不获取用户的平台密码或浏览器 Cookie。
- 不绕过登录、验证码、付费墙或来源网站的访问限制。
- 不下载和托管完整视频，收藏卡片跳转至原网站。
- API 密钥和模型密钥只保存在服务端环境中。
- 导入的网页内容始终按不可信数据处理。

## 近期计划

- [ ] 今日漫游的已使用状态与再发现统计。
- [ ] 标签合并、别名、层级及使用统计。
- [ ] 金币流水页面、充值套餐与支付渠道。
- [ ] 导入成本、AI 用量和管理员数据看板。
- [ ] 更完整的移动端适配。
- [ ] 在平台规则允许的范围内继续评估更多收藏来源。

## 开源来源与许可证

素材苗床（Pocket Soil / Seedbed）基于 [Karakeep](https://github.com/karakeep-app/karakeep) 修改开发。
Karakeep 由 [Localhost Labs Ltd](https://localhostlabs.co.uk/) 所有，并采用
[GNU Affero General Public License v3.0](./LICENSE) 许可证。

本仓库继续遵循 AGPL-3.0。若将修改后的版本通过网络向用户提供服务，需要按照许可证要求向这些用户提供对应源代码。
第三方组件仍分别遵循其各自许可证。

## 当前状态

当前版本用于产品验证与持续开发，尚未作为正式商业服务发布。功能、计费规则和数据结构仍可能调整。

---

<div align="center">
<img src="./screenshots/logo.png" alt="素材苗床 logo" width="72" />
<br />
<sub>把收藏种进苗床，等它再次被用上。</sub>
</div>
