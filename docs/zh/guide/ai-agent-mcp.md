---
title: AI 接入与一键迁移（MCP / Agent）
description: 使用 OSM 原生 Streamable HTTP MCP 与分权 Agent Token，让外部 AI 助手安全完成新手基础配置向导、MoviePilot + Emby 一键迁移、整理与洗版规则调优及日常运维。
---

# AI 接入与一键迁移（MCP / Agent）

OneStop Media（OSM）内置原生 **MCP（Model Context Protocol）Streamable HTTP** 与等价 **REST Agent 接口**，面向 Cindy、Claude Code、Cursor、OpenClaw、Codex 等外部 AI 助手开放 **16 个安全受控工具**。你无需手动逐项搬运配置、硬啃复杂的分类/洗版规则或进容器翻日志，让 AI 在**默认预演、零明文凭据回吐、全程审计可追溯**的前提下，帮你完成新手基础配置、MoviePilot + Emby 一键迁移、故障诊断与日常运维。

::: tip 全功能永久免费开放
原生 MCP / Agent 接入、一键迁移工具与 AI 审计日志均属于 OSM 核心能力，**全功能永久免费开放**，不设功能分级或调用次数限制。
:::

## 先分清两个“AI 设置”：一句话看懂区别

OSM 设置中心里有两处带“AI”的入口，用途完全不同，配置前先确认自己要做什么：

| 设置入口 | 谁调谁？ | 需要填什么？ | 典型用途 |
| --- | --- | --- | --- |
| **设置 › 账号与连接 › AI 服务** | **OSM 调外部大模型** | 填写你的大模型服务商与 **API Key** | 供 OSM 内置的影视标题/简介翻译、文件名辅助识别、字幕文本翻译以及任务中心「智能排查」使用 |
| **设置 › AI 接入与一键迁移** | **外部 AI 助手连进 OSM** | **不用填大模型 Key**，由 OSM 颁发分权 **Agent Token** | 让 Cindy、Claude Code、Cursor、OpenClaw、Codex 等外部 AI 助手通过 MCP/REST 安全连接 OSM，执行一键迁移、查失败日志、调优 PT 站点与刷新媒体库 |

## 3 步极速上手

进入 **Web 控制台 → 设置 › AI 接入与一键迁移**（管理员可见），按下面 3 步即可接通外部 AI 助手：

### 第 1 步：点快捷卡片「一键生成」专属 Token

页面提供 **3 种场景预设**，按需点击「一键生成」即可，也可以展开下方的 **自定义创建 Token** 面板自行指定名称、有效期（2 小时 / 24 小时 / 7 天 / 30 天 / 永不过期）和权限勾选：

| 预设卡片 | 有效期与权限 | 包含 Scopes | 适用场景 |
| --- | --- | --- | --- |
| **MP / Emby 一键迁移** | `2 小时 · 迁移读写` | `read`、`migration:write` | 从 MoviePilot 与 Emby 一键迁移到 OSM，完成后自动过期更安全 |
| **只读排障诊断** | `24 小时 · 只读` | `read` | 仅读取脱敏运行状态、任务失败日志、诊断报告与 Issue 草稿，零写入风险 |
| **全功能 AI 运维** | `长期有效 · 全权限` | `read`、`migration:write`、`ops:write` | 长期有效（永不过期，随时可一键撤销），覆盖迁移、日常排障、站点限流调优、模块配置微调、失败重试与媒体库刷新 |

::: warning 明文 Token 仅显示一次
生成的 Agent Token 以 `osm_ag_` 开头，**明文仅在创建成功弹窗中显示一次**。关闭弹窗后，OSM 服务端只保存其 SHA-256 哈希值与前 12 位前缀（用于列表辨识），无法再次查看明文。如遗忘或怀疑泄露，请直接在下方列表点击 **撤销** 或 **删除** 并重新生成。
:::

### 第 2 步：复制弹窗内的 MCP 客户端配置 JSON

OSM 的原生 MCP 入口为 **`http(s)://你的OSM地址/api/mcp`**（采用 **Streamable HTTP** 协议，JSON-RPC 2.0 `POST /api/mcp`，兼容 MCP 协议 `2025-03-26` 与 `2024-11-05`）。

