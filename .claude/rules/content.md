# 内容规则（src/content/ 目录）

## frontmatter 规范

- **Writing** (`src/content/writing/<slug>/index.md`)：保留 `title`, `date`, `summary`, `cover`, `tags`（常用：`AI 研究` / `造物实践` / `随笔`）
- **Study** (`src/content/study/<slug>/index.md`)：保留 `title`, `date`, `summary`, `cover`, `tags`（常用：`设计基础` / `界面组件` / `工具与实践`）
- **Notes** (`src/content/notes/YYYY-MM-DD.md`)：保留 `title`, `date`
- **Work** (`src/content/work/<slug>/index.md`)：额外需要 `metaLeft`, `metaRight`, `summary`, `cover`

## 操作规则

- 不改已有文章的正文内容，只新增或按要求修改
- 新文章命名：Writing / Study 用有意义的 slug，Notes 用日期格式
- 图片放在对应文章文件夹内，文中用 `![alt](filename.jpg)` 引用
- Markdoc 用 `.md` 扩展名，不是 `.mdoc`
- 新增或重做封面（`Work` 应用开发 / `Writing` / `Study`）时，统一遵循 `docs/cover-spec.md`（暖纸 `#F5F2EB` + 炭黑主墨 `#1D1C1A` + 单一低饱和专色套印规范）
