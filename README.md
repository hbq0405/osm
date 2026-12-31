# OneStop Media（OSM）官方文档与反馈中心

[![中文文档](https://img.shields.io/badge/Wiki-中文文档-brightgreen)](https://osm.55565576.xyz/zh/)
[![Telegram](https://img.shields.io/badge/Telegram-加入群组-2CA5E0?logo=telegram&logoColor=white)](https://t.me/+jd5Y1Loi4bs4MzA1)

**OneStop Media（OSM）** 是一站式家庭影院系统——从收片、追更、整理入库，到多端观影、听歌与照片管理，将完整影音流程连成一体。

> **软件一站式全功能永久免费**：无 Plus/Pro 捐赠门槛、无授权卡密限制、无媒体库数量上限，拉取公开 Docker 镜像即可开箱使用全部核心软件能力。

- **官方文档站**：[https://osm.55565576.xyz/](https://osm.55565576.xyz/)
- **Telegram 交流群**：[加入官方群组](https://t.me/+jd5Y1Loi4bs4MzA1)
- **问题反馈与功能建议**：[GitHub Issues](https://github.com/hbq0405/osm/issues)
- **Docker 公开镜像**：`hbq0405/osm:latest`（支持从 ETKN 原地平滑升级）

## 核心亮点

- **全功能永久免费开放**：内置媒体服务、虚拟媒体库、个人推荐、内置 PT 引擎、Trakt 同步、AI 字幕翻译、弹幕、音乐与 MV、照片库 AI 整理等核心软件功能全部免费使用。
- **一键网络穿透（无 IPv4 公网刚需）**：内置网络穿透引擎，一键部署 Cloudflare 307 重定向与自动 HTTPS 证书续期，支持固定外网域名直连、企微固定回调与多下载器自动打洞，详见 [网络穿透与 Cloudflare 令牌](https://osm.55565576.xyz/zh/guide/network-traversal.html)。
- **AI 接入与一键迁移（MCP / Agent）**：内置原生 Streamable HTTP MCP（`/api/mcp`）与等价 REST 接口，提供 16 个分权安全工具与 3 套预设提示词（新手基础配置向导、MP / Emby 一键迁移、日常排障维护），让 Cindy、Claude Code、Cursor、OpenClaw、Codex 等外部 AI 助手安全协助小白初始化整理/洗版规则、完成一键迁移与日常运维，默认预演、全链路脱敏且全程审计可追溯，详见 [AI 接入与一键迁移（MCP / Agent）](https://osm.55565576.xyz/zh/guide/ai-agent-mcp.html)。
- **多端原生观影与聆听**：
  - **网页客户端**：浏览器直达海报墙、文件夹连播、内网缓存与转码、音乐与 MV、照片库浏览。
  - **Android 手机 / 平板原生客户端（免费直装 APK，无需自签）**：Kotlin + Jetpack Compose 原生适配，最低支持 Android 8.0+，支持 Media3 硬解、libass/PGS/透明字幕、AI 实时翻译、弹幕、音乐后台播放与照片灯箱，详见 [Android 手机 / 平板客户端指南](https://osm.55565576.xyz/zh/guide/android-client.html)（[APK 发行页](https://github.com/hbq0405/osm-android/releases)）。
  - **iOS / iPadOS 原生客户端（当前需自签安装）**：iPhone / iPad 双端原生 SwiftUI 适配，支持硬解 HDR/杜比视界、蓝光 ISO、ASS/PGS 字幕、AI 实时翻译、弹幕与画中画，详见 [iOS / iPadOS 客户端指南](https://osm.55565576.xyz/zh/guide/ios-client.html)（[未签名 `.ipa` 发行页](https://github.com/hbq0405/osm-ios/releases/latest)）。
  - **Android TV 客户端**：原生遥控器大屏体验、音轨/字幕/弹幕与原盘播放，详见 [Android TV 客户端指南](https://osm.55565576.xyz/zh/guide/tv-client.html)（[APK 发行页](https://github.com/hbq0405/etkn-tv/releases/latest)）。
- **照片库与本地 AI 整理**：本地离线人脸识别、地理定位与智能位置补全、中文语义搜索、幻灯片实时调色美化（联动音乐库 BGM）以及电脑浏览器 WebGPU AI 画质修复，详见 [照片库与 AI 整理](https://osm.55565576.xyz/zh/guide/photos.html)。

## 快速开始

推荐通过 Docker Compose 一键部署 `hbq0405/osm:latest` 与 PostgreSQL（无需另装外部 Emby）：

1. 阅读 [快速开始](https://osm.55565576.xyz/zh/guide/quick-start.html) 与 [Docker 部署与升级](https://osm.55565576.xyz/zh/guide/docker.html)。
2. 启动后访问 `http://服务器IP:8097/web/` 进入网页客户端，或 `/profile` 进入管理与个人中心。
3. 如从旧版 ETKN 升级，请先手动备份 PostgreSQL 与 `/config`，保留原库配置并将镜像切换为 `hbq0405/osm:latest` 即可自动迁移。

## 反馈规范

日常使用交流与问题讨论欢迎加入 [Telegram 交流群](https://t.me/+jd5Y1Loi4bs4MzA1)；提交 Bug 或功能建议请前往 [GitHub Issues](https://github.com/hbq0405/osm/issues)，提交前建议先检索 [官方文档](https://osm.55565576.xyz/zh/guide/) 与 [常见问题与故障排查](https://osm.55565576.xyz/zh/faq/troubleshooting.html)。

反馈 Bug 时请提供：
- OSM 版本号与运行方式（Docker / 宿主机系统）
- 客户端类型（Web / Android 手机平板 / iOS / Android TV / 第三方）与复现步骤
- 脱敏后的相关任务日志或错误信息（**切勿附带 Cookie、密码、Token、API Key、带认证直链或数据库备份**）

## 说明

本仓库用于承载 OneStop Media（OSM）公开用户文档与社区 Issues；OSM 主程序源码仓库为私有，部署和使用公开镜像不需要源码访问权限。
