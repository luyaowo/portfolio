@AGENTS.md

## Claude Code 专用

- Keystatic 运行在本地模式（`storage.kind: 'local'`），内容直接读写文件系统，无需外部数据库。
- 站点通过 Vercel 自动部署，push 到 main 分支即触发。
- 排版和组件问题先查 [设计规范](DESIGN.md)，变量定义见 [tokens.css](src/styles/tokens.css)。
- 评论区在 `/about` 底部，使用 [Waline 组件](src/components/about/WalineComments.astro)。服务端 `https://comment.luyao.studio` 独立部署在 Vercel + Neon。访客必须第三方登录才能评论。
- `.env` 里的 `SUPABASE_*` 是旧留言板遗留，已无代码引用。
- [页脚](src/components/navigation/SiteFooter.astro) 包含 GitHub、微信公众号二维码、小红书和 Instagram。
- 个人偏好：不要用 emoji 装饰内容，不要写宣传文案风格。
