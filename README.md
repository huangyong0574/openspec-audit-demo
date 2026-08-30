# OpenSpec 单 Change 审计实践包

这个实践包把一次真实的软件变更组织成一个可复算的数字案卷：

> Spec Digest 锁定承诺，Commit OID 锁定源码，Artifact Digest 锁定制品，Evals 验证承诺、候选与运行结果是否一致。

## 先看结果

- `audit-console/index.html`：只读审计页面；当前内置的是明确标识的合成演示数据。
- `实践手册.md`：把本包接入一个已有工程，并使用 Qoder + OpenSpec 跑完一次真实闭环。
- `audit/scripts/audit.mjs`：零第三方依赖的事件记录、证据包装、哈希链校验和页面构建工具。
- `templates/qoder/audit-governance.md`：建议复制到工程 `.qoder/rules/` 的治理规则模板。

## 本地查看

在本目录执行：

```bash
npm run audit:verify
npm run audit:build
npm run audit:serve
```

然后打开 `http://127.0.0.1:4173/`。

若只想预览演示页，也可以直接打开 `audit-console/index.html`。演示账本中的 digest、人员、时间、部署和验收均为合成数据，不能作为企业交付证据。

## 事实边界

这不是 CI/CD、制品库或发布平台的替代品。它是一层薄的 Audit Harness：把各系统已经产生的事实，以同一 `changeId`、不可变锚点和追加式事件串起来。页面“全绿”只表示本案定义的证据门禁满足，不等于组织效率已经提升，也不等于不存在页面未接入的数据源。
