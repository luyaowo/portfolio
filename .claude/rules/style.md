# 样式规则（*.astro, *.css 文件）

## 设计 Token

全站设计变量集中在 [tokens.css](../../src/styles/tokens.css)。修改颜色时同时检查浅色和深色主题。

- 字重用 `--weight-normal`、`--weight-medium`、`--weight-semibold`、`--weight-bold`。
- 正文和辅助文字用 `--color-text`、`--color-text-secondary`。
- 间距用 `--space-16`、`--space-24`、`--space-40` 等已有变量。
- 文章外框用 `--width-article`，正文用 `--width-article-text`，常规页面用 `--width-content`。

## 规则

- 调样式优先改 token，不要在各页面硬编码数值
- 新组件用已有的 token 变量，保持一致性
- 设计决策有疑问时查 `DESIGN.md`
- 不要引入新的颜色值或间距值，除非 DESIGN.md 里有依据
