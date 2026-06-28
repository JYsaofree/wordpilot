# GitHub Pages 部署

WordPilot v37 推荐用 GitHub Actions 构建并发布 `dist`，不要把开发源码目录直接作为正式站点。

## 推荐流程

```bash
npm ci
npm run verify:complete
```

`verify:complete` 会完成：测试、PWA 构建、Service Worker 检查、静态 Admin 构建、内容审计和 release 构建。

## GitHub Pages 能部署

- 用户端 PWA；
- 静态 Admin；
- `gold-lexicon.json`；
- 静态 release 文件。

## GitHub Pages 不能运行

- Sync API；
- Content API；
- Worker。

这些 Node 服务需要单独在本机、NAS、VPS 或其他 Node 环境启动。
