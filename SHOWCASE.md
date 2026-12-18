# 重点能力与真实运行效果 / Capabilities and real-world previews

[返回中文首页](README.md) | [Back to the English overview](README.en.md)

先看当前能力，再看真实界面。下方截图均已完成隐私核验，并由仓库所有者明确确认可公开；它们说明拍摄时刻的运行效果，不代替当前项目验收。图片不是运行依赖，点击可查看原始尺寸。

Start with the current capabilities, then view the interfaces. All screenshots below passed privacy review and were explicitly approved by the repository owner. They show captured runs, not acceptance of the current project. Images are optional references, not runtime dependencies; select one to view its original size.

<a id="dialog-trigger"></a>
## 换窗后，哪些事还需要提醒？ / What still needs a reminder?

在[组件目录](components/dialog-trigger/README.md)运行 `node demo.mjs`。这个离线示例在同一个临时项目中模拟两个窗口，第一轮同时遇到三种变化。

Run `node demo.mjs` in the [component folder](components/dialog-trigger/README.en.md). The offline demo simulates two windows in one temporary project. Three conditions hold on the first turn.

| 条件 / Condition | 首轮提示 / First turn |
| --- | --- |
| 隔日跟进到期 / Follow-up due | 复核下一次评审安排 / Check the next review date |
| 手册从 v1 更新至 v2 / Handbook revision | 核对新版差异 / Review the edits |
| 试验完成 / Pilot completed | 对照验收条件 / Check the acceptance criteria |

**演示结果：首次 3 条，模拟换窗后新增 0 条。** 示例为每条提示模拟送达回执。实际接入时，只有确认已展示才记送达，结果未知先核对。项目须主动接入并在用户发来新消息时调用组件。没有后台定时器。

**Demo result: 3 prompts, then 0 new prompts after switching windows.** The demo simulates a receipt for each prompt. In use, confirm actual display and investigate uncertain outcomes before retrying. Projects opt in and call the component on a new user message. No background timer runs.

[配置示例 / Example](components/dialog-trigger/example.json) · [离线演示 / Demo](components/dialog-trigger/demo.mjs) · [自动化测试 / Tests](components/dialog-trigger/dialog.test.mjs)

## 让 AI 少做重复操作 / Less repetitive work for the AI

固定核对已有脚本：比较规则版本与文件摘要、列出变化项、只读分类工作区路径。AI 仍负责理解目标、审查内容和核对权限；只有本实例已有有效阅读证据、来源与依赖未变时，才能复用相应结果。部分路径盘点明确标为不完整，不能据此说整个仓库已经检查完。

Scripts handle fixed checks: compare rule versions and file hashes, identify changes, and classify workspace paths without writing by default. AI still interprets the goal, reviews content, and checks authorization. Reuse requires valid reading evidence from the current instance and unchanged sources and dependencies. Partial path inventories are marked incomplete and cannot certify the whole repository.

