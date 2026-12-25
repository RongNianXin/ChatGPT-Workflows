# 重点能力与真实运行效果 / Capabilities and real-world previews

[返回中文首页](README.md) | [Back to the English overview](README.en.md)

<a id="session-desk-case"></a>
## 和 Codex 聊了好几天，什么时候该换个新对话？

[Read this example in English](#session-desk-example)

假设你在给网店加搜索功能。电脑上已经能搜到商品，手机上还没试。明天开个新对话继续做，怎么才能让 AI 记得先测手机，而不用你重讲一遍？

**把进度写给下一个对话，这就叫交接。** 如果手里有好几个项目，不知道先整理哪个，可以用 Windows 上的「Codex 会话交接评估」把常用对话放在一起看。

看图中左下角选中的对话。右边「交接建议」给了 **4/10**。这时可以开始整理进度，手头快跑完的测试可以等它出结果再换窗口。

[![已公开的旧版真实界面。左侧选中的对话亮了四格，右侧建议交接。Session Desk shows a score of 4 out of 10 for the selected chat.](实用小工具/Codex会话交接评估/运行效果截图.png)](实用小工具/Codex会话交接评估/运行效果截图.png)

*这是旧版工具的真实截图，网店是讲解用的例子。点击图片可放大。*

**分数怎么算？** 图里这段对话的记录约 101 MiB，计 3 分。系统把早先的内容压缩过 6 次，再计 1 分。4 分不代表用掉了 40% 的对话空间。工具也不知道手机测试做完没有。

**如果今天还没测手机，** 收工前可以把这句话发给原对话。

> 请根据实际改动和测试记录，给明天接手的新对话写一段交接说明。把已经验证的和还没测的分开，告诉它第一步做什么。只在这里回复，先不要改文件。

核对后，把说明发给新对话。按这个例子，一段能接着用的说明可以很短。

> 商品搜索在电脑上已试过，搜索“蓝牙耳机”能找到商品。手机上还没测。下一步请用手机搜索同一个词，核对能否找到同一件商品。如果你无法操作手机，请把测试步骤发给我。

<details>
<summary>我也想查自己的对话，第一次打开清单是空的，怎么办？</summary>

1. [打开工具](实用小工具/Codex会话交接评估/README.md#下载与启动)。它不会自动识别你正在用的对话。回到想查的 Codex 对话，发给它「请只返回你能核实的当前会话任务 ID（UUID），无法核实时说明原因，不要猜测。」
2. 拿到已核实的编号后，粘贴到左边「新增任务」的「任务 ID」栏，点「保存任务」。
3. 点该行的「查询/刷新」。有多项也可以点「一键刷新」。等查询成功，点「查看结果」，核对查询时间再看「交接建议」。如果刷新失败，看到的可能还是上次的结果。

</details>


[打开工具使用说明](实用小工具/Codex会话交接评估/README.md) · [已有总指挥的项目怎样正式交接](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md#scenario-handoff-triage) · [版本区别](#session-desk-preview)

<a id="session-desk-example"></a>
### When should you start a fresh Codex chat?

Imagine adding search to an online store. A product turns up on your laptop, but you haven't checked the phone yet. Tomorrow, how will a fresh chat know where to pick up?

[Codex Session Desk for Windows](实用小工具/Codex会话交接评估/README.en.md) lists your saved chats. In the [real screenshot above](#session-desk-case), the selected row on the left has four colored bars. The report on the right recommends a handoff. The store is an illustrative example.

**4/10 means it’s worth preparing a summary.** The session file contributes 3 points for about 101 MiB and six context compactions add 1. The score does not mean that 40% of the available space is used. It cannot tell whether a test finished.

If a phone test is about to finish, wait for the result. Otherwise, ask the original chat for a short note before you stop:

> Using the actual changes and test records, write a handoff note for tomorrow’s chat. Separate verified results from untested work. Give the first step. Reply here without changing files.

Check the note before sharing it with the next chat. In this example, its first job is to search for the same product on a phone and compare the result with the laptop. If the AI cannot access a phone, have it give you steps to try. A project with an appointed coordinator has a [separate handoff procedure](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md#scenario-handoff-triage).

<details>
<summary>First time using Session Desk? Start with an empty list</summary>

1. [Open the tool](实用小工具/Codex会话交接评估/README.en.md#download-and-start). It cannot detect your active chat. Ask that chat, “Return only the verified task ID (UUID) of this chat. If you cannot verify it, explain why without guessing.”
2. Paste the verified ID into the task ID field under “新增任务” and click “保存任务” to save the task.
3. Click “查询/刷新” for one task or “一键刷新” for all. When the query succeeds, click “查看结果” and check the timestamp. A failed refresh can leave an older result on screen.

</details>

<details>
<summary>给维护者 · 清单按钮故障的复现与测试 / For maintainers · Reproducing the list bug</summary>

移动对话后，清单有时原地不动。旧版自动刷新可能在按下和松开鼠标之间换掉按钮，导致点击丢失。排查还发现另一风险，删除任务时若清单保存失败，历史记录可能已被清除。无法确定每次原始点击的具体诱因。

仓库回归脚本核对页面内部顺序与磁盘清单，并在历史文件里放置标记。另在 Windows 和 Edge 上用解压后的本地 r2 候选包和虚构任务复验。跨刷新点击上移，再分别测试下移和置顶，对照页面和服务返回的顺序。只读清单拒绝删除后，非空查询历史逐字节不变。恢复可写并删除后，重新加载确认结果。不要拿自己的任务做删除实验。

A refresh could replace the button mid-click. A separate failed save could erase history. The original trigger for each click remains unknown. The regression script checks in-memory order against disk and uses a history marker. A separate Windows and Edge run on the local r2 candidate used fictional tasks. It checked moving up across a refresh, moving down and moving to the top against the service response, byte-for-byte history retention on a rejected deletion, and a successful deletion after reload. Never test deletion on your own tasks.

[故障记录 / Incident report](故障排查与解决经验/09-交接与状态管理/TRB-021-会话评估清单操作无变化/SYS-TRB-021-会话评估清单操作无变化.md) · [浏览器回归测试 / Regression test](.github/scripts/Test-WindowsSessionDesk.cjs)

</details>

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

[打开场景 2C 操作入口 / Open the Scene 2C operator entry](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md#scenario-pipeline-diagnosis)

[![场景 2C 按链路逐层排查的脱敏真实运行效果](总指挥工作流/第二代总指挥的工作模式/docs/assets/scene-2c-real-preview.png)](总指挥工作流/第二代总指挥的工作模式/docs/assets/scene-2c-real-preview.png)

> 隐私说明：图片已遮挡项目标识、版本、时间、坐标、哈希和原始证据；保留的流程阶段名称与二值结果用于说明实际交互方式，不代表所有项目都会产生相同输出。

<a id="session-desk-preview"></a>

## Codex 会话交接评估 / Codex session handoff assessment

Windows 工作台支持保存任务 ID、识别名称与项目、排序、双语查询和历史恢复。基本报告和详细报告分区展示。使用当前仓库源码时，双击启动后服务在后台运行。正常关闭最后一页约 5 秒后自动退出，已开始的查询会先收尾。截图对应[旧预发布包 0.2.0-dev.10](https://github.com/RongNianXin/ChatGPT-Workflows/releases/tag/windows-sessiondesk-v0.2.0-dev.10)，该包仍需点击“退出工具”。

The Windows desk saves task IDs, detects names and projects, and supports sorting, bilingual queries and history. Basic and detailed reports appear separately. With the current source, double-clicking starts the service in the background. It exits about five seconds after the last tab closes normally, letting active queries finish first. The screenshot shows the [older 0.2.0-dev.10 prerelease](https://github.com/RongNianXin/ChatGPT-Workflows/releases/tag/windows-sessiondesk-v0.2.0-dev.10), which still requires **Exit tool**.

[打开工具说明 / Open the tool guide](实用小工具/Codex会话交接评估/README.md)

[dev.10 测试清单 / dev.10 test manifest](实用小工具/Codex会话交接评估/DEV10_TEST_MANIFEST.md)

[查看上方真实截图 / View the screenshot](#session-desk-case)

> 隐私说明：所有可见任务 ID、项目/任务名称、时间、会话路径与报告路径均已实色遮挡；通用统计结构保留用于说明界面。图片仅用于本页功能展示，不构成当前状态或统计准确性的独立证明。
> Privacy: visible task IDs, project/task names, time, session paths and report paths are covered with opaque masks. Generic statistical structure is retained to explain the interface. This screenshot illustrates the interface; it is not independent proof of current state or statistical accuracy.

## Codex 归档路径修复工具 / Codex archive-path repair tool

该工具用于只读扫描已知的 Codex 任务路径异常，并在确认后执行修复；截图展示发现异常后的人工确认界面。

This utility scans known Codex task-path anomalies and asks for confirmation before repair. The screenshot shows the manual confirmation state after an anomaly is detected.

[![Codex 归档路径修复工具的脱敏真实运行截图](故障排查与解决经验/01-对话找不到或归档出错/TRB-001-归档时提示文件找不到/assets/codex-archive-repair-preview.png)](故障排查与解决经验/01-对话找不到或归档出错/TRB-001-归档时提示文件找不到/assets/codex-archive-repair-preview.png)

> 隐私说明：截图未显示真实任务 ID、个人联系方式、凭据或本机路径；仅保留工具名称、通用提示和人工确认流程。
> Privacy: no real task ID, personal contact, credential or local path is visible; the tool name, generic messages and manual confirmation flow are retained.
