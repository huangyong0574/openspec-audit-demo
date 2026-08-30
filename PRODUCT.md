# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- 已确认：一名希望完整实践 OpenSpec 最小治理闭环的实验负责人。
- 工作假设：研发负责人、变更审批人和审计复核者会共同查看同一页面；接入真实企业时需要确认具体角色与职责分离要求。

## Product Purpose

把一个 OpenSpec Change 从提出、规格承诺、源码实现、测试验证、制品生成、部署到运行验收的全部证据串成一条可复算、可下钻的审计链。成功意味着任一运行结果都能反向追溯至获批 Spec revision，任一阶段或跨阶段时间都能从原始事件重新计算。

## Positioning

它不是 OpenSpec 的另一张状态表，也不把 Agent 的“完成”声明当成证据；它用 Spec Digest、Commit OID、Artifact Digest 和 Deployment/Eval evidence 锁定承诺到运行结果之间的真实关系。

## Operating Context

- 一个已有工程，使用 Git、Qoder 和 OpenSpec。
- Qoder 驱动 OpenSpec proposal/apply/update/verify 等工作流。
- OpenSpec 保存 Change、Proposal、Delta Spec、Design 与 Tasks。
- 审计账本追加记录人、Agent、Git、测试、构建、部署和验收事件。
- Audit Console 从账本生成，不允许在页面中直接改写历史事实。

## Capabilities and Constraints

- 核心工件链：Change → Spec → Code → Test → Artifact → Deployment。
- 认知主线：观 → 审 → 验 → 因 → 改。
- 治理外壳：Govern → Map → Measure → Manage。
- 第一版只支持一个工程和一个最小闭环，但数据模型保留多 Change 和多事件能力。
- 工作假设：为便于复制进任意工程，实践包仅依赖 Node.js 内置模块；真实 CI/CD、制品库和发布平台的 Webhook 接入留作工程适配点。

## Evidence on Hand

- 已确认存在一个工程、Qoder 与 OpenSpec。
- 尚未提供工程路径、技术栈、远程 Git 平台、CI/CD、制品库、部署平台和监控平台，因此交付包使用可替换的本地证据适配方式，不虚构企业集成已经完成。

## Product Principles

1. 承诺、源码、制品和运行结果分别锁定，不用一个“完成”状态代替多层事实。
2. 原始事件只追加；修正通过补偿事件表达。
3. 首次失败、返工、豁免和回滚不得被最终成功覆盖。
4. 页面展示证据与计算结果，不提供改写审计事实的入口。
5. 单个闭环验证可追溯性，不宣称已经证明组织效率提升。

## Accessibility & Inclusion

页面必须支持键盘操作、清晰焦点、非纯颜色状态表达、移动端查看和 reduced-motion 偏好。
