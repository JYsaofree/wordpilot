# WordPilot v37 PWA 发布检查清单

发布前必须通过：

```bash
npm ci
npm run verify:complete
npm audit --audit-level=high
```

重点确认：

- `dist/sw.js` 语法正确；
- Service Worker 不缓存 `src/` 开发路径；
- `manifest.json` 和图标路径正确；
- `dist/admin/index.html` 已生成；
- 备份导出版本为当前 `APP_VERSION` 和 `SCHEMA_VERSION`；
- README 与 docs 没有过期版本说明。
