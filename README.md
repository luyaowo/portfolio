# 路遥知玛丽 · luyao.studio

个人网站，使用 Astro 7、Markdoc 与 Keystatic，部署于 Vercel。

## 文档导航

| 想做什么 | 从这里开始 |
| --- | --- |
| 写文章、整理作品、制作封面 | [内容规则](AGENTS.md#content-rules) · [封面规范](docs/cover-spec.md) |
| 调整页面和组件 | [设计规范](DESIGN.md) · [设计变量](src/styles/tokens.css) |
| 配置私有统计、查看评论组件 | [统计说明](docs/private-stats.md) · [Waline 评论组件](src/components/about/WalineComments.astro) |
| 用 AI 维护网站 | [项目协作规则](AGENTS.md) · [Claude Code 补充说明](CLAUDE.md) |
| 回顾改版过程 | [更新记录](CHANGELOG.md) · [历史交接与内容快照](docs/archive/README.md) |

## 本地开发

项目使用 Node.js 26.x，与 Vercel 的项目设置保持一致。可用 `node -v` 核对版本。

```sh
npm ci
npm run dev
```

启动后可打开[本地首页](http://localhost:4321/)、[Keystatic 编辑器](http://localhost:4321/keystatic/)或[文章导入页](http://localhost:4321/admin/import)。编辑器直接读写本地文件。

## 内容

- `src/content/writing`：AI 研究、造物实践与随笔。
- `src/content/study`：设计基础、界面组件与工具实践。
- `src/content/work`：设计项目。
- `src/content/notes`：私人原稿，不提供公开路由。

文章使用现有 Markdoc 格式，图片与文章放在同一目录。详细规范见 [AGENTS.md](AGENTS.md)。

内容集合在 `src/content.config.ts` 中使用 `glob()` 加载。公开文章按 `栏目/目录名/index.md` 组织，已有的 `slug` 字段优先决定网址。页面使用 `entry.id` 生成链接，通过 `render(entry)` 读取正文与标题。Markdown 使用 unified 处理器，以保留正文图片的响应式尺寸。

## 代码结构

| 要调整的内容 | 代码位置 |
| --- | --- |
| 网址、页面入口和数据查询 | `src/pages/` |
| 全站骨架与文章布局 | `src/layouts/Layout.astro` 和 `src/layouts/EssayLayout.astro` |
| 页面元信息、图片预览、列表视图切换 | `src/components/common/` |
| 导航、主题、页脚 | `src/components/navigation/`，其中 `ThemeInit.astro` 在首屏绘制前设置主题 |
| 首页、文章、作品、吉他谱夹 | `src/components/` 下的 `home/`、`article/`、`work/`、`guitar/` |
| 摄影、视觉、设计研习、关于页 | `src/components/` 下的 `photography/`、`visual/`、`study/`、`about/` |
| 设计变量与全站基础样式 | `src/styles/tokens.css` 和 `src/styles/global.css` |
| 正文排版、文章布局和作品案例样式 | `src/styles/typography.css`、`article.css`、`work.css` |
| 目录交互、筛选、雨景动画 | `src/lib/reading-navigation.ts`、`list-filter.ts`、`rain-animation.js` |
| 应用资料、专题关联、视觉系列 | `src/data/` |

组件自身的样式放在对应的 Astro 文件中。目录和图片预览脚本通过 `data-toc-*`、`data-preview-gallery` 等属性定位元素。调整 HTML 时请保留对应的交互属性。

## 验证

```sh
npm run build
npm run typecheck
npm test
npm run test:redirects
npm run test:ui
npm run test:blog-editor
```

界面测试需要 Python 3 和浏览器。macOS 默认使用本机 Chrome，其他环境可先运行 `npx playwright install chromium`。每次修改后先构建，测试会临时在本机 4793 端口预览构建产物。

涉及排版时，另检查首页、文章列表、随笔与技术长文在 390px、1280px、1440px 下的效果，包括目录跳转、表格横滑、图片和页面溢出。生产构建输出位于 `dist/`，部署产物位于 `.vercel/output/`。

统计逻辑由 `npm test` 检查。编辑器启动脚本的检查依赖 zsh，在 macOS 上运行 `npm run test:blog-editor`。

不要修改 `.env` 或 `supabase/`。仅在明确要求时调整 `keystatic.config.ts`。
