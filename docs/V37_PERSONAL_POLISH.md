# WordPilot v37 Personal Polish Notes

v37 是基于上一版的自检修正版，目标是把个人自用版做得更干净。

## 本版修正

- 统一用户可见版本到 v37。
- 修正旧仓储备份里的过期版本标记。
- 备份 payload 使用统一 `APP_VERSION` 与 `SCHEMA_VERSION`。
- 清理旧版文档残留，保留当前部署和架构说明。
- 新增个人完善度测试，防止旧版本号和备份 schema 回退。

## 仍然刻意保留

`IndexedDBAdapter` 默认数据库名保留 `wordpilot-db-v25`。这是兼容策略，不是版本错误。更改数据库名会让老用户浏览器中的本地数据看起来“丢失”。
