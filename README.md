# WordPilot v37 · Personal Perfect Platform

WordPilot v37 面向个人长期自用：本地优先、离线复习、SRS、专项训练、学习报告、静态 Admin、私有 Sync/Content 服务、Worker、词库工具链，以及个人数据体检和急救备份。

## 适合的使用方式

- 个人电脑或手机浏览器使用。
- GitHub Pages 部署 PWA 和静态 Admin。
- 需要同步时，单独启动本地 / 私有 Node 服务。
- 不依赖账号系统，也不面向多人 SaaS。

## v37 修正重点

1. 基于上一版重新冷启动验收。
2. 修正旧仓储备份中的过期版本标记。
3. 备份 payload 统一使用 `APP_VERSION` 和 `SCHEMA_VERSION`。
4. 清理旧版文档残留，避免部署时误判。
5. 新增个人完善度测试，防止版本、文档和备份 schema 回退。
6. 继续保留 IndexedDB 稳定命名空间，避免升级后隐藏旧数据。

## 常用命令

```bash
npm ci
npm run verify:complete
npm run dev
npm run build
npm run build:admin
```

## 部署边界

GitHub Pages 可以部署：

- 用户端 PWA；
- 静态 Admin Studio；
- gold lexicon 和静态 release 文件。

GitHub Pages 不能运行：

- Sync API；
- Content API；
- Worker。

这些 Node 服务需要在本机、NAS、VPS 或其他 Node 环境中单独启动。

## 个人数据建议

- 每周导出一次备份或急救包。
- 大量导入后运行“个人数据体检”。
- 发现重复词或队列异常时，先导出急救包，再点“安全修复”。
- OCR 识别失败时，直接手动输入或联网后再试。
