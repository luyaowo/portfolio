# luyao.studio Agent Guide

## Project

个人网站 [luyao.studio](https://luyao.studio)，基于 Astro 7 + Keystatic CMS，部署在 Vercel。

## Personal AI Workspace V1.0

- 2026-12-14 已确认接入。仅本机当前个人项目 `~/portfolio`（文档与 Git 工程同根）获准持续只读 `~/Personal-AI-Workspace/global/rules/BASE.md`，至撤销或范围变化。其他副本、账户和项目不继承授权。个人档案、知识库、外部 Skill、写入和外发另按任务授权。
- 实质工作、接续、修改或保存断点前主动核对 BASE，仅采用 active 规则。同一会话已核对且无变化可复用，简单问答和无关只读查询可跳过。撤权后不读，无法访问时不绕过，缺关键约束时暂停相关操作并请求必要摘录。
- 项目事实和运行方式见 [README.md](README.md)，设计以 [DESIGN.md](DESIGN.md) 为准，专项规范见 [docs/](docs/)，版本记录见 [CHANGELOG.md](CHANGELOG.md)。[历史归档](docs/archive/README.md) 仅供回顾，不自动续做旧待办。编辑内容以 `src/content/` 下的原稿为准。
- 多阶段或需交接的工作按需建任务。接续时先确认上一位执行者已停止，核对本机 `.paw/TASKS.md`（任务状态）、`.paw/HANDOFF.md`（最新断点）、分支、HEAD、工作树及实际成果，简述目标、边界和下一步。记录缺失时不猜测进度，关键冲突先确认。
- 只读任务不写记录。获准保存时，在重要阶段或切换前先保存成果和验证证据，再更新 TASKS，最后刷新 HANDOFF，注明未验证项。写入前确认本仓库 `.git/info/exclude` 已排除 `/.paw/`，禁止提交或上传本地记录。未经授权不提交、推送、回滚或发布。

## Repository Map

```
src/
├── pages/           # 路由页面（Astro 文件即路由）
│   ├── index.astro  # 首页
│   ├── work/        # /work 设计项目
│   ├── writing/     # /writing 列表 + [...slug] 文章详情（AI 研究、造物实践、随笔）
│   ├── study/       # /study 设计研习（设计基础、界面组件、工具与实践）
│   ├── visual/      # /visual 生成式图像与视觉实验
│   ├── photography/ # /photography 摄影
│   ├── about/       # /about 关于页（含评论区）
│   ├── stats.astro  # /stats 私有统计页
│   └── api/         # API 端点（stats、import-article）
├── layouts/
│   ├── Layout.astro      # 全局布局，组合页面元信息、导航和页脚
│   └── EssayLayout.astro # 文章页布局、标题与目录数据
├── components/      # common/ 通用组件，navigation/ 导航与主题，其余按栏目或作品归类
├── styles/          # tokens.css、global.css、typography.css、article.css、work.css
├── data/            # 应用、主题关联与视觉系列等结构化数据
├── content/         # Markdoc 内容（Keystatic 管理）
│   ├── writing/     # 长文与随笔（AI 研究 / 造物实践 / 随笔），每篇一个文件夹
│   ├── study/       # 设计原理、界面组件与工具研习
│   ├── notes/       # 私人原稿，单文件，不生成公开路由
│   └── work/        # 设计项目
├── assets/          # 图片资源（photography/, ai/）
└── lib/             # 目录、筛选、雨景、图片处理及 server/ 下的服务端逻辑
public/              # 静态文件（头像、OG 图、微信二维码）
```

## Commands

```bash
npm run dev      # 启动开发服务器 → http://localhost:4321
npm run build    # 生产构建 → dist/
npm run test:ui  # 构建后在本地预览静态产物并运行界面测试
```

使用 Node.js 26.x。完整的安装与验证命令见 [README](README.md#验证)。

## Content Rules

### Markdoc 文章格式

所有文章用 Markdoc（`.md` 扩展名），通过 Keystatic 本地模式管理。

**Writing（文章与随笔）**：`src/content/writing/<slug>/index.md`
```yaml
---
title: 文章标题
date: 2026-01-01
summary: 摘要（可选）
cover: 01.jpg  # 封面图，放在同目录下
tags: [AI 研究]  # 常用标签：AI 研究 / 造物实践 / 随笔
---
正文内容...
```

**Notes（短笔记）**：`src/content/notes/YYYY-MM-DD.md`
```yaml
---
title: 笔记标题
date: 2026-01-01
---
正文内容...
```

**Study（设计研习）**：`src/content/study/<slug>/index.md`，格式同 Writing；常用标签 `设计基础` / `界面组件` / `工具与实践`，可选 `order` 控制排序。

**Work**：`src/content/work/<slug>/index.md`，额外需要 `metaLeft`、`metaRight`、`summary`、`cover`。

### 规则

- 保留已有 frontmatter 字段，不要删
- 新文章按现有命名规范：Writing / Study 用有意义的 slug，Notes 用日期
- 图片放在对应文章文件夹内，文中用 `![alt](filename.jpg)` 引用
- 封面视觉与生成规范统一见 `docs/cover-spec.md`（暖纸 `#F5F2EB` + 炭黑主墨 `#1D1C1A` + 单一低饱和专色：深靛蓝 `#17438A` / 陶土红 `#B84A32` / 松烟绿 `#285446`）

## Design Tokens

全站视觉 token 定义在 `src/styles/tokens.css` 的 `:root` 中。

- **字重**：`--weight-normal`(400) `--weight-medium`(500) `--weight-semibold`(600) `--weight-bold`(700)
- **颜色**：`--color-bg` `--color-text` `--color-text-secondary` 等
- **间距**：`--space-16` `--space-24` `--space-48` 等
- **宽度**：`--width-article`(860px) `--width-article-text`(712px) `--width-content`(980px)

调样式优先改 token，不要在各页面硬编码数值。

## Verification

- 内容修改：`npm run build` 确认无报错
- 排版修改：`npm run dev` 在浏览器检查 `/writing/<slug>` 和 `/writing/agent` 页面（390px、1280px、1440px）
- 布局修改：检查首页 + 至少一篇长文 + 移动端（720px 以下）
- 仅文档/README 修改：检查链接

## Shared Components

- `src/components/article/ArticleList.astro` 提供 Writing 列表，和 Study 共用 `src/lib/list-filter.ts` 中的标签筛选。
- `src/layouts/EssayLayout.astro` 负责文章布局和元信息，目录界面在 `src/components/article/ArticleToc.astro`，交互在 `src/lib/reading-navigation.ts`。
- `src/components/article/RelatedArticles.astro` 提供文末阅读入口，仅查询公开栏目。
- `src/components/common/ImagePreview.astro` 供文章、作品和摄影页共用。
- 普通编号列表使用轻量排版；手机表格在自身范围内横向滚动。
- Notes 仅保留私人原稿，不恢复公开路由、导航或推荐入口。

## Safety

- 不要改 `.env` 文件
- 不要动 `supabase/` 目录
- 不要修改 `keystatic.config.ts` 除非明确要求
- 不改已有文章的内容，只新增或按要求修改
