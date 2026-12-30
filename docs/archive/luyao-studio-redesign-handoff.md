# luyao.studio 2.0 改版与修改交接文档

> **项目仓库**：`/Users/fanluyao/portfolio`（[luyao.studio](https://luyao.studio)）
> **技术栈**：Astro 5 + Markdoc + Keystatic CMS（本地模式）+ Vercel Adapter
> **2.0 改版基线**：`main` 上的 `5693cf7`（基线生产构建 `npm run build` 验证通过）
> **文档用途**：汇总本轮从信息架构重构到全站视觉统一的全部改动，便于后续直接交接给其他 AI（如 GPT）继续迭代。

---

## 一、站点信息架构（IA）与内容迁移

将原 9 栏顶导收敛为 **Home + 6 大核心栏目**，移除 `Play`（NES 洛克人小游戏），并完成内容集合与路由迁移：

### 1. 新导航与栏目结构
| 导航 | 路由 | 内容目录 | 定位与标签 |
| --- | --- | --- | --- |
| Home | `/` | — | 全屏墨蓝版画主视觉 + 动态落伞雨景 + `2×3` 内容目录 |
| Work | `/work` | `src/content/work/` | 7 个设计与产品项目（AI / 中后台 / App / 运营活动） |
| Writing | `/writing` | `src/content/writing/` | 13 篇文章，合并原 `essays` + `ai-design`；标签：`AI 研究` / `造物实践` / `随笔` |
| Study | `/study` | `src/content/study/` | 28 篇研习笔记，合并原 `design-study` + 原 `essays` 中的 `spline`、`ui-history`；标签：`设计基础` / `界面组件` / `工具与实践` |
| Visual | `/visual` | `src/data/ai-gallery.ts` | 6 组生成式图像与视觉实验（原 `/ai`） |
| Photography | `/photography` | `src/assets/photography/` | 45 张摄影瀑布流 |
| About | `/about` | `src/pages/about/index.astro` | 个人简介（产品设计工程师）、社交入口与 Waline 留言板 |

> 注：`src/content/notes/` 仅保留私人原稿，不生成公开路由、不进导航与推荐；已移除旧目录 `src/pages/essays/`、`src/pages/ai-design/`、`src/pages/design-study/`、`src/pages/ai/`、`src/pages/play/`、`src/pages/notes/` 及 `public/play/`。

### 2. 旧链接 301 重定向（`astro.config.mjs`）
以下历史地址在 Vercel 构建中均包含带尾斜杠和无尾斜杠两种写法，直接返回 301：
- `/essays` → `/writing`
- `/essays/spline` → `/study/spline`
- `/essays/ui-history` → `/study/ui-history`
- `/essays/[...slug]` → `/writing/[...slug]`
- `/ai-design` → `/writing`
- `/ai-design/[...slug]` → `/writing/[...slug]`
- `/design-study` → `/study`
- `/design-study/[...slug]` → `/study/[...slug]`
- `/ai` → `/visual`

### 3. 配套配置与文档同步
已同步更新：`src/content.config.ts`、`keystatic.config.ts`、`src/data/article-revisions.ts`、`src/pages/api/import-article.ts`、`src/pages/admin/import.astro`、`src/pages/stats.astro`、`AGENTS.md`、`.claude/rules/content.md`、`.agents/skills/sync-wechat-blog/SKILL.md`、`.claude/skills/sync-wechat-blog/SKILL.md`。

本地导入会保留原 Markdown 中 Writing / Study 的 `tags`，以及 Study 的 `order`。

---

## 二、全站视觉语言与 Design Tokens（`src/layouts/Layout.astro`）

整站确立为 **「暖白纸底 + 单色墨蓝 Risograph 版画 + 书册宋体标题 + 细线网格」** 的瑞士/杂志编辑部风格：

### 1. 主色 Token 统一为「墨蓝」（原为砖红 `#8f4a38`）
- **浅色模式（`:root`）**：
  - 纸底：`--color-bg: #f7f6f2`、`--color-surface: #fbfaf7`
  - 主色：`--color-link: #17438a`、`--color-link-hover: #0f3066`
  - 下划线：`--color-link-underline: rgba(23, 67, 138, 0.28)`、`--color-link-underline-hover: rgba(15, 48, 102, 0.56)`
- **深色模式（`:root[data-theme='dark']`）**：
  - 炭底：`--color-bg: #1b1917`、`--color-surface: #242120`
  - 主色：`--color-link: #8eb6e8`、`--color-link-hover: #adcbf0`
  - 下划线：`--color-link-underline: rgba(142, 182, 232, 0.34)`、`--color-link-underline-hover: rgba(173, 203, 240, 0.58)`
- 全站联动生效区域：首页目录悬停顶线 / 序号 / 箭头、文章列表标签选中态与标题悬停、作品页编号与目录竖线、正文链接、Waline 评论区主题色、焦点外框及 `/design` 色板文档（`src/pages/design.astro`）。

### 2. 字体与顶栏规范
- **自托管子集宋体 `HeroSerif`**：位于 `public/fonts/hero-serif.woff2`（`11 KB`，由 `DreamHanSerifCN-W14.ttf` 子集化），覆盖「路遥知玛丽」及首页主语字符，已在 `Layout.astro` 全局 `@font-face` 声明（`?v=2`）。
- **全局衬线 Token**：新增 `--font-serif: 'Songti SC', 'Noto Serif SC', 'STSong', Georgia, serif;`，并在 Google Fonts `@import` 中补充 `Noto Serif SC:wght@400;500;600`。
- **导航栏（`.site-header`）**：
  - 左上角「路遥知玛丽」改用 `HeroSerif` 宋体，`--font-brand: clamp(18px, 1.8vw, 21px)`、`font-weight: 400`、`letter-spacing: 0.08em`，悬停切换 `--color-link`；
  - 右侧英文导航保持干净无衬线体，形成「宋体署名 + 无衬线导航」的经典杂志对比；
  - 底部增加常驻 `1px` 分隔线（`border-bottom: var(--divider-strong)`），滚动吸附后略微加深。
- **SEO 与结构化数据**：`Layout.astro` 的默认描述与 JSON-LD `jobTitle`、首页 `<title>`、`About` 简介已统一为 **「产品设计工程师」**。

---

## 三、各核心页面改版明细

### 1. 首页（`src/pages/index.astro`）
- **全屏版画主视觉（`.rain-hero`）**：
  - 高度 `calc(100svh - 64px)`，紧贴导航栏底线；
  - 使用原生超宽 `2.10:1` 无静态雨线墨蓝版画 `public/images/home-rain-print.webp`（`2688×1280`，对齐 `#f7f6f2` 纸底与 `#17438a` 印色）；
  - 浅色模式 `mix-blend-mode: multiply` 融入纸底，深色模式 `mix-blend-mode: screen` + `invert(0.91) hue-rotate(180deg)`；
  - 桌面端 `object-position: 74% 56%`（超宽屏完整露出圆站牌、少年全身、小鹿四肢与底部整片水面；窄屏优先裁左侧纸边），移动端 `77% 50%`。
- **左上方留白区文字**：
  - 眉标 `— 路遥知玛丽`（`--color-link` 墨蓝）
  - 两行宋体宣言：「我通过设计理解复杂系统， / 也通过影像与文字，记录那些无法被效率化的瞬间。」
  - 下方 `INDEX ↓` 跳转至目录区，更新 URL 锚点并把键盘焦点移到目录。系统允许动效时使用平滑滚动。
- **HTML5 Canvas 动态落伞雨景（`#rain-overlay`）**：
  - 按 `getComputedStyle(img).objectPosition` 与 `2688×1280` 原图比例实时换算屏幕坐标，适配任意屏幕尺寸；
  - 伞顶 5 顶点精确折线（`UMBRELLA_NORM`）：
    `[0.6960, 0.5250] → [0.7305, 0.4700] → [0.7685, 0.4500] → [0.8135, 0.4810] → [0.8415, 0.5385]`；
  - 实现 4 层微物理细节：**伞下真正避雨**（雨丝在伞面截停）→ **落伞轻溅**（沿斜坡法线弹起 2–3 颗细小水珠弧线）→ **顺檐滑落**（水珠沿左右伞坡下滑加速）→ **伞尖悬停垂滴**（在左右伞尖蓄力一瞬后坠入下方积水激起椭圆涟漪）。
- **下方 `2×3` 宽幅目录矩阵（`.index-section` / `.index-grid`）**：
  - 容器上限为 `--width-gallery`（`1280px`）。在 `1280px` 和 `1440px` 视口下为 2 列 × 3 行，单格实测 `616 × 189px`（约 `3.3:1`），`720px` 及以下改为单列；
  - 栏目标题与中文简介同行基线并排，保留 `01–06` 编号与自动统计条数，悬停显示 `2px` 墨蓝顶线与右移箭头。

### 2. Writing & Study 列表页（`src/components/ArticleList.astro`）
- 版心放宽至 `--width-content`（`980px`），参考杂志式横排列表：
  - 每篇文章顶部 `1px` 通栏分隔线（悬停切墨蓝）；
  - 左侧 **`312px` 宽、`16:10` 直角细框大封面**（`border: 1px solid var(--color-border-strong)`、`border-radius: 0`）；
  - 右侧自上而下三层结构：`YYYY-MM-DD · X 分钟`（自动估算中英文阅读时长）→ 大号宋体标题（`--font-serif`，悬停切墨蓝）→ 摘要（`max-width: 56ch`）；
  - 保留顶部墨蓝标签筛选与列表 / 网格视图切换；移动端自动切为上图下文纵向排版。

### 3. Work 作品集页（`src/pages/work/index.astro`）
- 升级为 **「画册年鉴式（双栏精炼抬头 + 全宽大展板）」**：
  - 统一 `980px` 版心与通栏 `1px` 顶线，去掉原有的红/绿/蓝/黑彩色药丸标签；
  - 左栏：`01 / AI` 墨蓝等宽编号 → 大号宋体项目标题 → 极简职责行（`产品 · 交互 · 视觉`）；
  - 右栏：周期与状态（`2025.11–2026.1 · 已上线`）→ 精炼摘要 → `查看详情 →`；
  - 下方为 **`16:9` 直角细框大展板**，铺满内容区。桌面版心 `980px` 含两侧各 `24px` 留白，展板实测宽 `932px`；
  - 顶部筛选条对齐墨蓝选中态；「建议右上角切换暗色模式查看」降级为 `13px` 轻提示并在暗色模式下自动隐藏；宽屏（`≥1440px`）右侧保留带 `01–07` 编号的粘性目录。

### 4. About 关于页（`src/pages/about/index.astro`）
- 版心统一为 `980px`，修复了嵌套重复 `<main>` 标签的问题；
- **左侧吸附栏（`sticky`）**：保留彩色原画并换上直角 `1px` 细框（与首页墨蓝版画呼应），下方收纳「关注我」四个入口（微信公众号二维码悬停卡、小红书、Instagram、邮箱浮层），平衡左右视觉重量；
- **右侧人物小传**：`PROFILE` 墨蓝眉标 + 宋体「路遥知玛丽」标题 + 简介更新为「一名产品设计工程师。喜欢吉他、摄影，最近在研究 AI。」；四个小节以 `1px` 细线和墨蓝等宽编号 `01 / My Journey` ～ `04 / Beyond Work` 分隔，原文内容未删改。

### 5. 其余页面收口
- `src/pages/visual/index.astro`：版心对齐 `--width-content`（`980px`）；
- `src/pages/photography/index.astro`：修复重复嵌套 `<main>` 标签；
- `src/components/RelatedArticles.astro`：文末推荐悬停同步为墨蓝主色；
- 清理迁移残留：删除了 0 字节的 `src/content/study/_incoming-info.json` 与空的 `src/pages/notes/` 目录。

---

## 四、给后续接手（GPT）的工程约束与建议方向

### 必须遵守的仓库规则（详见 `AGENTS.md`）
1. **安全边界**：不要改动 `.env`、`supabase/`；除非明确要求，不改 `keystatic.config.ts`；不擅自改写已有文章正文。
2. **Token 优先**：所有颜色、字体、间距、宽度优先调整 `src/layouts/Layout.astro` 中的 `:root` CSS 变量，不在页面里散落硬编码色值。
3. **开发缓存提示**：Astro 5 开发服务器在大幅重写组件类名结构后偶发 Vite scoped CSS 缓存不刷新，如页面样式未更新，执行 `npm run clean && npm run dev` 清掉 `.astro` 和 `node_modules/.vite` 即可。
4. **发布方式**：本地验证 `npm run build` 无报错后，由作者在 GitHub Desktop 中自行提交推送，不要替用户执行 `git push`。

### 后续可继续迭代的方向（按优先级参考）
1. **统一博客封面视觉**：`Writing` / `Study` 列表已就绪 `16:10` 直角细框大封面版式，后续可分批为重点文章生成统一风格的「暖白纸底 + 墨蓝 Risograph / 版画风」封面图，替换现有 2.35:1 公众号旧封面；
2. **文章详情页（`src/layouts/EssayLayout.astro`）风格呼应**：可检查文章标题、引用块、代码块、目录高亮是否要与新的宋体 + 墨蓝杂志体系进一步统一；
3. **Visual / Photography 页细节对齐**：检查 `AIGallery.astro` 与摄影页的图片边框/圆角是否统一成直角细框，以及深色模式下的细节对比度；
4. **移动端实机微调**：在 390px 宽手机上实测首页落伞雨景位置、`Work` 双栏折叠与 `About` 社交浮层体验。
