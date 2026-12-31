import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'OSM 文档',
  description: 'OneStop Media（OSM）· 软件全功能永久免费的一站式家庭影院，从收片到观影一步到位。',
  lang: 'zh-CN',
  base: '/',
  appearance: 'dark',
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#101116' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { property: 'og:site_name', content: 'OneStop Media（OSM）文档' }]
  ],
  themeConfig: {
    siteTitle: 'OneStop Media',
    logo: '/logo.svg',
    nav: [
      { text: '首页', link: '/zh/' },
      { text: '使用教程', link: '/zh/guide/', activeMatch: '/zh/guide/' },
      { text: '功能一览', link: '/zh/introduction/features' },
      { text: '常见问题', link: '/zh/faq/troubleshooting' },
      { text: '开始部署', link: '/zh/guide/docker' },
      { text: '加入群组', link: 'https://t.me/+jd5Y1Loi4bs4MzA1' }
    ],
    sidebar: {
      '/zh/': [
        { text: '认识 OSM', items: [
          { text: '全部教程', link: '/zh/guide/' },
          { text: '项目概览', link: '/zh/introduction/what-is' },
          { text: '功能一览', link: '/zh/introduction/features' }
        ] },
        { text: '01 · 开始使用', items: [
          { text: '快速开始', link: '/zh/guide/quick-start' },
          { text: 'Docker 部署与升级', link: '/zh/guide/docker' },
          { text: '首次配置', link: '/zh/guide/first-run' },
          { text: '智能分类', link: '/zh/guide/smart-categories' },
          { text: '洗版功能', link: '/zh/guide/washing' },
          { text: '配置项总览', link: '/zh/guide/config' }
        ] },
        { text: '02 · 观看与聆听', items: [
          { text: '网页客户端', link: '/zh/guide/web-client' },
          { text: 'Android 手机 / 平板客户端', link: '/zh/guide/android-client' },
          { text: 'iOS / iPadOS 客户端', link: '/zh/guide/ios-client' },
          { text: 'Android TV 客户端', link: '/zh/guide/tv-client' },
          { text: '音乐库、歌单与 MV', link: '/zh/guide/music' },
          { text: '照片库与 AI 整理', link: '/zh/guide/photos' },
          { text: '内网缓存与转码', link: '/zh/guide/playback-cache' },
          { text: '字幕与 AI 翻译', link: '/zh/guide/subtitles' },
          { text: '弹幕', link: '/zh/guide/danmaku' },
          { text: '播放记录与统计', link: '/zh/guide/playback' },
          { text: 'Trakt 同步与推荐', link: '/zh/guide/trakt' }
        ] },
        { text: '03 · 资源与订阅', collapsed: false, items: [
          { text: '共享资源中心', link: '/zh/guide/shared-resource' },
          { text: '内置 PT 资源', link: '/zh/guide/pt' },
          { text: '订阅中心', link: '/zh/guide/subscribe-assistant' },
          { text: '智能追剧', link: '/zh/guide/watchlist' },
          { text: '演员订阅', link: '/zh/guide/actor-subscriptions' },
          { text: '115 网盘与整理', link: '/zh/guide/p115' }
        ] },
        { text: '04 · 管理媒体库', collapsed: true, items: [
          { text: '媒体库、分组与分面', link: '/zh/guide/media-management' },
          { text: '虚拟媒体库', link: '/zh/guide/custom-collections' },
          { text: '封面与增强功能', link: '/zh/guide/enhancements' },
          { text: '整理记录', link: '/zh/guide/organize-records' }
        ] },
        { text: '05 · 自动化与维护', collapsed: true, items: [
          { text: 'AI 接入与一键迁移（MCP）', link: '/zh/guide/ai-agent-mcp' },
          { text: 'Web 控制台', link: '/zh/guide/web-ui' },
          { text: '任务与调度', link: '/zh/guide/scheduler' },
          { text: '实时监控', link: '/zh/guide/monitor' },
          { text: '媒体事件与下载巡检', link: '/zh/guide/webhook' },
          { text: '外部服务集成', link: '/zh/guide/integrations' },
          { text: '用户与权限', link: '/zh/guide/user-management' },
          { text: '网络穿透与 Cloudflare 令牌', link: '/zh/guide/network-traversal' },
          { text: '外部反向代理', link: '/zh/guide/reverse-proxy' }
        ] },
        { text: '需要帮助？', items: [
          { text: '常见问题与故障排查', link: '/zh/faq/troubleshooting' },
          { text: '加入 Telegram 交流群', link: 'https://t.me/+jd5Y1Loi4bs4MzA1' },
          { text: '提交 Issue 反馈', link: 'https://github.com/hbq0405/osm/issues' }
        ] }
      ]
    },
    footer: { message: 'OneStop Media（OSM）· 软件全功能永久免费 · 一站式家庭影院', copyright: '© 2026 OneStop Media · 用户文档' },
    search: {
      provider: 'local',
      options: { translations: {
        button: { buttonText: '搜索教程', buttonAriaLabel: '搜索教程' },
        modal: {
          noResultsText: '没有找到相关教程', resetButtonTitle: '清空搜索',
          backButtonTitle: '返回', displayDetails: '显示详细结果',
          footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
        }
      } }
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/hbq0405/osm' },
      {
        icon: { svg: '<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Telegram</title><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>' },
        link: 'https://t.me/+jd5Y1Loi4bs4MzA1',
        ariaLabel: '加入 Telegram 交流群'
      }
    ],
    editLink: { pattern: 'https://github.com/hbq0405/osm/edit/main/docs/:path', text: '在 GitHub 上完善此页' },
    lastUpdated: { text: '最后更新', formatOptions: { dateStyle: 'short' } },
    docFooter: { prev: '上一页', next: '下一页' },
    outline: { label: '本页内容', level: [2, 3] },
    returnToTopLabel: '回到顶部', sidebarMenuLabel: '教程目录', darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式', darkModeSwitchTitle: '切换到深色模式'
  }
})
