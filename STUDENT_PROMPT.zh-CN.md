# 已有科研项目的 RSKMS 首次构建 / 增量迁移提示词

## 最短指令

这是我的科研项目仓库：【实际 GitHub 链接】。请依据 https://github.com/LCGaoZzz/Repository-native-Scientific-Knowledge-Memory-System 的最新已核实 main 提交，严格执行本仓库 docs/ADOPT_EXISTING_REPOSITORY.md 的既有项目接入与 AGENTS.md 升级契约。为目标项目实际构建或无损升级科研知识系统，完整编译已有证据或增量维护现有账本，同步升级目标 Agent 规范、战役回传规则与 CI。不得覆盖原有科研成果或原有治理，不得复制其他课题知识，不虚构验证，实际提交并报告真实 Commit SHA、PR、覆盖范围和未完成事项。

## Agent 执行契约

1. 核查目标仓库真实分支、commit、权限、科研规则、已有账本、Phase、回传、代码、Methods、审计、文献及历史修订。仅在授权目标操作，不改变可见性。
2. 首次接入则固定上游版本，部署缺失基础设施，以目标自身 Git 提交初始化账本并系统编译现有证据；已有 RSKMS 只做增量迁移，禁止重置或覆盖账本。保留实际覆盖清单、检查点和未编译资产；空账本不等于迁移完成。
3. **必须升级目标项目自己的 AGENTS.md**。保留项目原有语言、科学与数据治理、路径、Phase 状态、人工审核规则；按 templates/AGENTS.md 或 templates/AGENTS.zh-CN.md 与 docs/ADOPT_EXISTING_REPOSITORY.md 的规则，使用 src/governance.cjs 的 plan/apply/check 进行版本化管理区块安装或更新。已有非管理区块 RSKMS 规则先人工/Agent 审核兼容性，不能覆盖或留下冲突；检查 AGENTS.override.md、子目录 AGENTS.md、CLAUDE.md、GEMINI.md 和其他实际入口。原有更严格规则优先。不是把 RSKMS 上游根 AGENTS.md 原样复制到项目。
4. 在目标实际知识规范中建立任务前读取与证据核查、任务后追加 ledger、版本修订与冲突登记、生成 Wiki/Graph、更新覆盖检查点、文献与索引、NO_DELTA 说明以及 PR 验证。同步更新现行 Campaign/Return 指令、项目入口和 CI，保留项目原有检查，不修改冻结的历史回传。含证据提交的 PR 保留确切 Git 祖先，不能 squash/rebase。
5. 只用授权来源，使用项目固定引擎；按需部署可选 E5/Hybrid、QMD、Graphify 和 PDF 文本摄取。无真实运行则标记 NOT_RUN；不发送私有内容至公共上游或外部模型，不把全文、权重和缓存提交 Git。
6. 完成真实证据、原文件、旧账本、派生视图、Agent 规范、权限和 CI 验证，报告保留/新增/更新的规则、实际编译范围、未完成/冲突项、测试结果、commit/PR 和合并状态。没有权限或执行环境时提供可审阅补丁，不虚构成功。由负责人决定科学审核，不以工程检查替代。

## 已安装后的日常知识更新

【目标项目 GitHub 链接】。严格按照该项目当前 AGENTS.md、RSKMS 维护协议和固定引擎，对最近一次已核实的知识编译检查点至当前 HEAD/PR 的全部新增/修改证据及未编译积压执行增量知识编译。维护科学事实、方法、负结果、限制、修订和冲突，更新覆盖清单、当前状态、派生视图及适用索引，实际验证并提交。若 AGENTS.md 仍缺少或存在过时 RSKMS 规范，先按既有项目接入契约无损修复，不要重新初始化账本。报告真实科研意义、证据及未完成项。