[规则检查脚本 / Rule inspector](.github/scripts/Inspect-RuleRefresh.mjs) · [工作区检查脚本 / Workspace inspector](.github/scripts/Inspect-WorkspaceTracking.mjs) · [读取与复用规则 / Reading and reuse rules](总指挥工作流/第二代总指挥的工作模式/10-自动状态索引规范.md#5-自动检索与回退)

## 其他重点入口 / More entry points

| 能力 / Capability | 从哪里看 / Where to start |
| --- | --- |
| 授权内持续执行，缺权限只停受影响部分 / Continue within authorization; pause affected work when permission is missing | [执行与授权规则 / Execution and authorization rules](总指挥工作流/第二代总指挥的工作模式/09-自动化授权与风险分级.md) |
| 换窗口先核身份、材料和断点 / Verify identity, materials, and checkpoints before switching chats | [交接与续接规范 / Handoff and continuation](总指挥工作流/第二代总指挥的工作模式/04-状态、目标变更与交接规范.md) |
| 沿输入、处理、输出定位问题 / Trace problems through inputs, processing, and outputs | [下方场景 2C 实际界面 / Scene 2C interface below](#场景-2c按链路逐层排查--scene-2c-step-by-step-pipeline-diagnosis) |
| 按目标选择必要工具，不默认全装 / Select tools by goal rather than installing everything | [外部工具通讯录 / External Tool Directory](引用的外部工具/外部工具目录.md) |

规则、脚本和真实运行截图分别提供不同证据，不保证所有模型都执行一致，也不承诺固定的耗时或 Token 节省。下面保留已有截图及各自限制，不用示意图冒充新运行结果。

Rules, scripts, and runtime screenshots provide different kinds of evidence. They do not guarantee identical behavior across models or fixed runtime or token savings. The existing screenshots and their limits follow; no illustration is presented as a new run.

## Markdown 阅读器与总指挥工作流 / Markdown reader and commander workflow

在本地 Markdown 阅读器中打开总指挥操作手册：左侧切换已选择的文档，中间阅读正文和提示词，右侧按章节定位。手册通过选择原文件加入，不随阅读器内置；浏览器支持且授权有效时，可重新读取保存后的原文。

Open the commander manual in the local Markdown reader: switch selected documents on the left, read content and prompts in the center, and navigate sections on the right. Select the original manual file; the reader does not bundle a snapshot. Rereading saved changes depends on browser support and valid permission.

[阅读器说明 / Reader guide](实用小工具/Markdown阅读器/README.md) | [总指挥操作手册 / Commander manual](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md)

[![Markdown 阅读器展示总指挥操作手册的文档列表、正文和章节目录](实用小工具/Markdown阅读器/assets/workflow-reader-preview.png)](实用小工具/Markdown阅读器/assets/workflow-reader-preview.png)

> 隐私说明：截图由操作者提供并授权公开，展示公开手册及界面，来源附加元数据已清除。画面中的读取状态只代表截图时刻，不证明所有浏览器的授权记忆或同步效果。
> Privacy: the operator supplied and approved this screenshot of the public manual and interface. Additional source metadata has been removed. The displayed read status is a captured moment, not proof of permission persistence or synchronization in every browser.

## 场景 2C：按链路逐层排查 / Scene 2C: step-by-step pipeline diagnosis

场景 2C 会把实际执行链拆成可逐步查看的稳定节点，并在同一页面对照输入、处理、输出、失败信号和证据。链路较长时，还可以生成可翻页的本地 HTML，帮助操作者和 AI 一起定位第一处可靠偏差。

Scene 2C reconstructs the actual execution path as stable, reviewable steps and compares inputs, processing, outputs, failure signals, and evidence on one page. Longer pipelines can also be presented as a local step-through HTML document so the operator and AI can locate the first reliable divergence together.

[打开场景 2C 操作入口 / Open the Scene 2C operator entry](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md)

[![场景 2C 按链路逐层排查的脱敏真实运行效果](总指挥工作流/第二代总指挥的工作模式/docs/assets/scene-2c-real-preview.png)](总指挥工作流/第二代总指挥的工作模式/docs/assets/scene-2c-real-preview.png)

> 隐私说明：图片已遮挡项目标识、版本、时间、坐标、哈希和原始证据；保留的流程阶段名称与二值结果用于说明实际交互方式，不代表所有项目都会产生相同输出。

## Codex 会话交接评估 / Codex session handoff assessment

Windows 工作台支持保存任务 ID、自动读取名称与项目、排序、双语查询和历史恢复。基本报告与详细报告分区展示；不再使用时点击“退出工具”，仅关闭网页不会停止后台服务。截图对应 `0.2.0-dev.10`；该版本已有[公开预发布下载](https://github.com/RongNianXin/ChatGPT-Workflows/releases/tag/windows-sessiondesk-v0.2.0-dev.10)，不是正式稳定版。截图仍是拍摄时刻的界面，不证明当前环境的运行结果。

The Windows desk saves task IDs, detects names and projects, and provides ordering, bilingual queries and history restoration. Basic and detailed reports are separate. Select Exit tool when finished; closing the page alone does not stop the service. The screenshot shows `0.2.0-dev.10`, which has a [public prerelease download](https://github.com/RongNianXin/ChatGPT-Workflows/releases/tag/windows-sessiondesk-v0.2.0-dev.10), not a stable release. It remains a captured interface, not proof of results in the current environment.

[打开工具说明 / Open the tool guide](实用小工具/Codex会话交接评估/README.md)

[dev.10 测试清单 / dev.10 test manifest](实用小工具/Codex会话交接评估/DEV10_TEST_MANIFEST.md)

[![Windows 会话工作台更新版脱敏真实运行截图](实用小工具/Codex会话交接评估/运行效果截图.png)](实用小工具/Codex会话交接评估/运行效果截图.png)

> 隐私说明：所有可见任务 ID、项目/任务名称、时间、会话路径与报告路径均已实色遮挡；通用统计结构保留用于说明界面。图片仅用于本页功能展示，不构成当前状态或统计准确性的独立证明。
> Privacy: visible task IDs, project/task names, time, session paths and report paths are covered with opaque masks. Generic statistical structure is retained to explain the interface. This screenshot illustrates the interface; it is not independent proof of current state or statistical accuracy.

## Codex 归档路径修复工具 / Codex archive-path repair tool

该工具用于只读扫描已知的 Codex 任务路径异常，并在确认后执行修复；截图展示发现异常后的人工确认界面。

This utility scans known Codex task-path anomalies and asks for confirmation before repair. The screenshot shows the manual confirmation state after an anomaly is detected.

[![Codex 归档路径修复工具的脱敏真实运行截图](故障排查与解决经验/01-对话找不到或归档出错/TRB-001-归档时提示文件找不到/assets/codex-archive-repair-preview.png)](故障排查与解决经验/01-对话找不到或归档出错/TRB-001-归档时提示文件找不到/assets/codex-archive-repair-preview.png)

> 隐私说明：截图未显示真实任务 ID、个人联系方式、凭据或本机路径；仅保留工具名称、通用提示和人工确认流程。
> Privacy: no real task ID, personal contact, credential or local path is visible; the tool name, generic messages and manual confirmation flow are retained.
