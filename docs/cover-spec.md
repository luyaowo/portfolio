# luyao.studio 封面视觉与生成规范

本文档定义 `luyao.studio` 全站封面（`Work` 应用开发、`Writing` 博客文章、`Study` 设计研习及后续新内容）的统一视觉体系与生成标准。目标是在不丢失信息量的前提下，消除跨文章、跨项目的杂色割裂，与首页 [home-rain-print-compact.jpg](../public/images/home-rain-print-compact.jpg) 的暖纸版画气质保持一体。

---

## 1. 核心美学原则

- **风格定位**：瑞士平面标本 × 日本独立出版物 × 双色活版/孔版印刷（Two-Color Letterpress / Risograph）。
- **核心骨架**：暖纸底 + **85% 炭黑主墨** + **15% 单一低饱和专色**。
- **拒绝要素**：
  - 不使用全画面高饱和电光蓝（避免雷同市面常见纯蓝 Riso 模板）；
  - 不使用多色渐变、霓虹发光、3D 透视样机、桌面实拍投影；
  - 不在封面内重复堆砌大段中文标题与简介（标题与摘要已由页面排版承担）；
  - **单张封面内严禁同时出现两种及以上专色**。

---

## 2. 色彩系统（严格双色套印）

### 固定底色与主墨（全站 100% 锁定）

| 角色 | 色值 | 占比 | 用途 |
|---|---|---|---|
| **暖纸底（Paper）** | `#F5F2EB` | 底面 | 模拟无涂布棉纸/档案纸，带极轻微纸纤维与印刷噪点，与站内 `--color-bg: #f7f6f2` 自然衔接 |
| **炭黑主墨（Charcoal Ink）** | `#1D1C1A` | ~85% | 主标题大字、副标、细边框、界面线框主体、深色反白模块 |

### 可选专色（Spot Ink，每张图仅选 1 枚，占比 ≤ 15%）

专色仅落在**核心视觉锚点**上：左上角小标志、主按钮填充、激活开关/勾选框、进度条/指示线、核心节点或批注序号。

| 专色名称 | 色值 | 推荐适用场景 |
|---|---|---|
| **深靛蓝（Scholarly Indigo）** | `#17438A` | **默认主力色**。AI 研究、工程架构、设计系统、组件库、技术教程（与站内 `--color-link` 和首页雨景版画同源） |
| **陶土朱砂（Terracotta Red）** | `#B84A32` | 造物实践、效率工具、产品工作台、交互评审、带有手作/印章温度的主题 |
| **松烟墨绿（Pine Ink Green）** | `#285446` | 个人随笔、音乐/吉他、阅读笔记、生活观察、摄影与影像类 |

---

## 3. 构图与排版规范

### 画幅比例

- **`Work · 应用开发`**：`16:9`（对应 `work/index.astro` 中 `.item-cover` 的 `aspect-ratio: 16 / 9`）
- **`Writing` / `Study`**：`16:9`（对应 `ArticleList.astro` 中 `.cover` 的 `aspect-ratio: 16 / 9`，与 `Work` 全站统一比例，无裁切边缘损失）
- **出血规则**：画面为平整 2D 印刷扫描质感，铺满整幅画布，**不要**额外绘制外框、白边或纸张阴影（卡片 1px 细框由页面 CSS 统一控制）。

### 标准版式：左文标 + 右/右下出血标本（Specimen Layout）

适用于应用开发项目、工具评测、技术与组件文章：

1. **左上区域（约占左 36% 宽）**：
   - **主标题**：极简英文或短词大写（如 `EXORA UI`、`ONTOLOGY STUDIO`、`QIEJI`、`AGENT LOOP`），使用高辨识度窄黑体 / 活版无衬线粗体（Charcoal `#1D1C1A`）；
   - **等宽副标**：标题正下方一行小号全大写等宽英文（如 `MOBILE DESIGN SYSTEM · 35 COMPONENTS`）；
   - **细分隔短线**：副标下方留一条约 40–60px 宽的 `1.5px` 炭黑短横线；
   - **专色小标志**：短横线下方留白处，放置一枚极简线条几何标志（使用该图选定的单一专色），下半部分保持充足呼吸留白。
2. **右 / 右下出血区域（约占右 62% 宽、下 74% 高）**：
   - 一个带圆角左上角（约 12px）的炭黑细线画框，向右侧与底部自然裁切出血；
   - 内部放置**抽离了真实杂色的单色线框标本**：UI 明暗对比控件、节点拓扑图、课程目录阶梯、待办任务纸、六线谱指法图、或原型与 PRD 分栏联动结构；
   - 仅在交互激活态、关键路径或标注点上点缀 15% 专色。

### 按系列 / 栏目映射版式（同系列统一，跨栏目区分）

- **全站统一材质与油墨**：暖纸 `#F5F2EB` + 炭黑 `#1D1C1A` + 15% 单一专色 + 印刷颗粒感。
- **同系列严格共用同一版式**（强化专栏识别度），**不同栏目采用不同版式**（避免 `Writing` 竖排列表单调雷同）。新增内容时按以下映射表直接选型：