在 Token 创建成功弹窗中，直接点击 **复制 MCP 配置**，粘贴到你的 AI 客户端（Cindy / Claude Code / Cursor / OpenClaw / Codex 等）的 MCP 配置中即可：

```json
{
  "mcpServers": {
    "onestop-media": {
      "type": "http",
      "url": "http(s)://你的OSM地址/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_OSM_AGENT_TOKEN>"
      }
    }
  }
}
```

鉴权请求头同时支持以下三种写法：

- `Authorization: Bearer <token>`（标准推荐）
- `X-OSM-Agent-Token: <token>`
- `Authorization: osm_ag_...`（兼容部分 MCP 表单漏填 `Bearer ` 前缀的裸 Token 写法）

::: info 客户端不支持 MCP 怎么办？
如果使用的 AI 工具或自动化脚本暂不支持 MCP Streamable HTTP，OSM 同时提供等价的 **REST 接口**：
- `GET /api/agent/guide`：公开只读接入指南（返回协议说明、安全约束与工具清单，不含任何实例凭据）
- `GET /api/agent/tools`：查询可用工具列表与输入 Schema（需 `read` 权限）
- `POST /api/agent/tools/{tool_name}`：调用指定工具，沿用同一套分权 Agent Token 鉴权、`dry_run` 预演、脱敏与审计机制
:::

### 第 3 步：复制内置预设提示词发给 AI 助手

弹窗和配置页面都内置了**三套**经过验证的标准提示词（同时已注册为 MCP `prompts/list` 提示词），点击一键复制后直接发给已连接 OSM 的 AI 助手即可开干：

- **「新手基础配置向导」（`setup_osm_wizard`）**：用通俗大白话交互式引导小白完成 OSM 初始配置——涵盖使用方式（纯本地 / 115 网盘 / 两者兼用）、智能分类、洗版优先级与电影多版本槽位、重命名模板、季一致性、网络代理及通知，先预演确认再落库并执行全链路自检。
- **「MP / Emby 一键迁移」（`migrate_from_mp_and_emby`）**：引导 AI 按「盘点现状 → 获取 PT 模板 → 预演并导入 MoviePilot → 预演并导入 Emby → 全链路连通性自检」顺序操作。
- **「日常排障与后期维护」（`diagnose_osm`）**：引导 AI 先读取运行态健康摘要与失败任务明细，再按需进行 PT 站点限流调优、整理/洗版与模块配置微调、失败任务重试、媒体库刷新或生成脱敏 GitHub Issue 草稿。

## 16 个内置工具能力一览

OSM 当前内置 **16 个受控工具**，按场景分为四组：

### 1. 只读盘点与诊断（6 个，`read` 权限）

| 工具名 | 作用说明 |
| --- | --- |
| `osm_inspect_state` | 盘点 OSM 当前脱敏状态：版本、网络代理、115/TMDb 授权状态、PT 站点、下载器、媒体库、通知、订阅与近期失败任务 |
| `osm_list_pt_templates` | 列出 OSM 全部内置 PT 站点模板（`site_key`、名称、驱动、域名、Cookie/API Key 鉴权方式与默认限流），便于精确映射站点 |
| `osm_verify_setup` | 端到端全链路连通性自检：网络代理与 `image.tmdb.org` 可达性（含 Fake-IP 检测）、TMDb、115、已启用下载器、路径媒体库可读性及可选 PT 站点测活 |
| `osm_get_diagnostics` | 返回系统运行态健康摘要：版本、最新数据库迁移号、共享池连通与 O币余额、PT 站点健康/熔断情况、下载器在线状态及近期高频报错聚合 |
| `osm_list_tasks` | 按状态或工作流类型筛选列出任务中心近期任务及脱敏失败摘要 |
| `osm_get_task_logs` | 读取指定 `run_id` 的完整阶段状态（`workflow_steps`）与脱敏日志明细（`workflow_log_entries`），无需登录宿主机翻容器日志 |

### 2. MoviePilot + Emby 一键迁移（2 个，`migration:write` 权限，默认 `dry_run: true`）

