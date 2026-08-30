# 单 Change 审计治理规则

适用范围：当前工程中使用 OpenSpec 执行的变更。

## 每次工作都要绑定 Change

1. 在修改源码、测试、构建或部署前，先确认唯一的 OpenSpec `change-id`。
2. 所有审计命令、测试名称、构建记录、部署记录和人工验收都使用同一 `change-id`。
3. 如果没有 `change-id`，只允许探索和澄清，不进入实现或发布。
4. `SPEC_APPROVED`、`BUILD_READY`、`COMMIT_LOCKED`、`EVAL_COMPLETED`、`ARTIFACT_LOCKED`、`PROD_DEPLOYED`、`PROD_ACCEPTED` 等受控事件只能由专用审计命令生成，禁止用通用 `record` 伪造。

## 角色与权限边界

- Qoder 可以起草 Proposal、Delta Spec、Design、Tasks，可以实施、执行测试并整理证据。
- Qoder 不得代替产品/业务负责人发出 `SPEC_APPROVED`。
- Qoder 不得代替服务负责人发出 `PROD_ACCEPTED`。
- OpenSpec 的 `verify`、任务完成或 `archive` 不是生产发布与业务验收证据。
- 项目规则是协作提示，不是强制控制；真正门禁必须由审计命令、Git、CI/CD 或发布平台执行。

## 不可变锚点

1. Spec 获批时锁定获批行为规格路径的 SHA-256；批准人必须看到并批准该 digest。
2. 实现候选锁定真实 Git Commit OID；不得用分支名、工作区状态或聊天描述代替。
3. 构建后锁定最终可部署文件或 OCI manifest digest；不得用可变 tag 代替。
4. Runtime Eval 必须先确认线上实例确实运行该 Artifact Digest，再验证行为。
5. 上游锚点变化会使全部旧下游失效；新 Spec 必须重新 Ready/Commit/Eval/Build/Deploy，新 Commit 必须重新 Eval/Build/Deploy。

## 失败与修正

- 首次失败、退回、返工、豁免、回滚和复验都追加记录，不删除、不覆盖。
- Spec 在批准后发生行为变化，立即停止实现/发布，重新审查并锁定新 digest。
- 候选 Eval 失败后，修复必须形成新的 Commit OID，并对新 OID 重新执行 Eval。
- Eval、构建和部署前后，除审计运行数据外的 Git 工作区必须洁净，`HEAD` 必须等于锁定 Commit。
- Artifact 必须由 `lock-artifact ... -- <build-command>` 同次生成；不得把旧文件或可变目录手工标绿。
- staging 只记录为 `ENV_DEPLOYED`，不能进入生产验收。
- Cause、Improvement、Closure 必须用同一 Finding ID 和 `causationId` 串联。
- 不允许手工编辑 `audit/ledger/*.jsonl`。发现错误时用补偿事件说明。

## 数据安全

- 审计记录不得写入口令、令牌、密钥、客户数据、完整聊天提示或未脱敏源码。
- 测试与部署输出在进入 `audit/evidence/` 前要确认已脱敏。
- 审计页面默认仅供工程内部使用；未经审批不得公开部署。
