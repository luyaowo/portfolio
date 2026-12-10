# Ontology Studio · V1.0 设计档案

2026-12-09 · M0 · 待评审。此包独立于课程 V0.8，只有产品方案与可交互设计原型，不是正式软件项目。

## 阅读与维护

解压整个 ZIP，保持目录结构。优先打开 `index.html`；也可在此目录运行 `python -m http.server 8000 --bind 127.0.0.1`，浏览器访问 `http://127.0.0.1:8000/`。无需联网、安装前端依赖或配置模型。浏览器管理策略限制了本轮 file:// 导航，实际测试使用本地资源内嵌方式；尚未验证双击打开。页面依赖同目录的 CSS 和 JS，不使用 CDN 或动态 fetch。

- `docs/01-产品与技术实施方案.md`：八部分、22 节的 Markdown 主源。
- `assets/diagrams/`：19 张独立 SVG（方案图及从卡片转换的图示）；在 HTML 中内联以适配主题。
- `assets/design/`：语义颜色 Tokens 与三个交互的教学数据及默认参数。
- `interactive/`：异常中心、规则配置、验收清单的独立 HTML 及共享脚本。
- `docs/课程视觉与交互组件设计及归档规范-V1.1.md`：既有设计规范原文件及配套图。
- `docs/归档验证记录.md`：实际测试及限制。
- `docs/00-项目总览与决策记录.md`：维护状态、待确认决策。
- `CHANGELOG.md`：版本记录。

原型内所有操作仅改变浏览器内存状态，刷新后重置。没有真实后端、模型、工单或审批。验收清单为待执行项目目标，不是产品验收结果。

## 后续设计文档（未建立正文）

02 本体模型与数据库详细设计；03 工程开发计划与验收规范；04 产品 UI 与交互设计规范。待联合评审后逐项定稿，再进入 M1–M8。

## 归档边界

原方案按对话手工整理，保留核心内容、结构、表格及代码；并非聊天逐字导出。图示按原坐标重建，部分原卡片转换为表格或 SVG，深色文字前景适当提高明度；未进行像素级比对。原对话网页引用无法直接导出，以下提供相关官方资料入口供后续核查（本轮未重新联网核验）：

- SQLite WAL: https://sqlite.org/wal.html
- FastAPI 后台任务: https://fastapi.tiangolo.com/tutorial/background-tasks/
- LangGraph 中断: https://docs.langchain.com/oss/python/langgraph/interrupts
- LangGraph 持久化: https://docs.langchain.com/oss/python/langgraph/persistence


## 2026-12-10 · 02 技术评审修订增量
新版 `index.html` 是项目总览，01 原页面移至 `01-product.html`（新增导航）；原 01 正文、图示与交互脚本保留。02/02A 分别为 `02-data.html` / `02A-review.html`，Markdown 位于 docs。25 张新增独立 SVG、11 个新增交互页面（7 个原实验、2 个新增实验、2 套清单）。五库 DDL 与索引位于 database，JSON 设计定义位于 schemas，固定数据与场景契约位于 fixtures。运行 `python tests/validate_design.py` 做设计级验证。03/04 未启动。以 `docs/02-归档验证记录.md` 为本轮测试和局限说明。
原 01 的历史 README 说明保留在上方；关于待建立 02 的旧描述已被此增量说明取代。