| 工具名 | 作用说明 |
| --- | --- |
| `osm_migrate_moviepilot` | 幂等导入 MoviePilot 资产：网络代理、TMDb API Key、CookieCloud、PT 站点、下载器、追剧订阅与通知渠道；默认 `dry_run: true` 且 `overwrite: false` |
| `osm_migrate_emby` | 幂等导入 Emby 路径媒体库、用户账号与播放记录；默认 `dry_run: true`，播放记录严格按精确身份匹配，不按旧 ItemId 或片名模糊误配 |

### 3. 日常排障与安全运维（7 个，`read` / `ops:write` 分权，写操作默认 `dry_run: true`）

| 工具名 | 权限与默认行为 | 作用说明 |
| --- | --- | --- |
| `osm_search_resources` | `read`（只读） | 只读检索本地媒体库、共享池或 PT 聚合站点资源 |
| `osm_manage_pt_sites` | 列表 `read`；其余 `ops:write`（默认 `dry_run: true`） | 查看站点列表、调整限流/启停/搜索/RSS/养站/代理等参数、单站连通性测活或执行 CookieCloud 同步 |
| `osm_manage_config` | 查看 `read`；更新 `ops:write`（默认 `dry_run: true`） | 查看或微调白名单模块配置（`network`、`telegram_notifications`、`watchlist`、`collections`、`organize`、`metadata`、`emby`、`p115`、`tmdb`、`fanart`、`bangumi`、`omdb`、`danmaku`、`task_center`、`media_dedup`、`pt_filter`），始终剥离敏感凭据 |
| `osm_manage_organize_rules` | `get`/`defaults` 需 `read`；`update`/`sync_p115_dirs` 需 `ops:write`（默认 `dry_run: true`） | 读取与安全配置 OSM 整理与洗版规则：`get` 读取现网规则与目录上下文；`defaults` 获取官方默认模板与精确结构指南 `schema_guide`；`update` 默认 `dry_run: true` 预览校验更新 `usage_mode`、`categories`、`washing`（含洗版优先级与电影多版本槽位）、`rename`、`consistency`、`episode_regex`（支持 `revision` 乐观锁，**严格拦截删除已有分类或触发物理目录搬迁**）；`sync_p115_dirs` 在 115 模式下自动同步创建缺失的分类目录 |
| `osm_manage_subscriptions` | 列表 `read`；写操作 `ops:write`（默认 `dry_run: true`） | 查询追剧订阅，或新增/调整订阅状态与画质偏好 |
| `osm_retry_task` | `ops:write`（默认 `dry_run: true`） | 安全重试指定 `run_id` 中失败的任务项 |
| `osm_trigger_maintenance` | `ops:write`（默认 `dry_run: true`） | 触发白名单安全维护动作：`refresh_library`（刷新指定库）、`refresh_all_libraries`（刷新全部库）、`pt_health_check`（PT 站健康巡检）、`pt_detect_rss`（探测 RSS）、`shared_pool_refresh`（刷新共享池状态）、`subscription_search`（触发订阅搜索） |

### 4. 任务中心智能排查 + 一键提交脱敏 GitHub Issue（1 个，`read` 权限）