| 系列 / 栏目 | 专色 | 统一版式 | 构图特征 | 典型示例 |
|---|---|---|---|---|
| **`Work · 应用开发`** | 按项目气质三选一 | **左文标 + 右出血标本框** | 左上大字/副标/专色小标，右下裁切出血的界面或结构标本 | `Exora UI`、`Ontology Studio`、`且记`、`吉他谱夹`、`PM 工作台` |
| **「你不知道的大模型」系列** | 深靛蓝 `#17438A` | **无大字纯原理示意图** | 全幅暖纸居中展开横向科学原理/机制图（无软件框，带半调网点与手绘靛蓝圈注），仅左下角留极小等宽编号 `FIG. 01`–`04` | `token`（`FIG. 01`）、`agent`（`FIG. 02`）、`prompt-engineering`（`FIG. 03`）、`claude-code`（`FIG. 04`） |
| **「个人 & 企业 AI 工作流 / 架构」系列** | 深靛蓝 `#17438A` | **左文标 + 右出血架构标本框** | 左上双行粗体英文大字、等宽副标、短横线与深靛蓝几何标志；右下裁切出血的四层架构栈框（带版本胶囊标签与单层深靛蓝高亮） | `personal-ai-workflow`、`enterprise-ai-architecture` |
| **AI 研究（独立专题）** | 深靛蓝 `#17438A` | **左大字 + 右信息图 / 网格标本** | 粗体英文关键词搭配同心圆、半调网点条或风格卡片矩阵 | `ai-tools-2026`、`midjourney-keywords` |
| **造物实践** | 陶土红 `#B84A32` | **日本民艺 / 活版印章海报风** | 大片暖纸留白 + 中央一枚极简陶土红木刻/活版几何器物印章 + 极细炭黑对位标尺线，左下角留极小编号 `CRAFT · 01`–`03`（无大字、无 UI 框） | `formatted`（且记）、`ai-tools-2026`、`web-2026.02.05` |
| **个人随笔** | 松烟绿 `#285446` | **全幅双色版画插画 / 器物静物** | 炭黑版画线条 + 15% 松烟绿套印的具象场景或器物静物，完全脱离 UI 框 | `uncle-yule-2026-04-24`、`summary-2026-01-15`、`macbook-review` |
| **摄影记录** | 松烟绿 `#285446` | **实拍原图双色调暗房印样** | 基于本人实拍原图转为暖纸底 + 炭黑/松烟绿颗粒双色调印样，保留摄影真实感 | `photography-2026-01-14`、`xiongan-2026-01-12` |

---

## 4. 图片生成标准 Prompt 模板

生成新封面时，复制以下模板并替换 `[方括号]` 中的内容：

```text
Generate a single [16:9 / 16:10] horizontal flat editorial cover graphic for "[PROJECT_OR_ARTICLE_NAME]".

Visual Direction & Strict Palette (Two-Color Letterpress / Risograph on Warm Paper):
- Flat 2D print artwork filling the entire frame edge-to-edge (no physical mockup, no desk, no drop shadow, no outer margin frame).
- Background: warm uncoated off-white archival paper (#F5F2EB) with delicate natural paper grain and subtle tactile print texture.
- Primary Ink (~85% of ink): rich charcoal-black letterpress ink (#1D1C1A) with clean, crisp edges and subtle organic print tooth on solid fills.
- Single Accent Spot Ink (~15% of ink ONLY): [CHOOSE ONE: deep scholarly indigo blue (#17438A) / muted terracotta vermilion red (#B84A32) / deep pine ink green (#285446)]. Use this spot color ONLY for focal accents. Strictly NO other colors, NO gradients, NO neon glow.

Exact Layout & Composition:
- Top-left quadrant (left ~36% width):
  - Bold, heavy condensed grotesque / Swiss print display headline reading `[DISPLAY_TITLE]` in rich charcoal-black (#1D1C1A).
  - Directly below on the left: crisp small uppercase monospace subtitle `[UPPERCASE_SUBTITLE]` in charcoal ink, followed by a short thin horizontal rule underneath.
  - Below the rule on the calm open paper area: a small, refined minimal line-art geometric emblem of [EMBLEM_DESCRIPTION], printed cleanly in [SPOT_COLOR], with generous whitespace below.
- Right and lower-right area (right ~62% width, lower ~74% height, bleeding cleanly off the right and bottom edges):
  - A crisp architectural editorial specimen panel inside a thin charcoal-black outlined frame (rounded top-left corner), showing [SPECIMEN_CONTENT_DESCRIPTION].
  - Keep all wireframe lines and typography crisp in charcoal-black (#1D1C1A) on warm paper (#F5F2EB) (optionally with one solid charcoal-black inverted dark panel), using [SPOT_COLOR] sparingly ONLY on active states, key nodes, badges, or callout markers.

Quality & Accuracy Rules:
- Every single English word and label must be crisp, properly aligned, and spelled with 100% accuracy. No garbled characters, no extra text, no decorative clutter.
- Maintain a calm, restrained, Swiss-Japanese independent design monograph aesthetic.
```

---

## 5. 文件存放与图片管线

- **`Work · 应用开发`**：
  - 存放目录：`src/assets/apps/covers/<slug>.webp`
  - 尺寸与压缩：宽 `1600px`（16:9，即 `1600×900`），WebP `quality=88`
  - 展示方式：在 `src/pages/work/index.astro` 中通过 Astro `<Image />` 引入，`object-fit: cover` 满框填充（不留灰底边距）
- **`Writing` / `Study`**：
  - 存放目录：对应文章目录 `src/content/<collection>/<slug>/cover.webp`
  - frontmatter：`cover: cover.webp`
  - 尺寸与压缩：宽 `1600px`，WebP `quality=88`

---

## 6. 交付自检清单

生成每张新封面后，入库前必须逐项检查：
1. **拼写零错误**：放大检查标题、副标与标本面板里的每一个英文单词/数字。
2. **色相零越界**：除暖纸 `#F5F2EB` 与炭黑 `#1D1C1A` 外，全图是否严格只有 1 枚低饱和专色，且面积克制。
3. **小图可读性**：缩到约 `300px` 宽（列表/网格实际尺寸）时，主标题、标志与主体标本依然清晰，不发糊、不拥挤。
4. **深浅模式兼容**：页面切换深色模式时，暖纸画框通过细边框与深底自然区隔，边缘无白边溢色。
