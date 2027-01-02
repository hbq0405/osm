export type DemoId =
  | 'first-run'
  | 'smart-categories'
  | 'washing'
  | 'subscribe-assistant'
  | 'shared-resource'
  | 'media-management'

export type DemoTone = 'default' | 'accent' | 'success' | 'warn' | 'danger' | 'muted'

export interface DemoTabItem {
  id?: string
  label: string
  badge?: string
  active?: boolean
  activeAfter?: boolean
}

export interface DemoButtonItem {
  id?: string
  label: string
  labelAfter?: string
  variant?: 'primary' | 'secondary' | 'success' | 'danger'
}

export interface DemoCardItem {
  id?: string
  title: string
  badge?: string
  desc: string
  meta?: string
  selected?: boolean
  selectedAfter?: boolean
  tone?: DemoTone
}

export interface DemoFieldItem {
  id?: string
  label: string
  hint?: string
  control: 'switch' | 'select' | 'input' | 'badge'
  value: string | boolean
  valueAfter?: string | boolean
  tone?: DemoTone
  lockedAfter?: boolean
}

export interface DemoListItem {
  id?: string
  rank?: string
  rankTone?: DemoTone
  title: string
  subtitle?: string
  tags?: string[]
  status?: string
  statusAfter?: string
  statusTone?: DemoTone
  statusToneAfter?: DemoTone
  dimAfter?: boolean
  highlightAfter?: boolean
  draggable?: boolean
}

export interface DemoTesterResult {
  title: string
  verdict: string
  tone: 'success' | 'warn' | 'danger' | 'accent'
  detail: string
  showOnlyAfter?: boolean
}

export interface DemoTreeNode {
  path: string
  note?: string
  syncedBefore?: boolean
  syncedAfter?: boolean
}

export type DemoBlock =
  | { type: 'tabs'; items: DemoTabItem[] }
  | { type: 'toolbar'; title: string; subtitle?: string; buttons: DemoButtonItem[] }
  | { type: 'cards'; columns?: 2 | 3; items: DemoCardItem[] }
  | { type: 'fields'; items: DemoFieldItem[] }
  | { type: 'list'; title?: string; items: DemoListItem[] }
  | {
      type: 'tester'
      inputLabel: string
      inputValue: string
      buttonId?: string
      buttonLabel: string
      buttonLabelAfter?: string
      results: DemoTesterResult[]
    }
  | { type: 'tree'; root: string; nodes: DemoTreeNode[] }
  | { type: 'banner'; tone: 'accent' | 'success' | 'warn' | 'muted'; text: string; textAfter?: string; showOnlyAfter?: boolean }

export interface DemoStep {
  shortLabel: string
  title: string
  caption: string
  route: string
  activeNav: string
  targetId: string
  cursorHint?: string
  durationMs?: number
  toast?: string
  blocks: DemoBlock[]
}

export interface DemoScenario {
  id: DemoId
  title: string
  subtitle: string
  badge: string
  windowTitle: string
  navItems: string[]
  steps: DemoStep[]
}