| 工具名 | 作用说明 |
| --- | --- |
| `osm_prepare_issue_draft` | 根据指定任务 `run_id` 与可选的 AI 排查结论、补充说明，生成严格脱敏的 Markdown Bug 报告以及面向 [`hbq0405/osm`](https://github.com/hbq0405/osm/issues) 的预填 GitHub Issue 链接；当 URL 参数过长时自动截断链接正文，同时在结果中保留完整脱敏 Markdown 以便复制粘贴 |

该能力也直接集成在 **任务中心 › 任务详情 › 智能排查** 界面中：当 OSM 内置 AI 排查完失败任务后，结果栏会提供 **一键提交 Issue** 和 **复制脱敏报告** 按钮（若 AI 判断疑似软件 Bug 还会醒目提示），自动附带脱敏后的 OSM 版本、系统架构、最新数据库迁移号、AI 排查结论与关键脱敏日志，避免在社区反馈时意外泄露 Cookie、API Key、密码或 `pick_code`。

## 安全边界与审计机制

为确保外部 AI 助手“好用但不越权”，OSM 在服务端强制落实四道硬性边界：

1. **默认 `dry_run: true` 先预演后落库**：所有迁移与运维变更工具默认仅返回预演差异（新增、更新、跳过与警告明细），确认无误后再显式传入 `dry_run: false` 正式执行。
2. **全链路脱敏，零明文凭据回吐**：无论工具返回结果、错误提示还是审计摘要，都会经过统一脱敏管道过滤密码、Cookie、API Key、Passkey、Bot Token、115 Token、`pick_code`、`Authorization` 头、URL 内嵌账密与 `osm_ag_` 令牌，仅暴露 `configured: true/false` 等非敏感状态元数据。
3. **无不可逆破坏性接口**：不开放删库、删用户、清空数据、删除已有智能分类、直接触发物理目录搬迁或删除 115 网盘文件等破坏性工具；如需停用分类只能置 `enabled: false`，涉及删除分类或搬迁物理目录必须前往 OSM Web 界面预检确认；模块配置修改与维护动作均受严格白名单约束。
4. **AI 操作审计日志全程可追溯**：在 **设置 › AI 接入与一键迁移** 页面底部提供 **AI 操作审计日志** 表格，记录每次调用的时间、Token 名称、通道（MCP / REST）、工具名、模式（预演 / 实写查询）、执行状态与脱敏摘要，随时可核查。

## 新手基础配置向导实践说明

如果你是第一次部署 OSM，面对智能分类、洗版优先级、重命名模板和季一致性不知道怎么下手，推荐使用 **「全功能 AI 运维」** 预设 Token（或在自定义创建中勾选 `read` + `ops:write`），配合 **「新手基础配置向导」（`setup_osm_wizard`）** 预设提示词，让 AI 按 4 步交互式帮你配完：

1. **静默盘点现状与规则结构**：AI 先调用 `osm_inspect_state`、`osm_manage_organize_rules(action="get")` 与 `osm_manage_organize_rules(action="defaults")`，摸清当前实例状态、官方默认模板以及合法字段枚举（`schema_guide`）。
2. **大白话分点确认需求**：AI 会用通俗问题向你确认 4 件事——使用方式（纯本地硬链/本地媒体、115 网盘整理或两者兼用）、智能分类习惯（电影/剧集/动漫/纪录片/综艺及地区/语言/追剧中细分）、洗版画质偏好（覆盖模式、4K/1080p、杜比视界/HDR/SDR、国语/中字、码率上限或电影多版本槽位）以及是否需要配置网络代理与 Telegram / 企微 / 飞书通知。
3. **预演校验方案**：AI 自动调用 `osm_manage_config` 与 `osm_manage_organize_rules(action="update", dry_run=true)`（115 模式下顺带预览 `action="sync_p115_dirs", dry_run=true`），把校验通过的变更清单整理成清晰中文让你核对。
4. **确认落库与全链路自检**：经你确认后，AI 才以 `dry_run: false` 依次落库（115 模式按需同步创建缺失分类目录），最后自动调用 `osm_verify_setup` 执行全链路连通性自检并输出核对报告。

## MoviePilot + Emby 一键迁移实践说明

如果你正在从 MoviePilot + Emby 切换到 OSM，建议直接用 **「MP / Emby 一键迁移」** 预设 Token（2 小时自动过期）配合内置迁移提示词，让 AI 助手依次完成以下步骤：

### 1. MoviePilot 幂等导入（`osm_migrate_moviepilot`）

支持从你提供的 MoviePilot 导出数据或配置整理并幂等导入以下项目（默认 `overwrite: false`，已有项默认跳过保护）：

- **网络代理**（`network_proxy`，支持 HTTP / HTTPS / SOCKS5）
- **TMDb API Key**（`tmdb_api_key`）
- **CookieCloud 配置**（`cookiecloud`，支持导入 UUID、密码与自动发现开关；由于 OSM 内置 `/cookiecloud/update` 接收端，迁移后可将浏览器插件直接指向 OSM，或按需用 `osm_manage_pt_sites` 触发 `cookiecloud_sync`）
- **PT 站点**（`pt_sites`，AI 会先查 `osm_list_pt_templates` 对照 OSM 内置站点模板与驱动，自动映射 `site_key` 与鉴权方式）
- **下载器**（`downloaders`，支持 qBittorrent 与 Transmission，含路径映射与默认保存路径）
- **追剧订阅**（`subscriptions`，按 TMDb ID、媒体类型与季号幂等去重导入）
- **通知渠道**（`notifications`，支持 Telegram、企业微信等渠道与凭据加密落库）

### 2. Emby 幂等导入（`osm_migrate_emby`）

按「先媒体库 → 再用户 → 最后播放记录」的顺序幂等导入：

- **路径型媒体库**（`libraries`）：导入目录路径与内容类型，供后续用户可见范围映射。
- **用户账号**（`users`）：已存在同名用户自动跳过，**绝不修改已有管理员密码**；新建普通用户可按 `allowed_library_names` 自动生成对应媒体库权限模板，未提供密码时自动生成随机临时密码。
- **播放记录**（`watch_history`）：**严格按稳定身份匹配**——仅允许通过以下四种方式关联 OSM 媒体项：
  1. 精确文件路径
  2. TMDb 电影 ID
  3. TMDb 剧集 ID + 季号 + 集号
  4. IMDb ID

  **严禁**按旧 Emby `ItemId` 或片名做模糊匹配，杜绝错绑；如果 OSM 中已有更新的观看进度会自动跳过，并在迁移报告中明确列出 `matched`（已匹配）、`updated`（已更新）、`skipped_newer`（已有更新进度）、`conflicts`（冲突）与 `unmatched`（未匹配）明细。

### 3. 迁移后自动全链路自检（`osm_verify_setup`）

迁移落库完成后，让 AI 调用 `osm_verify_setup` 执行一次全链路健康体检，重点核对：

- **网络代理与 `image.tmdb.org` Fake-IP 检测**：验证代理格式并对 `image.tmdb.org` 做 DNS 解析与 HTTP 探活；如果本地透明代理 / 旁路由将 `image.tmdb.org` 解析为 `198.18.0.0/15` Fake-IP 网段且未配置显式代理，工具会主动告警并提示配置 HTTP/SOCKS5 代理或将该域名排除出 Fake-IP，防止触发 SSRF 拦截导致海报加载失败。
- **TMDb 与 115 授权状态**：确认 TMDb Key 已生效；若需使用 115 整理或播放，提醒前往 **设置 › 账号与连接 › 115 网盘** 完成扫码授权。
- **已启用下载器与路径媒体库**：检测下载器在线连通性以及容器内路径媒体库目录是否可读。
- **PT 站点连通性**：可按需传入 `test_pt_site_keys` 抽检关键 PT 站点登录与访问状态。

## 常见问题

### Q：为什么我填了大模型的 API Key，还是不能让外部 AI 连进来？

大模型 API Key 填在 **设置 › 账号与连接 › AI 服务**，是给 OSM 自己调大模型用的；外部 AI 助手连入 OSM 需要在 **设置 › AI 接入与一键迁移** 生成以 `osm_ag_` 开头的 Agent Token，并把 `/api/mcp` 配置粘贴到外部 AI 客户端。

### Q：MCP 客户端提示 401 鉴权失败怎么排查？

1. 确认 Token 状态仍为 **有效**（未被撤销，也未超过 2 小时 / 24 小时等有效期）。
2. 核对请求头是否携带了 `Authorization: Bearer osm_ag_...`、`X-OSM-Agent-Token: osm_ag_...` 或裸填 `Authorization: osm_ag_...`，且首尾没有多余空格或换行。
3. 核对是否经过了外部反向代理（如 Nginx）把 `Authorization` 请求头丢弃或拦截。

### Q：调用写入工具时提示权限不足（403）？

说明当前 Token 缺少对应 Scope：导入迁移需要 `migration:write`，日常排障维护需要 `ops:write`。请按场景选择 **MP / Emby 一键迁移** 或 **全功能 AI 运维** 预设重新生成，或在自定义创建中勾选所需权限。

## 相关指南

- [首次配置](/zh/guide/first-run)
- [内置 PT 资源](/zh/guide/pt)
- [任务中心与智能排查](/zh/guide/scheduler)
- [外部服务集成](/zh/guide/integrations)
- [配置项总览](/zh/guide/config)
