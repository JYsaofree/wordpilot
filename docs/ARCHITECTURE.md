# WordPilot v37 Architecture

WordPilot v37 面向个人长期自用，不追求多人 SaaS，也不靠生成文件凑代码量。核心目标是：本地优先、离线可用、数据不丢、备份容易、GitHub Pages 部署简单。

## 运行边界

- GitHub Pages：部署用户端 PWA 与静态 Admin。
- 本机 / NAS / VPS：按需运行 Sync API、Content API、Worker。
- 浏览器本地：IndexedDB 保存个人词库、进度、设置和训练数据。

## 核心模块

- `src/app`：启动与运行时编排。
- `src/ui`：事件绑定和页面渲染。
- `src/storage`：IndexedDB、仓储、迁移、备份。
- `src/personal`：个人数据体检、安全修复、急救包。
- `src/srs`：复习队列和 SM-2 评分。
- `src/training`：专项训练。
- `src/analytics`：学习报告。
- `apps/admin-studio`：静态管理页和本地编辑能力。
- `services/sync-api`：个人私有同步服务。
- `services/content-api`：本地内容 release 服务。
- `services/worker`：任务队列。

## 数据兼容

浏览器 IndexedDB 名称仍保留 `wordpilot-db-v25`，这是有意保留的稳定存储命名空间，用于避免升级后丢失旧版本本地数据。应用版本和 schema 版本以 v37 为准。