export const DEMO_SCENARIOS: Record<DemoId, DemoScenario> = {
  'first-run': {
    id: 'first-run',
    title: '首次配置 4 步走通演示',
    subtitle: '从管理员登录、115 授权、一键套用智能分类模板到目录树自动补建',
    badge: '交互演示 · 4 步',
    windowTitle: 'OSM Web 控制台',
    navItems: ['服务授权', '数据源', '智能分类', '目录树'],
    steps: [
      {
        shortLabel: '进入向导',
        title: '首次进入 OSM 管理入口',
        caption: '打开 http://服务器IP:8097/profile 登录管理员，软件全功能永久免费，无需卡密激活。',
        route: '服务器:8097 › profile › 首次配置',
        activeNav: '服务授权',
        targetId: 'fr-start',
        durationMs: 3600,
        toast: '已进入初始化向导，准备配置 115 网盘授权',
        blocks: [
          {
            type: 'toolbar',
            title: '欢迎使用 OneStop Media',
            subtitle: '管理员已登录 · 无需外部 Emby',
            buttons: [
              { id: 'fr-start', label: '配置 115 授权 →', labelAfter: '正在打开授权…', variant: 'primary' }
            ]
          },
          {
            type: 'cards',
            columns: 3,
            items: [
              { title: '115 网盘模式', badge: '常用', desc: 'OpenAPI / Cookie 扫码接入，支持秒传与 STRM 整理', selectedAfter: true, tone: 'accent' },
              { title: '纯本地媒体库', badge: '可选', desc: '已有本地硬盘影视、音乐或照片，直接挂载即可' },
              { title: '永久免费开放', badge: '0 门槛', desc: '无 Plus/Pro 捐赠门槛与授权卡密限制', tone: 'success' }
            ]
          }
        ]
      },
      {
        shortLabel: '115 授权',
        title: '115 扫码 / OpenAPI 授权连接',
        caption: '在「服务授权」完成 115 扫码登录，凭据仅安全托管并支持倒计时自动续期，页面不回显明文。',
        route: '设置中心 › 服务授权 › 115 网盘',
        activeNav: '服务授权',
        targetId: 'fr-auth',
        durationMs: 3800,
        toast: '✓ 115 OpenAPI 已连接，Token 自动续期已开启',
        blocks: [
          {
            type: 'cards',
            columns: 2,
            items: [
              {
                id: 'fr-auth',
                title: '115 OpenAPI 扫码授权',
                badge: '推荐',
                desc: '点击发起网页 / 扫码授权，后台倒计时自动刷新 Token',
                meta: '点击模拟完成授权',
                selectedAfter: true,
                tone: 'accent'
              },
              {
                title: '凭据安全托管',
                badge: '脱敏保护',
                desc: '前端仅展示「已配置」状态，不回显完整 Cookie 或 Token',
                meta: '符合安全规范'
              }
            ]
          },
          {
            type: 'fields',
            items: [
              { label: '115 连接状态', control: 'badge', value: '待扫码授权', valueAfter: '已连接 · 自动续期', tone: 'success' },
              { label: 'TMDb 识别数据源', control: 'badge', value: '已就绪', tone: 'accent' }
            ]
          }
        ]
      },
      {
        shortLabel: '套用分类模板',
        title: '智能分类一键套用官方模板',
        caption: '不用手动编写复杂规则，一键套用「官方推荐标准版」即可拥有 3 大主分类 + 9 条二级规则。',
        route: '设置中心 › 整理 › 智能分类规则',
        activeNav: '智能分类',
        targetId: 'fr-tpl',
        durationMs: 3800,
        toast: '✓ 已套用「官方推荐标准版」（3 主分类 + 9 条防串门规则）',
        blocks: [
          {
            type: 'cards',
            columns: 3,
            items: [
              {
                id: 'fr-tpl',
                title: '官方推荐标准版',
                badge: '首推',
                desc: '电影 / 动漫 / 剧集 3 主分类 + 9 条原语言规则',
                selectedAfter: true,
                tone: 'accent'
              },
              { title: '精细完整版', badge: '收藏党', desc: '额外前置纪录片、动画电影与综艺独立规则' },
              { title: '极简轻量版', badge: '5 条', desc: '仅保留华语 / 外语电影、动漫与华语 / 外语剧集' }
            ]
          },
          {
            type: 'banner',
            tone: 'success',
            text: '点击上方模板卡片，自动填充全套二级规则',
            textAfter: '已载入：华语片 / 日韩片 / 欧美片 · 国漫 / 日番 / 其他 · 华语剧 / 日韩剧 / 欧美剧'
          }
        ]
      },
      {
        shortLabel: '补建目录树',
        title: '点击「一键补建目录树」完成初始化',
        caption: '自动在 115 网盘与本地目录中按模板建好全部子目录并绑定 CID，即可开始入库第一部影片。',
        route: '设置中心 › 整理 › 目录树校验与补建',
        activeNav: '目录树',
        targetId: 'fr-tree',
        durationMs: 4200,
        toast: '✓ 9 个目标目录全部对齐，OSM 首次配置完成！',
        blocks: [
          {
            type: 'toolbar',
            title: '校验 / 对齐 / 补建目录树',
            subtitle: '自动同步 115 CID 与本地 STRM 路径',
            buttons: [
              { id: 'fr-tree', label: '一键补建目录树', labelAfter: '✓ 目录已全部对齐', variant: 'success' }
            ]
          },
          {
            type: 'tree',
            root: '媒体库根目录/',
            nodes: [
              { path: '电影 / 华语片 · 日韩片 · 欧美片', note: '3 个子目录', syncedBefore: false, syncedAfter: true },
              { path: '动漫 / 国漫 · 日番 · 其他', note: '3 个子目录', syncedBefore: false, syncedAfter: true },
              { path: '剧集 / 华语剧 · 日韩剧 · 欧美剧', note: '3 个子目录', syncedBefore: false, syncedAfter: true }
            ]
          }
        ]
      }
    ]
  },

  'smart-categories': {
    id: 'smart-categories',
    title: '智能分类避坑与一键对齐演示',
    subtitle: '套用官方模板、理解「动漫前置 + 原语言防串门」并一键补建目录树',
    badge: '交互演示 · 4 步',
    windowTitle: 'OSM 整理配置',
    navItems: ['基础整理', '智能分类', '洗版优先级', '命名模板'],
    steps: [
      {
        shortLabel: '切到智能分类',
        title: '打开整理配置并切换「智能分类」',
        caption: '进入「设置中心 › 整理」，切换到「智能分类」标签页管理所有入库归类规则。',
        route: '设置中心 › 整理',
        activeNav: '基础整理',
        targetId: 'sc-tab',
        durationMs: 3400,
        toast: '已进入「智能分类」规则工作台',
        blocks: [
          {
            type: 'tabs',
            items: [
              { label: '基础整理', active: true, activeAfter: false },
              { id: 'sc-tab', label: '智能分类', badge: '9 规则', active: false, activeAfter: true },
              { label: '洗版优先级' }
            ]
          },
          {
            type: 'fields',
            items: [
              { label: '启用主分类一级目录', hint: '按 电影 / 动漫 / 剧集 分层', control: 'switch', value: true },
              { label: '待整理监控目录', control: 'badge', value: '/downloads/incoming', tone: 'muted' },
              { label: '未识别暂存目录', control: 'badge', value: '/downloads/unmatched', tone: 'muted' }
            ]
          }
        ]
      },
      {
        shortLabel: '套用标准模板',
        title: '一键套用「标准 / 家庭推荐」模板',
        caption: '选择官方推荐标准版，系统直接写入 3 大主分类和 9 条经过验证的二级规则。',
        route: '设置中心 › 整理 › 智能分类规则',
        activeNav: '智能分类',
        targetId: 'sc-tpl',
        durationMs: 3800,
        toast: '✓ 已套用「标准 / 家庭推荐」模板',
        blocks: [
          {
            type: 'cards',
            columns: 3,
            items: [
              {
                id: 'sc-tpl',
                title: '标准 / 家庭推荐版',
                badge: '推荐',
                desc: '电影 / 动漫 / 剧集 3 主类 + 9 条二级规则，结构清爽',
                selectedAfter: true,
                tone: 'accent'
              },
              { title: '精细完整版', badge: '进阶', desc: '新增纪录片、动画电影与综艺独立分类' },
              { title: '极简轻量版', badge: '极简', desc: '仅区分华语与外语，共 5 个文件夹' }
            ]
          },
          {
            type: 'banner',
            tone: 'accent',
            text: '点击即可载入整套规则（不勾选「国家/地区」，杜绝合拍片串门）',
            textAfter: '✓ 已载入 9 条规则：默认按「原始语言」匹配，且「动漫」排在「剧集」之前'
          }
        ]
      },
      {
        shortLabel: '防串门铁律',
        title: '动漫排在剧集前 + 原语言防合拍串门',
        caption: '规则按自上而下首次命中即停：动漫必须排在剧集前，且只用原始语言不用国家/地区。',
        route: '设置中心 › 整理 › 规则优先级顺序',
        activeNav: '智能分类',
        targetId: 'sc-rule',
        durationMs: 4200,
        toast: '命中验证：《进击的巨人》→ 动漫/日番；《巨齿鲨》→ 电影/欧美片',
        blocks: [
          {
            type: 'list',
            title: '自上而下匹配（支持左侧手柄拖拽排序）',
            items: [
              {
                rank: '#1',
                rankTone: 'accent',
                title: '电影 / 华语片',
                subtitle: '仅用「原始语言：国语/粤语」，留空国家/地区，中美合拍英语片不串门',
                tags: ['仅电影', '原语言: zh/cn', '国家: 留空'],
                status: '防合拍串门',
                statusTone: 'success',
                highlightAfter: true,
                draggable: true
              },
              {
                id: 'sc-rule',
                rank: '#5',
                rankTone: 'accent',
                title: '动漫 / 日番（排在剧集前）',
                subtitle: '同时满足「动画(16) + 原语言日语」，先于日韩剧截获番剧',
                tags: ['仅剧集', '动画(16)', '原语言: ja'],
                status: '点击验算',
                statusAfter: '✓ 命中《进击的巨人》',
                statusTone: 'muted',
                statusToneAfter: 'success',
                highlightAfter: true,
                draggable: true
              },
              {
                rank: '#8',
                rankTone: 'muted',
                title: '剧集 / 日韩剧（位于动漫之后）',
                subtitle: '只接收真人日剧、韩剧，不会误截动漫番剧',
                tags: ['仅剧集', '原语言: ja/ko'],
                status: '顺序安全',
                statusTone: 'muted',
                draggable: true
              }
            ]
          }
        ]
      },
      {
        shortLabel: '补建并保存',
        title: '一键补建 115 / 本地目录树并保存',
        caption: '点击顶部校验对齐按钮，自动在 115 网盘和本地创建缺失目录并绑定 CID。',
        route: '设置中心 › 整理 › 目录树对齐',
        activeNav: '智能分类',
        targetId: 'sc-sync',
        durationMs: 4000,
        toast: '✓ 115 网盘与本地目录树全部补建并保存成功',
        blocks: [
          {
            type: 'toolbar',
            title: '目录树自动校验与补建',
            subtitle: '同时对齐 115 CID 与本地 STRM 根目录',
            buttons: [
              { id: 'sc-sync', label: '一键补建目录树并保存', labelAfter: '✓ 已补建并保存', variant: 'primary' }
            ]
          },
          {
            type: 'tree',
            root: '115 & 本地媒体库根目录/',
            nodes: [
              { path: '电影 / 华语片 · 日韩片 · 欧美片', note: 'CID 自动绑定', syncedBefore: false, syncedAfter: true },
              { path: '动漫 / 国漫 · 日番 · 其他', note: 'CID 自动绑定', syncedBefore: false, syncedAfter: true },
              { path: '剧集 / 华语剧 · 日韩剧 · 欧美剧', note: 'CID 自动绑定', syncedBefore: false, syncedAfter: true }
            ]
          }
        ]
      }
    ]
  },

  washing: {
    id: 'washing',
    title: '阶梯洗版模板与 PT 规则测试器演示',
    subtitle: '一键套用默认模板（保留全局开关）、理解 P1→P3 阶梯并用测试器 1 秒验算',
    badge: '交互演示 · 4 步',
    windowTitle: '阶梯洗版优先级配置',
    navItems: ['覆盖模式', '洗版模板', '阶梯档位', '规则测试器'],
    steps: [
      {
        shortLabel: '打开配置',
        title: '打开「阶梯洗版优先级」并确认全局开关',
        caption: '保持顶部覆盖模式为「洗版」，其余全局开关按需开启；套用模板时不会覆盖这些顶部开关。',
        route: '设置中心 › 整理 › 洗版优先级',
        activeNav: '覆盖模式',
        targetId: 'ws-open',
        durationMs: 3500,
        toast: '已进入阶梯洗版配置，全局开关状态已锁定保留',
        blocks: [
          {
            type: 'fields',
            items: [
              { label: '同集 / 同电影覆盖模式', hint: '仅高洗低，绝不倒车', control: 'select', value: '洗版（默认）', tone: 'accent' },
              { label: '已完结季单集洗版', hint: '默认关闭，防止重复洗版', control: 'switch', value: false },
              { label: '硬字幕视觉识别', control: 'badge', value: '仅本地与整理上传', tone: 'success' }
            ]
          },
          {
            type: 'toolbar',
            title: '规则组：通用（电影 + 剧集）',
            subtitle: '适用分类留空 = 全分类开箱即用',
            buttons: [
              { id: 'ws-open', label: '选择官方内置模板', labelAfter: '已打开模板列表', variant: 'primary' }
            ]
          }
        ]
      },
      {
        shortLabel: '套用模板',
        title: '一键套用默认模板（保留全局开关）',
        caption: '3 套官方模板开箱即用且默认不含外文字幕翻译兜底，套用后顶部全局开关原样保留。',
        route: '设置中心 › 整理 › 一键套用官方模板',
        activeNav: '洗版模板',
        targetId: 'ws-tpl',
        durationMs: 3900,
        toast: '✓ 已套用「画质进阶版」，顶部全局开关未被重置',
        blocks: [
          {
            type: 'cards',
            columns: 3,
            items: [
              { title: '极简通用版', badge: '新手推荐', desc: 'P1 4K 中字 → P2 1080p 中字，最稳不易漏片' },
              {
                id: 'ws-tpl',
                title: '画质进阶版',
                badge: '影音进阶',
                desc: 'P1 4K DoVi/HDR → P2 4K WEB-DL → P3 1080p 兜底',
                selectedAfter: true,
                tone: 'accent'
              },
              { title: '轻量省空间版', badge: '控体积', desc: '自动排除 Remux，电影 ≤ 25GB / 剧集 ≤ 6GB' }
            ]
          },
          {
            type: 'banner',
            tone: 'success',
            text: '套用模板仅替换阶梯档位，保留顶部「覆盖模式」「硬字幕识别」等全局开关',
            textAfter: '✓ 已载入 P1 ~ P3 阶梯规则 · 顶部全局开关原样保留未重置！'
          }
        ]
      },
      {
        shortLabel: '阶梯排序',
        title: '查看 / 拖拽 P1 → P2 → P3 阶梯优先级',
        caption: '数字越小越优先：先有 P3 1080p 也会自动洗到 P1 4K DoVi；外语必带中字，华语原声自动豁免。',
        route: '设置中心 › 整理 › 阶梯档位顺序',
        activeNav: '阶梯档位',
        targetId: 'ws-p1',
        durationMs: 4000,
        toast: '阶梯生效：P1 > P2 > P3，已启用原产国豁免',
        blocks: [
          {
            type: 'list',
            title: '同档位内条件为 AND，拖拽可调整优先级',
            items: [
              {
                id: 'ws-p1',
                rank: 'P1',
                rankTone: 'accent',
                title: '4K DoVi / HDR',
                subtitle: '外语片必须带简体中字，华语片自动触发原产国豁免',
                tags: ['2160p', 'DoVi / HDR', '简体中字', '原产国豁免'],
                status: '最高优先级',
                statusAfter: '★ 优先洗版目标',
                statusTone: 'accent',
                statusToneAfter: 'success',
                highlightAfter: true,
                draggable: true
              },
              {
                rank: 'P2',
                rankTone: 'success',
                title: '4K WEB-DL',
                subtitle: '无杜比/HDR 时自动平滑衔接普通 4K',
                tags: ['2160p', 'WEB-DL', '简体中字', '原产国豁免'],
                status: '次优档',
                statusTone: 'muted',
                draggable: true
              },
              {
                rank: 'P3',
                rankTone: 'muted',
                title: '1080p 兜底',
                subtitle: '新片暂缺 4K 时先收 1080p，后续 4K 出来自动升级',
                tags: ['1080p', '简体中字', '原产国豁免'],
                status: '兜底档',
                statusTone: 'muted',
                draggable: true
              }
            ]
          }
        ]
      },
      {
        shortLabel: '规则测试器',
        title: 'PT 规则测试器：粘贴种子名 1 秒验算',
        caption: '零下载消耗，直接粘贴种子标题即可实时看到命中的洗版层级与具体跳过原因。',
        route: '资源中心 › PT 资源 › 识别与规则测试',
        activeNav: '规则测试器',
        targetId: 'ws-test',
        durationMs: 4400,
        toast: '✓ 测试完成：4K DoVi 中字命中 P1，无中字外语片精准拦截',
        blocks: [
          {
            type: 'tester',
            inputLabel: '粘贴种子标题（模拟诊断，不触发实际下载）',
            inputValue: 'Dune.Part.Two.2024.2160p.WEB-DL.DV.HDR.H265-ADWeb [中字]',
            buttonId: 'ws-test',
            buttonLabel: '开始规则测试',
            buttonLabelAfter: '✓ 诊断完成',
            results: [
              {
                title: '当前种子 · 沙丘2 (2024)',
                verdict: '命中 P1 · 允许洗版升级',
                tone: 'success',
                detail: '分类：电影/欧美片 · 满足 2160p + DoVi/HDR + 简体中字，高于库内 P3',
                showOnlyAfter: true
              },
              {
                title: '对比样例 · 同片无中字外语版',
                verdict: '⛔ 跳过（未达标拦截）',
                tone: 'danger',
                detail: '跳过原因：原语言 en 不触发原产国豁免，缺少简体中字轨',
                showOnlyAfter: true
              }
            ]
          }
        ]
      }
    ]
  },

  'subscribe-assistant': {
    id: 'subscribe-assistant',
    title: '订阅默认规则与「跟随全局」回退演示',
    subtitle: '为电影/剧集分别设新建默认 2160p，四源拦 1080p；老剧清空自定义规则秒回全局兜底',
    badge: '交互演示 · 4 步',
    windowTitle: 'OSM 订阅中心',
    navItems: ['订阅总览', '全局配置', '新建订阅', '编辑订阅'],
    steps: [
      {
        shortLabel: '全局配置',
        title: '打开「全局订阅配置」',
        caption: '在订阅中心点击全局配置，统一管理新建订阅默认规则与四源（PT / 共享池 / re0 / 频道）拦截策略。',
        route: '订阅中心 › 订阅总览',
        activeNav: '订阅总览',
        targetId: 'sub-cfg',
        durationMs: 3400,
        toast: '已打开「全局订阅配置」',
        blocks: [
          {
            type: 'toolbar',
            title: '统一订阅中心',
            subtitle: '覆盖内置 PT · 共享池 · re0 · 频道四路来源',
            buttons: [
              { id: 'sub-cfg', label: '全局订阅配置', labelAfter: '正在打开…', variant: 'primary' }
            ]
          },
          {
            type: 'fields',
            items: [
              { label: '全局洗版兜底策略', control: 'badge', value: 'P1 4K → P2 1080p 兜底', tone: 'accent' },
              { label: '生效资源来源', control: 'badge', value: 'PT · 共享池 · re0 · 频道', tone: 'success' }
            ]
          }
        ]
      },
      {
        shortLabel: '设默认 2160p',
        title: '分别为电影 / 剧集设新建默认 2160p',
        caption: '在「新建订阅默认规则」中独立设置电影和剧集的默认分辨率，只影响后续新建订阅，不改动已有订阅。',
        route: '订阅中心 › 全局订阅配置 › 新建订阅默认规则',
        activeNav: '全局配置',
        targetId: 'sub-def-tv',
        durationMs: 4000,
        toast: '✓ 已保存：新建电影与剧集订阅均默认预填 2160p',
        blocks: [
          {
            type: 'fields',
            items: [
              { label: '电影 · 新建默认分辨率', hint: '新建电影订阅自动预填', control: 'select', value: '跟随全局', valueAfter: '2160p (4K)', tone: 'accent' },
              {
                id: 'sub-def-tv',
                label: '剧集 · 新建默认分辨率',
                hint: '新建剧集订阅自动预填',
                control: 'select',
                value: '跟随全局',
                valueAfter: '2160p (4K)',
                tone: 'accent'
              },
              { label: '已有订阅规则', control: 'badge', value: '保持不变（互不覆盖）', tone: 'muted' }
            ]
          },
          {
            type: 'banner',
            tone: 'success',
            text: '未配置时新建订阅默认为「跟随全局」',
            textAfter: '✓ 保存后，新创建的电影 / 剧集订阅都会自动带上 2160p 自定义规则'
          }
        ]
      },
      {
        shortLabel: '四源拦 1080p',
        title: '新建剧集自动预填 2160p，四源统一拦截 1080p',
        caption: '创建热门新剧订阅时已自动带入 2160p，PT / 共享池 / re0 / 频道四源都会拦住 1080p、只收 4K。',
        route: '订阅中心 › 新建剧集订阅',
        activeNav: '新建订阅',
        targetId: 'sub-create',
        durationMs: 4200,
        toast: '✓ 剧集订阅已创建：四源自动拦截 1080p，直收 2160p',
        blocks: [
          {
            type: 'toolbar',
            title: '新建订阅 · 热门 4K 新剧（第 1 季）',
            subtitle: '分辨率规则已自动预填：2160p',
            buttons: [
              { id: 'sub-create', label: '创建订阅', labelAfter: '✓ 已启用 2160p 拦截', variant: 'primary' }
            ]
          },
          {
            type: 'list',
            title: '四源候选实时过滤结果',
            items: [
              { rank: 'PT / 共享池', rankTone: 'muted', title: '1080p WEB-DL 候选', status: '待检查', statusAfter: '⛔ 已拦截（非 2160p）', statusToneAfter: 'danger', dimAfter: true },
              { rank: 're0 / 频道', rankTone: 'muted', title: '1080p 推送候选', status: '待检查', statusAfter: '⛔ 已拦截（非 2160p）', statusToneAfter: 'danger', dimAfter: true },
              { rank: '四源优选', rankTone: 'success', title: '2160p 4K 中字候选', status: '待检查', statusAfter: '✅ 放行入库', statusToneAfter: 'success', highlightAfter: true }
            ]
          }
        ]
      },
      {
        shortLabel: '清空回退全局',
        title: '老剧无 4K？一键清空自定义规则回退 1080p 兜底',
        caption: '遇到确实没有 4K 源的老剧，点开「编辑订阅」点击「清空自定义规则」，立刻切回跟随全局 1080p 兜底入库。',
        route: '订阅中心 › 编辑订阅 · 经典老剧',
        activeNav: '编辑订阅',
        targetId: 'sub-clear',
        durationMs: 4200,
        toast: '✓ 已清空自定义规则，老剧立刻回退全局 1080p 兜底入库！',
        blocks: [
          {
            type: 'toolbar',
            title: '编辑订阅 · 经典老剧（无 4K 片源）',
            subtitle: '当前单条覆盖：仅允许 2160p',
            buttons: [
              { id: 'sub-clear', label: '清空自定义规则', labelAfter: '✓ 已切回跟随全局', variant: 'danger' }
            ]
          },
          {
            type: 'fields',
            items: [
              { label: '单条分辨率规则', control: 'badge', value: '自定义：2160p', valueAfter: '跟随全局（不限制）', tone: 'success' },
              { label: '当前候选匹配状态', control: 'badge', value: '暂无 4K 候选', valueAfter: '✓ 命中全局 1080p 兜底入库', tone: 'success' }
            ]
          }
        ]
      }
    ]
  },

  'shared-resource': {
    id: 'shared-resource',
    title: '按体积计价与 O币预算护栏演示',
    subtitle: '看懂 1 O币/GB 向上取整新规，配置预算护栏跳过 50 O币原盘、直选 20 O币 4K 秒存入库',
    badge: '交互演示 · 4 步',
    windowTitle: '共享资源中心',
    navItems: ['计价规则', '预算护栏', '候选预检', '入库结果'],
    steps: [
      {
        shortLabel: '按体积计价',
        title: '中心端最新「按体积计价」口径',
        caption: '影视按 1 O币/GB 向上取整、单文件上限 50 O币；新资源与剧集纯净版 1.5x；音乐单曲 1 / 单碟 5 / 多碟每碟 3。',
        route: '共享资源中心 › O币计价规则',
        activeNav: '计价规则',
        targetId: 'sr-price',
        durationMs: 4200,
        toast: '已核对最新按体积计价规则，无旧阶梯与默认季封顶',
        blocks: [
          {
            type: 'cards',
            columns: 3,
            items: [
              {
                id: 'sr-price',
                title: '影视按体积向上取整',
                badge: '1 O币 / GB',
                desc: '不足 1GB 按 1GB 计，单文件最高封顶 50 O币',
                selectedAfter: true,
                tone: 'accent'
              },
              {
                title: '新资源 & 剧集纯净版',
                badge: '1.5x 系数',
                desc: '新片与去广告纯净版按 1.5 倍计价（仍受单文件 50 O币封顶）',
                tone: 'warn'
              },
              {
                title: '音乐专辑与单曲',
                badge: '1 / 5 / 3',
                desc: '单曲 1 O币 · 单碟专辑 5 O币 · 多碟每碟 3 O币',
                tone: 'success'
              }
            ]
          },
          {
            type: 'banner',
            tone: 'accent',
            text: '搭配「自动转存 O币预算护栏」，大体积原盘不会意外刷空余额',
            textAfter: '下一步：设置单文件 30 O币上限 + 每日 200 O币限额'
          }
        ]
      },
      {
        shortLabel: '设预算护栏',
        title: '配置自动转存 O币预算护栏',
        caption: '进入「共享资源配置 › 自动转存 O币预算护栏」，设置单文件上限 30 O币与每日限额 200 O币。',
        route: '共享资源配置 › 自动转存 O币预算护栏',
        activeNav: '预算护栏',
        targetId: 'sr-cap',
        durationMs: 3900,
        toast: '✓ 预算护栏已开启：单文件 ≤ 30 O币，每日 ≤ 200 O币',
        blocks: [
          {
            type: 'fields',
            items: [
              { label: '启用自动转存 O币预算护栏', hint: '超预算自动跳过，不中断顺延选优', control: 'switch', value: false, valueAfter: true },
              {
                id: 'sr-cap',
                label: '单文件 O币上限',
                hint: '超过此值自动跳过该版本',
                control: 'input',
                value: '不限制',
                valueAfter: '30 O币',
                tone: 'accent'
              },
              { label: '每日 O币消耗限额', hint: '达到当日限额暂停自动转存', control: 'input', value: '不限制', valueAfter: '200 O币', tone: 'accent' }
            ]
          }
        ]
      },
      {
        shortLabel: '跳过 50 O币原盘',
        title: '遇到 50 O币原盘自动跳过',
        caption: '同片候选先遇到 62GB 的 50 O币封顶原盘，触发单文件 30 O币护栏自动跳过，继续评估下一个候选。',
        route: '共享资源 › 自动转存候选预检',
        activeNav: '候选预检',
        targetId: 'sr-skip',
        durationMs: 4100,
        toast: '⛔ 已自动跳过 50 O币原盘（超出 30 O币上限），顺延至 20 O币 4K',
        blocks: [
          {
            type: 'list',
            title: '同片候选预算预检（上限：30 O币 / 文件）',
            items: [
              {
                id: 'sr-skip',
                rank: '50 O币',
                rankTone: 'danger',
                title: '4K BluRay 原盘 · 62.4 GB',
                subtitle: '触顶 50 O币 > 单文件预算上限 30 O币',
                tags: ['超预算', '单文件封顶'],
                status: '预检中…',
                statusAfter: '⛔ 护栏跳过',
                statusTone: 'warn',
                statusToneAfter: 'danger',
                dimAfter: true
              },
              {
                rank: '20 O币',
                rankTone: 'success',
                title: '4K WEB-DL 中字 · 19.6 GB',
                subtitle: '按体积向上取整 20 O币 ≤ 30 O币上限，且符合洗版优先级',
                tags: ['预算内', '洗版优选'],
                status: '等待评估',
                statusAfter: '→ 预算内最优',
                statusTone: 'muted',
                statusToneAfter: 'accent',
                highlightAfter: true
              }
            ]
          }
        ]
      },
      {
        shortLabel: '20 O币秒存',
        title: '预算内按洗版优先级直选 20 O币 4K 秒存入库',
        caption: '跳过超预算原盘后，直接选中预算内画质最优的 20 O币 4K WEB-DL 秒存入库，省心省币。',
        route: '共享资源 › 秒存入库完成',
        activeNav: '入库结果',
        targetId: 'sr-pick',
        durationMs: 4200,
        toast: '✓ 20 O币 4K WEB-DL 秒存入库！今日已用 20 / 200 O币',
        blocks: [
          {
            type: 'toolbar',
            title: '预算内最优版本确认',
            subtitle: '已自动跳过 50 O币原盘，本次节省 30 O币',
            buttons: [
              { id: 'sr-pick', label: '秒存入库 (20 O币)', labelAfter: '✓ 已秒存入库', variant: 'success' }
            ]
          },
          {
            type: 'list',
            title: 'O币流水与当日预算',
            items: [
              {
                rank: '-20 O币',
                rankTone: 'success',
                title: '4K WEB-DL 中字 · 19.6 GB',
                subtitle: '115 秒传直达媒体库，自动补齐元数据与中字',
                tags: ['2160p', '简体中字', '预算内'],
                status: '准备秒传',
                statusAfter: '✅ 已入库',
                statusTone: 'accent',
                statusToneAfter: 'success',
                highlightAfter: true
              }
            ]
          },
          {
            type: 'banner',
            tone: 'success',
            text: '今日自动转存 O币消耗：0 / 200 O币',
            textAfter: '今日自动转存 O币消耗：20 / 200 O币（剩余 180 O币）'
          }
        ]
      }
    ]
  },

  'media-management': {
    id: 'media-management',
    title: '未识别纠错与元数据/演职员锁定演示',
    subtitle: '从整理记录筛选未识别、手动指定 TMDb ID 精准入库，到详情页改角色译名并锁定保存',
    badge: '交互演示 · 4 步',
    windowTitle: '整理记录与媒体维护',
    navItems: ['整理记录', '手动纠错', '媒体详情', '演职员编辑'],
    steps: [
      {
        shortLabel: '筛选未识别',
        title: '整理记录一键筛选「未识别」',
        caption: '遇到文件名过短或命名异常未自动匹配的条目，在整理记录顶部筛选「未识别」一眼定位。',
        route: '后台管理 › 整理记录',
        activeNav: '整理记录',
        targetId: 'mm-filter',
        durationMs: 3500,
        toast: '已定位 2 条未识别记录，可直接指定 TMDb ID 纠错',
        blocks: [
          {
            type: 'tabs',
            items: [
              { label: '全部记录', badge: '128', active: true, activeAfter: false },
              { label: '整理成功', badge: '126' },
              { id: 'mm-filter', label: '未识别', badge: '2', active: false, activeAfter: true }
            ]
          },
          {
            type: 'list',
            title: '整理账本',
            items: [
              {
                rank: '未识别',
                rankTone: 'warn',
                title: 'BB.S01E01.2160p.WEB-DL.mkv',
                subtitle: '文件名缩写过短，未自动命中 TMDb 影视身份',
                tags: ['待纠错', '4K'],
                status: '未识别',
                statusAfter: '已筛选定位',
                statusTone: 'warn',
                highlightAfter: true
              }
            ]
          }
        ]
      },
      {
        shortLabel: '指定 TMDb ID',
        title: '手动指定 TMDb ID 触发精准入库',
        caption: '输入准确的 TMDb ID 与季集号提交重组，OSM 自动创建手动重组任务并按分类精准入库。',
        route: '整理记录 › 手动纠错与重组',
        activeNav: '手动纠错',
        targetId: 'mm-submit',
        durationMs: 4000,
        toast: '✓ 已按 TMDb #1396 精准入库至「剧集 / 欧美剧」',
        blocks: [
          {
            type: 'fields',
            items: [
              { label: '待纠正文件', control: 'badge', value: 'BB.S01E01.2160p.WEB-DL.mkv', tone: 'muted' },
              { label: '手动指定 TMDb ID', control: 'input', value: '1396', valueAfter: '1396 · 绝命毒师', tone: 'accent' },
              { label: '季号 / 集号', control: 'badge', value: 'S01 / E01', tone: 'accent' }
            ]
          },
          {
            type: 'toolbar',
            title: '提交「手动重组整理记录」任务',
            subtitle: '完成后自动归类、生成 STRM 并发布至媒体库',
            buttons: [
              { id: 'mm-submit', label: '确认精准入库', labelAfter: '✓ 重组入库完成', variant: 'primary' }
            ]
          }
        ]
      },
      {
        shortLabel: '编辑演职员',
        title: '媒体详情页打开「编辑元数据与演职员」',
        caption: '入库后如想微调中文标题、简介或角色译名，在媒体详情操作菜单直接打开元数据编辑弹窗。',
        route: '网页客户端 › 媒体详情 › 绝命毒师',
        activeNav: '媒体详情',
        targetId: 'mm-edit',
        durationMs: 3600,
        toast: '已打开「编辑元数据与演职员」弹窗',
        blocks: [
          {
            type: 'toolbar',
            title: '绝命毒师 (2008) · 4K',
            subtitle: '剧集 / 欧美剧 · TMDb #1396',
            buttons: [
              { id: 'mm-edit', label: '编辑元数据与演职员', labelAfter: '正在打开编辑器…', variant: 'primary' }
            ]
          },
          {
            type: 'list',
            title: '当前演职员信息',
            items: [
              {
                rank: '主演',
                rankTone: 'accent',
                title: 'Bryan Cranston',
                subtitle: '角色名：Walter White',
                status: '待中文化',
                statusAfter: '准备修改译名',
                statusTone: 'muted',
                statusToneAfter: 'accent',
                highlightAfter: true
              },
              {
                rank: '主演',
                rankTone: 'muted',
                title: 'Aaron Paul',
                subtitle: '角色名：Jesse Pinkman',
                status: '已同步',
                statusTone: 'muted'
              }
            ]
          }
        ]
      },
      {
        shortLabel: '锁定并保存',
        title: '修改角色译名并锁定保存',
        caption: '将英文角色名改为中文译名并开启锁定后保存，后续刮削或刷新媒体库时绝不会被覆盖。',
        route: '媒体详情 › 编辑元数据与演职员',
        activeNav: '演职员编辑',
        targetId: 'mm-save',
        durationMs: 4200,
        toast: '🔒 角色译名已更新为「沃尔特·怀特（老白）」并锁定保存',
        blocks: [
          {
            type: 'fields',
            items: [
              {
                label: '角色译名（Bryan Cranston）',
                control: 'input',
                value: 'Walter White',
                valueAfter: '沃尔特·怀特（老白）',
                tone: 'accent',
                lockedAfter: true
              },
              {
                label: '锁定元数据与演职员字段',
                hint: '防止后续刷新覆盖手动修改',
                control: 'switch',
                value: false,
                valueAfter: true
              }
            ]
          },
          {
            type: 'toolbar',
            title: '保存修改',
            subtitle: '锁定字段将在后续刮削刷新中保持不变',
            buttons: [
              { id: 'mm-save', label: '锁定并保存', labelAfter: '🔒 已锁定保存', variant: 'success' }
            ]
          }
        ]
      }
    ]
  }
}

export const DEMO_IDS = Object.keys(DEMO_SCENARIOS) as DemoId[]
