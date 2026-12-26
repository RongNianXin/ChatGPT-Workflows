# 变更记录

## 2026-12-26 权限恢复测试的整组时限

[云端检查](https://github.com/RongNianXin/ChatGPT-Workflows/actions/runs/51833026868)在 120 项中完成 117 项后耗尽整组预算。扣除清理时间，两个在途用例分别只剩约 79 秒和 40 秒。完整权限恢复组上限从 60 分钟调整到 90 分钟。筛选运行及单项仍有 30 分钟上限，保留 10 秒清理余量、原并发和逐项验收。新增测试按当时的启动时点核对剩余时间。实际耗时因环境而异，云端结果以对应提交的检查为准。

The [hosted run](https://github.com/RongNianXin/ChatGPT-Workflows/actions/runs/51833026868) exhausted its batch budget after 117 of 120 cases. Two workers had only about 79 and 40 seconds after the cleanup reserve. The full authority recovery batch now has 90 minutes instead of 60. Filtered runs and individual cases retain their 30-minute ceilings, with the same 10-second cleanup reserve, concurrency and receipt checks. Regression tests replay both launch offsets. Runtime varies by host. See the checks on each commit for hosted results.

## 2026-12-26 首页导航与示例

中英文首页恢复宽封面和两列表格，保留三个使用入口。交接示例补充首次添加任务和识别旧结果的步骤。已在本地核对链接、双语对应及三种屏宽下的导航。预览使用本地渲染，线上显示及真人阅读效果待验证。本次不发布工具安装包。

Both home pages restore the wide cover and a two-column table with three starting points. The handoff example explains how to add a task and recognize older results. Local checks covered links, language parity and navigation at three widths. Live rendering and comprehension by first-time readers remain unverified. This update does not publish tool packages.

## 2026-12-25.4 从实际使用场景出发

[公共工作流](总指挥工作流/第二代总指挥的工作模式/02-总指挥核心规则.md#verify-as-user)要求主持任务的 AI 在构思时结合专业实践和使用者处境，再按实际入口验收。首页及[使用示例](SHOWCASE.md#session-desk-case)改用网店搜索任务说明何时交接，结合真实界面解释分数。故障复现移入维护者详情。

The [shared workflow](总指挥工作流/第二代总指挥的工作模式/02-总指挥核心规则.md#verify-as-user) now considers both professional practice and the intended user at the planning stage. The [walkthrough](SHOWCASE.md#session-desk-example) pairs a fictional store search task with a real Session Desk report. Troubleshooting details are available separately.

## 2026-12-25 案例、反馈与工具选版

新增清单故障排查记录、[贡献指南](CONTRIBUTING.md)和双语故障模板。工具分发说明区分版本页、独立 ZIP 与源码。两款 r2 仅作本地候选，已核对包内容并在隔离目录运行。任务定位通过合成数据库测试，会话评估在 Windows 和 Edge 用虚构清单核对自动刷新期间的点击、次序、保存失败保留历史、重载与关页退出。未验证真实用户数据、其他平台或线上模板，未发布新包。

Added Session Desk troubleshooting notes, [contribution guidance](CONTRIBUTING.md#report-a-problem) and a bilingual bug template. Distribution instructions distinguish version pages, standalone archives and source. Both r2 candidates were checked and run locally after extraction. Task Locator used a synthetic database. Session Desk tests on Windows and Edge covered a click across refresh, ordering, failed saves, reload and exit after the last tab closed. No real user data, other platforms or live issue forms were tested. No packages were published.

## 2026-12-25 首页与独立工具使用入口

中英文首页分开只读试用、项目接入和独立工具，场景链接直达操作步骤。未发布的独立包改为引导从源码启动。会话评估按取得方式说明退出差异，任务定位说明源码目录要求。未发布新包。

The bilingual home pages separate a read-only trial, project setup and standalone tools. Scenario links lead to the relevant instructions. Unpublished packages point to source instructions. Session Desk explains exit behavior by build, and Task Locator documents the source layout. No new packages were released.

## 2026-12-25 本仓库维护规则 · 独立判断建议

本仓库的维护者评估建议时，先区分明确要求和举例，再核对目标、原始材料与使用者需要。纠正局部问题后检查整体结构，不从示例推定范围和层级。公共工作流及授权范围不变。

Maintainers now distinguish requirements from examples and check suggestions against the goal, source material and user needs. They revisit the overall structure after a correction. This change is limited to this repository and leaves the shared workflow and permissions unchanged.

## 2026-12-25.3 交付前从使用者角度核验成品

交付前按实际用法检查关键内容与结果，给出选项前查是否暗改范围。审查者把使用者可能提出的问题转为可验证的检查，用原件或独立推导识别共同错误，保留正确对照。不增加固定审查轮次。

Before delivery, test the intended use and check key results against original evidence or an independent derivation. Check choices for hidden changes to scope. Reviewers turn likely user questions into checks for shared errors and retain valid controls within the existing review.

## 2026-12-25.2 场景5A议定修改分工后继续执行

操作者要求讨论并确定具体修改分工时，有权方达成一致后直接实施并验证。只征求意见、仅安排审查或要求先批准时仍按原要求停止。

In scenario 5A, an operator request to agree who will make a specific change includes implementation and verification within existing authority. Advice-only requests, review assignments and explicit approval gates remain separate.

## 2026-12-25.1 自动化随窗接续

总指挥、专项和普通任务在主交接材料中列明自动化。旧模板缺清单时，正式附件提示待核。新版接手指令允许正常接手后按原标识逐项改投符合条件的任务并回读，保留暂停和进度。仅控制权接管不改绑。核清旧窗依赖后再建议归档。

All handoffs now include a scoped automation inventory. Missing inventories are flagged for review in generated commander attachments. After a normal handoff, the updated operator instruction authorizes eligible in-place retargeting with readback, preserving pauses and progress. Control-only transfers exclude retargeting. Check remaining dependencies before recommending archival.

## 2026-12-24 重大更新后的工作流评估

[本项目工作流体检](AGENTS.md#本项目的工作流体检)补充重大更新提醒。现任总指挥工作时发现并核实后，按发布事件提醒一次。首次只读评估后，候选须经过反例和独立交叉审查，由操作者选定才实施。沿用06按需退役及原验证流程。未增加后台巡查或其他项目的必读步骤。条款检查覆盖提醒去重与审查、采纳边界，实际发布时的触发及换窗去重待观察。

The [repository checkup](AGENTS.md#本项目的工作流体检) now covers major ChatGPT releases encountered during normal work. One notice per release offers a read-only assessment. Changes require independent review and explicit operator selection. No background checks or downstream project requirements were added. Text checks cover the approval boundaries. Live delivery and deduplication across handoffs remain unverified.

## 2026-12-23.3 交接授权与封存后追加

封存后普通成果仍可能追加。准备时标清需暂停写入的文件。接收时先核原文和新增内容，再按绑定选择入口。仅列必要文件的成果与列入封存来源的成果适用条件不同。操作者发送完整交接指令即可在列明范围内办理，不再重复索取肯定答复。旧指令不追溯扩权。

The handoff prompt covers normal transfer and the specified restricted routes in one message. Receivers must verify append-only changes and distinguish sealed sources from separate required files. Existing authorizations keep their original scope.

## 2026-12-23.2 补授权与保留登录

[授权规则](总指挥工作流/第二代总指挥的工作模式/09-自动化授权与风险分级.md#authorization-continuity)明确要求在确需本人授权时直接说明用途、最小权限和操作入口。结束操作时释放控制，保留有效登录。未改变账号权限，实际会话能否跨重启保留取决于平台。

The [authorization rule](总指挥工作流/第二代总指挥的工作模式/09-自动化授权与风险分级.md#authorization-continuity) puts the purpose, minimum permission and next step first when approval is needed. Releasing automation controls preserves valid sign-ins where supported. Account permissions are unchanged. Session persistence across restarts depends on the platform.

## 2026-12-23.1 到点弹窗提醒

[到点弹窗规则](总指挥工作流/第二代总指挥的工作模式/09-自动化授权与风险分级.md#scheduled-popup-reminder)要求先说明渠道限制。在可控渠道中，提醒默认保留到本人点 ×，不抢焦点，同一次到点只弹一次。未改客户端或系统设置，实际显示待验。

The [scheduled pop-up rule](总指挥工作流/第二代总指挥的工作模式/09-自动化授权与风险分级.md#scheduled-popup-reminder) requires explaining channel limitations before scheduling. Where supported, the pop-up appears once per scheduled occurrence and stays visible without taking focus until the user clicks ×. No client or system settings changed. Desktop behavior remains unverified.

## 2026-12-22.3 按改动范围安排同步检查

本仓库在同步前区分已登记的文档、会话评估专项和全面验证。新增故障记录要核对双语索引，工具专项要实跑启动与无头浏览器测试。接管、权限和选检程序变化仍需全检。详见[测试分级](AGENTS.md#本仓库同步前的测试分级)。

Local validation now checks indexed troubleshooting articles and runs focused Windows Session Desk tests for reviewed changes. Startup and browser checks are mandatory for that tool. Handoff behavior, authority and the validation selector still require the full suite. CI remains unchanged.

## 2026-12-22 会话交接评估后台启动

两个 Windows 入口启动后都会退出命令行，保护进程和服务在后台运行。隔离实测覆盖网页刷新、关页退出和手动退出，见 [TRB-024](故障排查与解决经验/07-资源与进程问题/TRB-024-会话评估启动黑窗/SYS-TRB-024-会话评估启动黑窗.md)。旧实例需退出后重新启动。下载包未更新。

Both Windows launchers now release the console. Isolated tests covered reload, closing the last page and manual exit. Restart the running desk to apply the change. Published packages are unchanged.

## 2026-12-22.2 分段反馈与阅读进度

已加载新版工作流的总指挥、普通任务和专项任务，都按[本次所指的内容](总指挥工作流/第二代总指挥的工作模式/02-总指挥核心规则.md#operator-reading-context)处理追问。重提不代表不理解，漏列不代表取消，已发送不能证明已读。明确的异议、变更和重讲要求分别处理。检查包括既有任务、单项追问和画像关闭时的入口，不保存个人阅读位置。未同步其他项目或用户级设置。

Follow-ups are interpreted in context. Repeating a point does not establish confusion, and leaving it out does not cancel an agreed requirement. The rule also covers continuing tasks without a personal profile. Checks verify the documented routes, not live adoption in other projects.

## 2026-12-22.1 原图局部编辑默认保护其他像素

已加载新版的工作流按修改意图启用[局部编辑规则](引用的外部工具/外部工具自动对接规范.md#masked-image-edit)。[局部编辑提示词](其他%20Codex%20技巧性提示词/【图片编辑】蒙版局部生成.md)和[通用生图模板](其他%20Codex%20技巧性提示词/【图片编辑】通用最高质量生图模板.md)都要求编辑前固定允许区，交付前核对区外零变化和区内目标。规则与复制正文已加入回归检查。数值样本和独立判读的结果见 [TRB-023](故障排查与解决经验/06-工具调用与上下文协议/TRB-023-局部改图越界/SYS-TRB-023-局部改图越界.md)。未重做历史图片，未修改全局设置或发布。

Loaded workflows now protect all pixels outside the requested edit by default. Both standalone prompts require a fixed mask, exact comparison outside it and a separate check of the intended change. Checks covered prompt content and synthetic values. No historical images were reprocessed.

## 2026-12-22 会话交接评估断线恢复

正常关页仍按约 5 秒退出。异常断线按页面分别等待 90 秒，恢复后继续读取状态，不自动重放操作。双击启动器能在已连接的工作进程意外消失时清理该进程的查询，再尝试恢复一次。隔离测试复现了旧版误退并验证同页恢复，整机休眠待自然复核。见 [TRB-022](故障排查与解决经验/07-资源与进程问题/TRB-022-会话评估页面失联/SYS-TRB-022-会话评估页面失联.md)。未更新下载包。

Session Desk allows 90 seconds for interrupted pages to reconnect. Normal closure keeps the five-second grace period. The launcher can recover a lost worker once after cleaning up its queries. Isolated tests verified same-tab recovery. A real sleep cycle remains unverified. Published packages are unchanged.

## 2026-12-21 接管、工作台清单与场景说明

仅控制权接管从前序记录保留历史限制，并在写入前检查接收方实际使用的文件。新增[接管故障复盘](故障排查与解决经验/09-交接与状态管理/TRB-020-接管登记后未能完成/SYS-TRB-020-接管登记后未能完成.md)。手册缩短复制框前的说明，保留原有 55 段提示词和发送对象，增加篇幅回归检查。

Windows 会话交接评估减少后台刷新导致的漏点击，保存失败时显示错误并保护历史。隔离浏览器测试覆盖四个清单按钮、写入失败和重新加载。[工作台排查记录](故障排查与解决经验/09-交接与状态管理/TRB-021-会话评估清单操作无变化/SYS-TRB-021-会话评估清单操作无变化.md)已记录操作者确认恢复。新版源码在最后一页断开后自动退出，先等已开始的查询完成并保存。手动退出移至“更多”。本轮未发布新版安装包。

Control-only handoffs retain historical restrictions and check actual receiver files before writing. The manual now has shorter introductions and keeps all 55 copy blocks. Windows Session Desk protects clicks during polling and history on failed saves. The browser tests used synthetic tasks. The operator confirmed the list works again. The updated source waits for accepted queries before exiting after the last tab closes. Manual exit is under More. Packaged downloads are unchanged.

## 2026-12-18 首页与里程碑展示

中英文首页的最近更新随每批新内容刷新。重大更新同时维护[展示页](SHOWCASE.md#dialog-trigger)，本期展示如何在模拟换窗后避免重复提示。

Both homepages refresh the latest summary with each update. Milestones also appear in the [showcase](SHOWCASE.md#dialog-trigger), starting with an offline handover demo that avoids duplicate prompts.

## 2026-12-18 独立对话提示组件

新增[可选组件与离线演示](components/dialog-trigger/README.md)。项目可按日期、资料版本或里程碑提示。多个窗口共用本地记录，无法确认展示结果时暂停重发。接入由项目自行决定。

The [optional component and offline demo](components/dialog-trigger/README.en.md) support calendar, revision and milestone prompts. Windows sharing a local ledger hold uncertain deliveries for review. Projects opt in separately.

## 2026-12-18 说明公共工作流提议的取舍

[公共工作流提议](总指挥工作流/第二代总指挥的工作模式/06-复盘与优化规则.md#经验分层与执行落点)被拒绝、部分采纳、仅在原项目保留或暂缓时，须向操作者说明具体依据、影响、替代方案和重新评估的条件。

When a proposal for the shared workflow is declined, adopted in part, kept local or deferred, explain the evidence, impact, alternatives and conditions for reconsideration to the operator.

## 2026-12-18 按对话触发提示

项目可按需启用[对话提示](总指挥工作流/第二代总指挥的工作模式/02-总指挥核心规则.md#按对话触发提示项目可选)。错过多次只补一次，换窗后沿用可核的送达记录。没有新对话时不运行。

Projects can opt into prompts on new user messages. Missed reminders are combined into one, and successors check delivery records before showing a prompt. No background job runs.

## 2026-12-18 故障登记与复查

本仓库要求记录操作者报告的故障，包括当场恢复的情况。复查原标为已解决的四案，归档和配置加载两案改为部分解决。补充工具调用缺少结果的识别与续作方法。检查程序核对双语目录、案例现状及复查字段，修复是否有效仍须核实原操作。

This repository now records reported incidents even when work resumes immediately. Four previously resolved cases were reviewed. Archive and configuration issues were reclassified as partially resolved. The guide covers missing tool outputs and safe resumption. Automated checks compare both indexes with the case records and require review details. Verifying the original operation remains essential.

## 2026-12-18 子任务回报与中断恢复

本仓库等候子任务时优先使用完成通知或限时等待。工具回报异常时先核实已有结果，避免重复执行。此措施降低操作风险，客户端中断原因仍待核实。

This repository favors completion notifications or bounded waits for subagents. After a tool interruption, verify existing results before retrying. The client-side cause remains unconfirmed.

## 2026-12-18 工作流体检与交接说明

本仓库增加需确认的[工作流体检](AGENTS.md#本项目的工作流体检)入口。更新多目标分流、交接、画像写权、Goal 暂停和额度说明。刷新检查在全部步骤成功后才报告总结果，补充额度边界与冲突回归。静态检查无法证明真实窗口已遵守规则。未改变生产交接程序或启动定时任务。

This repository adds an opt-in [workflow review](AGENTS.md#本项目的工作流体检). Guidance now distinguishes concurrent goals, handoff stages, profile ownership, Goal pause controls and available quota. Refresh checks report success only after all steps finish. New tests cover quota boundaries and contradictory instructions. Static checks cannot certify live agent behavior. No production handoff code or scheduled tasks changed.

## 2026-12-18 本仓库同步前的测试分级

已在本仓库的 [AGENTS.md](AGENTS.md#本仓库同步前的测试分级) 明确四级检查及结果复用条件。日常更新按影响短验，重要更新保留完整验证。此前锁竞争超时已修正，受影响组和剩余非浏览器检查分段通过。未验证可选浏览器和普通同步目标耗时。记录时尚未推送，远端检查另计。

The [repository instructions](AGENTS.md#本仓库同步前的测试分级) define four levels of pre-push checks and when prior results remain valid. Routine changes get focused checks. Major changes retain full coverage. After a lock contention timeout was addressed, the affected suites and remaining non-browser checks passed in separate stages. Optional browser tests and the routine sync time target remain unverified. Push and remote checks were pending at the time of this entry.

## 2026-12-18 全面测试的可靠性

检查开始和结束时核对同一批文件。模拟测试拒绝 Git 环境重定向，权限恢复减少一层进程，保留单项超时和失败记录。直接接管的锁竞争组改为单独运行，逐项报告完成进度。

Full checks compare their inputs at the start and finish. Scope fixtures reject Git redirection. Authority tests use one fewer process per case while retaining time limits and failure records. Direct handoff runs its lock tests in isolation and reports individual completions.

## 2026-12-17 同步准备与恢复检查

普通同步批量核对已知文件，区分没有跟踪改动和已经推送。权限恢复先做耗时较长的独立案例，Windows 上交接恢复最多同时检查两组，仍逐项核验结果。

Routine sync checks read known files in batches and distinguish an unchanged working tree from a completed push. Authority recovery starts the slow independent case earlier. On Windows, handoff recovery runs up to two isolated cases at a time and verifies every result.

## 2026-12-16 全面测试单独安排

本地全检改为先看范围，在确认的专轮中加 `-DedicatedFullTest`。旧无参调用会停止并提示。保留短检查和云端全检，补充工作流低耦合原则及首次汇报的通俗解释要求。

Local full checks now require a dedicated run with `-DedicatedFullTest`. Calls without arguments stop with guidance. Short checks and full CI coverage remain available.

## 2026-12-16 同步前验证与长测进度

将已知规则与提示词改动按实际依赖分流，保留完整 CI 和未知差额回退。合成测试隔离本机 Git 配置，权限恢复整组与单项分别计时。连续无实质进展时复核并保留断点。实际验收范围和未验项见交付记录。

Local validation now distinguishes known documentation and contract changes from runtime changes. Full CI remains enabled. Synthetic handoff tests isolate Git settings, report stalled progress and separate the recovery batch budget from individual deadlines.

## 2026-12-16 第二代场景与复杂任务独立验收

模型与推理强度由操作者决定。简化操作说明，标明接入时的有限回信授权，保留独立广播入口。统一交接、增量恢复、画像写权及额度例外。复杂任务先分别规划再核对，交付前由未参与规划和实施的独立子 Agent 验收。新增针对角色、权限与停止条件的反向样例。中英文首页同步更新。独立复验、手册引用与离线契约检查已通过。未做真实转权或跨模型效果对照。提交前检查及远端结果以本次提交和对应 CI 记录为准。

Operators choose their model and reasoning settings. The guide clarifies reply permissions, handoffs, recovery and quota limits. Complex tasks require independent planning and a separate final review. Both homepages were updated. Independent review, manual references and offline contract checks passed. Live handoffs and cross-model behavior were not tested. See the commit and CI run for release checks.

## 2026-12-16 通用提示词与复杂任务验收

日常模板精简工具选择，补充反证、按新证据改判和从实际使用中查漏。复杂任务模板可独立使用，聚焦多项成果衔接、需求变化后复验和避免重复写入。两份复制框与六项变异检查已在本地通过。未进行跨模型效果对照。

The everyday prompt shortens tool guidance and asks for counterexamples, evidence-based revisions, and checks from the user's perspective. The standalone complex-task prompt covers integration, retesting after changes, and avoiding duplicate writes. Both copy blocks and six mutation checks passed locally. Cross-model behavior remains untested.

## 2026-12-14 文档与治理｜方案异议与自然语言入规

规则版本 2026-12-14.5。02 第 10 节补充异议的依据、替代方案及操作者最终取舍，沿用 09 的分级确认，避免反复劝阻。06 第 2 节将口语指令的反例核对、改写与原意回读并入已有审查。验收覆盖坚持原方案、必要审批、偏好强度和固定文本。真实跨窗口执行效果待观察。

## 2026-12-14 交接上下文与断点核验

规则版本 2026-12-14.4。场景 1C 至 1F 增补最新纠正、决定依据、待验收与在途结果核账，要求从最终材料反查下一步和禁止项。修复生成器更新基线和链接时可能丢失相邻章节及行尾限制的问题。保留原封条格式、权限和普通任务独立续接方式。

## 2026-12-14 学习讲解与场景 5A 独立建议

规则版本 2026-12-14.3。关联问题先梳理知识骨架，再逐项展开。成功经验与故障教训均评估跨项目价值。场景 5A 接收方独立判断，当轮向操作者说明建议，下一次操作者对话仅补必要授权。

## 2026-12-14 独立判断与风险锁

规则版本 2026-12-14.2。明确低风险、集中询问和批量执行的风险锁例外。首次坚持后存档失败沿用首次确认，撤回后不复用。优化前核验必要条件和完整成本。对仍需承担的具体风险，提醒后取得明文坚持。中高风险核验阶段性存档，无法恢复或拒绝存档时另行解释后取得第二次确认。

## 2026-12-13 场景 1A 首次任命

规则版本 2026-12-13.1。恢复第二代规则目录和项目远端地址两个手填字段，避免新项目依赖尚未建立的登记。无远端填无，保留同轮登记与回读。

## 2026-12-12 应用接口就绪与授权交接

规则版本 2026-12-12.2。外部工具规范第 2.0 节补充最小只读核权、官方人工授权入口、超时后的替代条件、先替代再交付的顺序、前后台授权边界与未知写入回读。

## 2026-12-11 审查后实施与交付核账

修正场景5A默认再次确认可能遮蔽已有实施授权的表述。共同契约区分审查终点与最终交付，转述保留原目标，收口方采纳后在已核权限内继续写入、回读和验证；明确仅讨论、有权阶段暂停及独立动作授权继续适用。审查完成不能代签实施完成。规则版本2026-12-11.1。采用原授权已核、仅讨论、转述限缩、合法暂停、不采纳及远端未授权六类情形走查；手册与manifest定点检查，不重跑无关交接长测。

## 2026-12-08 场景 1E 提示词

普通或专项任务从当前窗口准备自己的交接主快照。提示词可直接整段复制，无需填写任务名称。

## 2026-12-08 长回归发布复盘

本地权限恢复 117 项约 24 分钟，接收方状态采用单组约 100 分钟。串行验收遇到旧报错断言或测试夹具配置错误时，后续问题直到前段结束才暴露。修复后从头重跑放大了延误。此次按 Git 树核对变更范围，复用输入未变的通过记录，另行验证全部受影响用例。正式交接生成曾因本机 Git 只读检查超时中断，分段结果与单次完整运行应分别报告。

后续长检查应记录阶段、开始时间、通过项、首个失败和输入版本。失败后先复现该项，尽早检查独立的后续阶段；只有相关输入、公共依赖或运行条件变化时才重跑相应范围。托管 Windows 作业保留完整验收，扩大整项作业的时间上限，实际耗时以对应提交的 Actions 记录为准。

## 2026-12-07 发布整理

中英文首页保留长期展示入口并滚动更新日常摘要。操作手册与验收检查同步区分独立审查和明确自审。公共复盘保留可复用方法。权限恢复测试隔离执行各用例，两项 CLI 检查独占运行；在同一 30 分钟预算内已核对 117 项全部通过。规则版本 2026-12-07.5。

## 2026-12-07 独立审查触发和创建参数

2026-12-07.4 将三个审查关键词纳入公共 02、协作规范和项目根入口，明确独立初判、模型选择、显式排除与同阶段去重。

## 2026-12-07 集中请求授权与资料

02、项目根入口及外部工具规范加入首次申请前的全程核对、最小范围与补问条件。版本 2026-12-07.3。

## 2026-12-07 优化方案的选择

项目根规则新增六类改进途径，按错误成因、适用范围和可验证性选择措施。真实效果沿用首答复盘记录。

## 2026-12-07 首答前核验操作依据

- 总指挥和专项共同加载的 02 第 10 节新增首答核验要求。两种合理解释会改变用户操作时，先用能区分它们的证据核对结论及图文表达。06 说明首答及审查流程的复盘方法。10 第 5.0 节补明日常加载按当前权威角色映射补读，项目旧摘要或标题提示漏列时仍可沿已核来源执行。规则版本为 2026-12-07.2。
- 固定版本清单及摘要核验通过，工作流刷新契约 372 项和操作手册引用检查通过。真实首答质量待自然任务验收。
- 刷新检查发现上一版 04 的“交接快照存放与识别”与父节同级，导致按父节提取时漏读后文。将该标题降一级，保留原锚点，并把缺日期的旧示例替换为符合新规范的专项文件名，保留旧附件读取兼容。

## 2026-12-07 项目交接附件与应用接口

- 新快照使用项目根私有 handoff 目录、任务名与 UTC 秒级时间。接收时保留历史附件兼容。应用接口等待上限十分钟，可并行推进独立步骤。隔离项目已生成并核对正式附件的五项归属与时间字段，手册引用和 2026-12-07.1 规则清单核验通过。未执行真实项目交接、全库验收或远端发布。

## 2026-12-05 长时间等待提示

- 权限恢复的四种日志损坏场景共用一次准备，每种从独立副本开始，保留中央文件未改写的断言，并用完好副本验证恢复成功。可用 `--only-check` 对精确名称单独验收。该项本机历史耗时 181.436 秒，本次含完好对照为 103.973 秒，尚无整组新耗时。
- 复核长测提示：直接接管分别显示用例回报数和整批判定，等待时显示已知用例；权限恢复按需准备迁移用例。分组清单和调度反例接入一键完整检查。工具配对故障只复用同批、同候选的已验证终态。
- 公共规则 02 补充简短反馈，区分已观察到的进展、仅确认进程存在和已超时。规则版本 2026-12-05.1。

## 2026-12-05 直接接管分组验收

- 直接接管与权限恢复检查在终端显示本批完成数、总数及等待对象；连续 30 秒未收到进展时提醒一次，保留原超时上限。

- 仓库一键检查与 GitHub 使用同一分组入口。109 个用例按名称逐项核对，有依赖的用例同组顺序运行。最多三组并行，共用一小时预算，超时或遗漏即判定本批未通过，不自动重试。

## 2026-12-04 交接检查耗时与定位

- 清洁工作区先合并复查事务的多个控制文件，发现差异时逐个核对。直接接管与权限恢复的同步用例在开始时显示名称，返回时记录耗时。

## 2026-12-04 说清作用对象并更正受影响的资料

- 在 02 的用户可见输出契约中明确容易改变操作的表述范围，自纠时回看原话，沿已有记录核对依赖结论，并回读获准修订的条目。

## 2026-12-04 总指挥交接时核对已知并行进展

- 冻结交接候选前，用已有项目回执或成果摘要反查中央记录的遗漏。已结成果保留原状态，只补仍影响后续决定的结论。

## 2026-12-03 跨项目发现个人工作约定

- 增加各角色共读的可选本地入口，并为其正文设置 Git 忽略规则。共享工作约定与项目私库、协作画像分别处理。

## 2026-12-03 资料检索与优先来源

- 在各角色共读的总览接入[检索方法和公开来源清单](总指挥工作流/第二代总指挥的工作模式/docs/RESEARCH_SOURCES.md)。按题选择优先来源、换词补搜和回到原文，分别维护用户常用和专家推荐的入口。

## 2026-12-03 入门讲解与按需举例

- 在 02 的用户可见输出契约中补充日常例子的使用条件，保留直接解释和依据事实作判断的做法。入门讲解和知识笔记先回答读者的问题，关键条件随结论说明。读者反馈没看懂时，针对难点换一种说法。

## 2026-12-02 交接和跨窗口转述的关键信息

- 发出前从原始依据反查遗漏的条件、纠正和未结事项。接收方在已有答复里说明实际可做的事，必要细节按版本和位置回读。
- 场景 1E/1F 自足提示、跨任务通知和场景 5A 均沿这一方法。外部候选、研究依据和验证边界见[调研记录](总指挥工作流/第二代总指挥的工作模式/docs/HANDOFF_CONTEXT_RESEARCH.md)。

## 2026-12-02：普通与专项交接的关键结论适用边界

- 在 04 第 6.0.1 节补齐关键结论的适用边界和证据要求。接手时定点核对相关材料，工作项范围、业务决策和验证层级分别以各自证据判定。
- 沿用 1E/1F 现有入口。交接保留已证实的局部结论，缺证仅暂停受影响的动作。范围清楚的单对象交付沿用原字段。
- 反例覆盖正确的窄对照遗漏更广边界、证据层级被拔高、局部缺证和单对象交付。继续用真实交接观察执行效果。

## 2026-12-01：完整验收预检与阶段计时

- 将任务定位、归档启动器和 SessionDesk 启动用例移到完整验收开头。支持单独运行预检和指定已有 Python，保留导航分流和完整检查。
- 固定归档工具这一内嵌资源的 Windows 检出换行。记录耗时较长的交接阶段，帮助定位等待和重试成本。

## 2026-12-01：场景 0A 区分规则刷新和专项接入

- 首次接入回执前台说明已完成的规则读取、项目和专项尚缺的条件及下一步。纯刷新及广播保留原收口范围，规则采用登记待同步不产生操作者待办。
- 项目未启用或总指挥尚未登记时，仍须完成独立的必要正文读取。专项身份、联络和控制面写入按各自门禁核验。

## 2026-12-01：场景 1A 首次任命单轮登记

- 首次任命的复制框同时明确最小本地建档授权，结束条件改为唯一登记和回读。常规首次启用可选定项目私有默认目录，无 Git、无远端也可完成。
- 规则 10 明确项目根、旧登记探测、本地 Git 排除、排他发布和同事件恢复，保护已有现任、历史材料和未结事务。项目配置清单沿同一入口。

## 2026-11-30：故障接任兼容历史计划与加载记录共用文件

- 原计划兼作封存的加载记录时，接收方使用已忽略、未跟踪且摘要匹配的独立计划副本。故障接任把该副本纳入工作区保护，接收采用只更新副本。
- 原计划、历史加载记录和前序封条保留原字节。覆盖正常接任、缺失保护绑定、摘要变化、别名冲突和同一事件重复调用。

## 2026-11-25：精确暂存的有限安全准入

- 已登记但完整范围证明不适用的clean/process，可沿原安全未跟踪路径入口暂存；实际适用、歧义、未知或范围不完整仍在写前拒绝，不按LFS等名称豁免。
- 逐段拒绝文件及父目录链接，资格核验后复检完整准入；暂存命令仅在该进程禁用传统目录钩子，配置式hook登记写前拒绝，避免post-index-change副作用，不改真实Git配置。
- Exact staging reuses complete worktree/cached admission, rejects linked paths, rechecks before writing, and disables hooks for that Git process. Existing fingerprints and tracked-path restrictions remain.
- 本地实现及隔离验证状态见责任记录；真实项目暂存、Commit和远端仍须精确确认，不把合成通过写成换机恢复或公开发布完成。

## 2026-11-25：Magpie Windows 换机自助说明

- 换机手册归入 `引用的外部工具/Magpie/Windows换机配置与排障手册.md`，精简为可单独阅读的 Markdown；涵盖安装、重新登录、API、模型组、逐层验收和最小排障，不依赖 TXT 或其他文件才能读到必要步骤。
- 明确保留本机设置、技能资源与新设备实测缺口；默认备份可能含密钥，“不含Key”不代表整包可上传，恢复与自动同步的副作用单独说明。
- Added a standalone Markdown migration guide under `引用的外部工具/Magpie/Windows换机配置与排障手册.md`, with setup, sign-in, API and group settings, staged checks, and initial troubleshooting. Private settings and credentials are excluded.
- 当前仅本地文稿与静态核验；未安装、暂存、Commit、Push或开启同步，新设备完整恢复尚未验证。

## 2026-11-24：同步准备中的检查与公开边界修正

- 修正恢复测试第18项的监督参数名，使原意定60秒实际生效；第62项仅提交模拟明确60秒，只读检查仍为15秒。原失败记录保留，两项完整断言分别通过；不修改生产权限或套件总期限。
- Recovery tests now pass the intended child timeout option and give only the control-only commit simulation an explicit 60-second limit. Read-only inspection keeps its 15-second limit; original failures and all assertions remain.
- 将仓库契约检查中已退役的1I标题和提示标签更新为现行接收方诊断、有限材料补正入口，保留不另建总指挥、不代填机器字段和不冒报交接完成的检查。
- 为TRB-017另制最小公开摘要，原始调查保持原字节并由精确忽略规则保护；双语故障索引同步公开入口及未解决状态。TRB-018公开入口指向既有脱敏记录，私有证据与工具继续排除。
- Updated stale scene 1I contract labels and prepared a separate sanitized recovery-loop summary. The full local investigation remains excluded; bilingual entries retain evidence limits and do not claim a durable fix.
- 本批为本地同步候选准备；必要验证和独立审查状态以责任记录为准。尚未暂存、Commit或Push；私有材料异地备份和新设备恢复未执行，不称全部同步或迁移完成。

## 2026-11-12：只读Git采集的条件安全准入

- 保留暂存时的过滤器登记拒绝；只读检查对完整实际范围查询工作树及索引属性，仅在登记不适用、其他helper边界闭合且可信稳定前提成立时允许比较。适用、未知或范围不全继续受阻。
- Read-only Git collection now checks effective worktree and cached filter/diff attributes over its full operational scope. Applicable or unknown filters and diff drivers, plus global external diff commands, remain blocked; staging policy and existing fingerprint definitions are unchanged.
- 原full/scoped/legacy及事务/补正采集复用现有检查器，不新增公共接口或指纹算法。隔离marker、原算法对照及既有回归的实际结果以责任记录为准；不承诺OS隔离、未来零故障或来源交接已经恢复。

## 2026-11-12：路径清单严格解码与原字符保留

- 工作区检查从原始Buffer严格验证UTF8后再解析，保留合法文件名中的U+FFFD、BOM及其他字符；不再把字符本身当作编码损坏。已解码字符串不能代替原始字节证据。
- Workspace inspection now validates raw UTF8 bytes before decoding, preserves literal replacement characters and BOMs in valid filenames, and rejects malformed bytes or lossy string adapters.
- 对应测试补充真实文件名和内存字节反例，保留部分盘点语义、原有结构与保护检查。编码阶段的过滤器方案仅为设计；后续实施见本页条件安全准入条目，真实完整交接另验。

## 2026-11-12：同机制缺陷的覆盖范围

- 在既有诊断标准的回归收口阶段明确同机制字段、容器、入口与配置分支的实际覆盖，关联历史修复，并保留排除依据、未验证项和未修反例；仍有失败时只报告已修子范围。
- Reuse the existing diagnosis closeout and testing entry. Record the verified scope, related historical fixes, exclusions, and unresolved counterexamples without claiming that an entire defect class is eliminated.
- 本批仅本地规则与现有契约检查的最小增量，验证及双实例实物复核沿既有责任记录保存；不修改来源产品、全局规则或远端，不恢复自动化，也不声称所有项目已采用。

## 2026-11-11：交接恢复出口与采用重建

- 为普通撤回增加不可变结算凭证及新鲜确认防重放；停旧后普通材料变化使用独立有限接管分支，保留控制来源、历史限制和旧协议校验。
- 接收采用按完成事件登记唯一活动尝试；规则变化后受控回退、保全和退役旧尝试，再续同一转权事件，不重复增代。同步07交接顺序、09接入分类、10与阶段矩阵，以及采用完成后的汇报条件。
- Added immutable ordinary-withdrawal settlement, a restricted stopped-material takeover route, and serialized receiver-adoption rebuilds. Updated handoff ordering, enrollment classification, schema phase references, and completion reporting while preserving historical evidence and permission boundaries.
- 本批本地修复、14套相关检查（其中9套按精确差额复用）、独立产物复核及同代中央回读已完成，结果以本地责任记录为准；未运行仓库整体Full。未暂存、Commit、Push、联络来源窗口或恢复业务与自动化。

## 2026-11-11：停止状态下的历史库存观察

- 修复合法撤回后新接管预检误要求旧方恢复ACTIVE的问题；仅控制权入口核验结算日志后，以身份观察检查历史库存。普通库存核验仍要求ACTIVE，观察结果不授予调度权。
- Control-only recovery now checks historical inventory through evidence-only identity observation after validating the predecessor transaction. Ordinary inventory verification still requires ACTIVE; observation grants no dispatch authority.
- 本地实现与新增回归已生成；验证、独立审查及指定接收窗口实际采用结果以本地责任记录为准。未Commit或Push，不恢复业务、自动化或远端权限。

## 2026-11-11：交接日志核验与明确收件人的故障入口

- 修复authority交接将自身PREPARED日志误判为工作区漂移的问题；按原不可变意图精确投影日志变化，原字节继续保全，完成日志由规范引用和身份回读校验，其他文件与索引保护不变。
- 冻结旧事件可分别核验完整旧规则根并结算原契约，再独立采用现行规则；不改写旧确认、意图或规则摘要。场景1I改为先发接收窗口诊断，再依实际阶段、权限和故障责任处理；相关提示词逐复制单元明确发送对象。
- Authority recovery now verifies its exact journal transition without accepting unrelated workspace changes. Frozen transaction rules and current receiver adoption are checked separately; each manual prompt names its recipient, and scene 1I starts with the receiving window.
- 本批为本地修复：7套相关检查通过，其中2套按保留前缀和最终后缀验收；独立代码复核通过。来源项目实际交接未执行，未Commit、Push或跨窗口发送；未运行仓库整体Full，不证明其他窗口已采用。

## 2026-11-10：公开故障跟进与内容交付排查

- 在既有通信故障记录补充单回合空输出恢复、压缩后目标错选及有条件保留机制的适配边界；不把社区报告或上游补丁合并当作桌面修复。
- 在既有外部访问链记录分开整理附件登记/落盘/可读性和下载链接/实际内容交付；加入有社区依据的ZIP备选及验证限制，同步双语索引。
- Updated existing troubleshooting notes with bounded empty-turn recovery, compaction evidence limits, attachment readability, and HTTP 415 download triage. Community workarounds remain distinct from verified product fixes.
- 本批仅本地脱敏文档与静态验收；未测试真实宿主压缩、上传或下载通道，未修改客户端、部署自动化或执行远端写入。

## 2026-11-10：按需委派与实例复用

- 将是否委派与复用/新建分开判断：能由当前实例和已有工具完成并验证时直接处理；连续修订按有效上下文、职责权限及独立性复用，无关且旧上下文无益时才优先新建。复杂度和专业角色选择均不自动创建实例。
- 原工作项保存分工理由、成果、停止条件及累计预算；替换先核原委派状态，保留必要独立审查、精简交接、权限与恢复边界，不以新实例清零重试。
- Separate delegation need from instance selection. Reuse suitable agents for continuous work, prefer fresh context for unrelated work only when delegation is warranted, and preserve independent review and bounded closeout.
- 本批为本地规则和定点契约调整；相关检查及独立复核见本地责任记录。静态通过不证明其他窗口已加载、宿主强制执行或实际节省Token。
## 2026-11-26：公开首页与重点能力介绍整改

- 中英文 README 整块移除过时更新预告及对应导航，维护提示直接衔接入口表，不新增填充文案；保留简短导语与重点能力表，说明已有规则报告比较、只读工作区分类、有效证据复用、持续执行、交接、链路排查和按需工具入口。
- SHOWCASE 先展示重点能力，再保留原有已获准截图；区分规则约定、脚本输出与拍摄时刻，不新增图片或把本地未发布修复写成已公开功能。
- Removed the entire preview section and its navigation link from both README pages, with no filler text. The brief introduction and capability table remain. Updated both README pages and the showcase to describe existing checks, conditional evidence reuse, continuation, handoff, diagnosis, and tool selection. Existing approved screenshots remain unchanged; no fixed efficiency or cross-model claims are added.
- 本批仅公开介绍文稿；检查和独立审查以实际执行记录为准，未新增运行能力。暂存、Commit、Push及远端实际展示状态分别回读，不由本条代签。

## 2026-11-09：资源检查范围与未完交接

- 在原责任记录区分资源检查实际完成、部分、未运行和不适用，绑定已核范围、覆盖限制、候选状态及未完指针；无候选不代签未检查或已获删除权，不新增资源台账。
- 交接只沿原记录传递最近检查与未完指针，事务期间保全其实际依赖；不增加接管前置，不修改删除确认、全局规则或检查器默认行为。
- Resource closeout receipts now distinguish actual coverage and execution state in the existing record. Handoffs retain the original unfinished-item pointers and protect transaction dependencies without adding a takeover prerequisite or granting deletion authority.
- 本批仅本地规则接口及定点检查；相关验证和独立复核状态见本地责任记录，不证明宿主事件已接线、所有项目已采用或磁盘空间已释放。

## 2026-11-08：浏览器效率与人工登录衔接

- 已实施本地规则补充：复用获准会话、局部读取和确定步骤批处理；在新分支、未知状态、失败或人工确认点停止该批。隐藏窗口不等于无头，模式选择仍受项目通道和工具能力约束。
- 网站当前会话的有效二维码只向本人展示并由本人确认；过期或会话变化重核，登录后在原会话独立回读状态与目标内容。保留原凭据、通道及有限重试边界，不新增自动化或授权。
- Local browser guidance now covers bounded action batches and same-session QR login handoff. Hidden windows are not treated as headless browsers, and existing permission, credential and channel boundaries remain in force.
- 本批仅本地文稿与必要规则摘要/版本联动；相关静态检查及独立产物复核状态见本地责任记录。未验证真实网站扫码或性能收益，未提交、推送或部署。

## 2026-11-06：本地导航验收分流

- 新增严格按HEAD、暂存区和工作区差额识别的导航验收；只允许手册目录及绑定版本/摘要变化，代码、正文、权限或未知变化仍选完整检查。候选不一致阻断，检查结束再次绑定实际文件；默认完整入口和远端完整CI保留。
- 提交前入口使用PowerShell 7；先完成短检查及必要后审，再冻结并执行长测。新增范围判定与失败回退反例，导航结果不代签完整业务、公开许可或远端验收。
- Added conservative local navigation validation from actual HEAD/index/worktree changes. Code, prose, permissions and unknown changes retain full validation; the default full entry and full remote CI remain. Candidate mismatches block certification, and navigation validation does not grant publication rights.

## 2026-11-06：操作手册目录完整性

- 场景七将Gen1、Gen2、Gen3及其子场景展开为具名可点击目录；补齐1E—1I、场景二至六、个性化协作和其他已有操作入口，保留正文、编号和兼容锚点。
- 现有引用检查增加目录覆盖、唯一性、顺序及父子层级回归和变异反例；同步手册摘要与规则清单，不修改场景提示词或授权边界。

## 2026-11-05：发布检查与未公开材料边界

- 发布检查修正整仓质量入口中七条过时的Computer Use文本断言，改为核验现行隔离条件和前台授权边界；不恢复旧版一律索权限制，不改变规则语义。
- 故障索引移除尚未脱敏的两组原始材料链接并同步中英文说明；原始材料继续留在本地，辅助绘图和未采用提示词草稿不纳入本次公共发布。
- 完整非浏览器质量入口已通过；真实桌面隔离、已有窗口重载和托管CI结果仍分别核验，不以本地检查代签。

## 2026-11-05.2：隔离Computer Use与前台干扰分流

- 09按实际会话、输入方式和桌面影响判定Computer Use：已核隔离且动作在任务授权内时可用，不要求额外前台许可或先证明其他工具全部失败；内置侧栏可见与抢占操作者前台分开。
- 工具名称、无痕、独立配置、后台、最小化、遮挡截图或虚拟机/远端标签不单独证明隔离；证据未知或运行越界仅暂停相关调用。真实前台控制仍取精确授权，登录、凭据、隐私、费用、资源、外发和远端权限不变。
- 同步02/05、手册及测试/诊断入口，复用现有契约、规则刷新与引用检查；新增错误文本拒绝覆盖隔离依据、任务授权、权限边界及入口错位。规则验收与真实工具隔离、其他窗口采用分别报告。
- 本批仅公共本地规则、检查和既有记录维护；不改全局AGENTS或其他项目，不启动电脑控制、安装、广播、发布或恢复自动化。

## 2026-11-05.1：PR交付截点、指纹引用与接收回执

- PR标准在既有稳定候选处补本次交付截点及审阅获准修订映射，明确后续未纳入研发另作候选；不冻结正常开发。
- 跨机器内容比较直接指向04指纹分节，收紧未经核实转换、部分路径及范围/口径不明摘要的声明边界；不否定有效完整raw摘要，不新增指纹引擎或重复主规则。
- 最小回执增加实际合并结果/候选映射及接收端分层状态，按当前阶段核验；未执行、不适用和运行证据分别记录，不以未来成员验收阻断当前阶段的合法动作。
- 复用现有契约检查增加分节/链接/阶段/复制块及遗漏错位反例，同步必要复盘、版本头和清单摘要。规则文本、工具覆盖、来源采用及真实队友复现分别报告；本批仅本地修改，不改全局、来源项目、远端或自动化。

## 2026-11-04.7：待办分流、自动验收与共享中央布局兼容

- 主题：收口与验证。06作为唯一正文区分待实施/自动验证、依赖输入或权限、待真实案例及条件候选；02只给条件指针。仅修复和必要自动验证完成、无已知未修缺陷者可标【待案例验收】，降序并独立编号；混合事项拆分，完成项退出活动待办并保留证据。
- 完整回归发现接管合成夹具覆盖忽略规则时丢失采用目录，修复该夹具；另补回既有中央入口与工作项清单共址布局。同根、同原文路径和同摘要的中央投影共用一个检查，预演、采用防护与完成摘要更新保持一致，其他受保护来源继续拒绝。
- 候选验证的旧合成基线补齐受保护Markdown计划/进度，并保留缺项拒绝反例，让库存及轮换矩阵真正经过新增准备门禁，不以泛化错误断言或放宽门禁消除失败。
- 工作区跟踪夹具显式创建自身Git排除目录，兼容隔离空模板，不再依赖宿主Git模板；正式扫描器和隔离策略不变。
- 质量脚本为当前进程明确采用Node的UTF-8输出解码，避免无头Windows的936代码页把中文拒绝签名误判为安装保护失效；安装停止与安全断言保留，未更改系统设置。
- 补分节/指针/遗漏反例、共享中央投影正反例及原端到端链和幂等断言；沿现有完整质量入口运行可用的本地无头页面与非页面检查。具体退出码、失败记录、最终字节及独立审查范围留既有责任记录，未验项目不以测试数量代签。
- CI本地配置为扩展后的串行套件保留60分钟有界窗口；依据是已有完整本地运行与当前覆盖范围，不声称托管环境必然需要该时长。未触发远端CI，页面依赖和托管覆盖仍须发布时单独核验。
- 中央恢复套件在121项通过后触发原20分钟总截止，改为30分钟有界上限，保留子命令截止及全部断言；通过现有断点入口和原质量检查剩余段续验，原单次失败、分段覆盖和未重跑边界分别留证。
- 本批只在本地实现和核验，不修改全局规则或来源项目，不提交、发布、广播或恢复业务/Goal/自动化及预算；旧设计未实现部分按有据保守替代和条件候选保留，不冒称全功能已交付。

## 2026-11-04.6：交付状态、问题留档入口与修改留痕

- 主题：交付与收口、复盘与记录。02在原输出契约内明确分析、草稿、公共实施与验证状态；关联提案未落实时保留行动方及首动作，已有实施授权则继续完成，不把所有修改变成重复审批。
- 01在跨场景通用能力中正式登记问题留档与公共工作流评估双入口，同步目录、场景注册表、引用侧车、02语义路由和相关文档定位索引；报告可在问题未解决或原任务未启用工作流时提交，不自动配对、发送或修改来源项目。
- 04故障接任的可增来源文字补齐已有的task_plan，与共享三项白名单一致；06补首次提出日期、授权决定、完成归档及证据保全，澄清真实缺陷、风险与可选措辞的审查报告边界。
- 扩展既有契约检查，覆盖交付分节、双入口复制边界、唯一锚点及受控来源的遗漏、额外与重复反例；引用和规则刷新沿用原检查。历史记录只补可核关联，未知原因保持未知；文字存档不等于Git检查点。
- 本批为本地修订，未Commit、广播或远端发布，不改全局规则、来源项目、权限及预算。实际验证、独立审查与未验证边界保存在既有责任记录，不把静态检查写成未来AI遵从保证。

## 2026-11-04.5

### 交接与连续性

- 准备和候选增加共用只读采用可行性检查；普通及authority新转权在意图前预演真实接收投影，保留已有事件恢复语义。
- JSON任务契约可另以封存task_plan提供Markdown计划，兼容旧Markdown契约；必要进度保护与故障来源范围保持严格。1C/1E已有刷新不重复增加，公共本地修复与来源实际采用分别验收。

## 2026-11-04.4：既有能力失败的实际调用核验

- 主题：工具与能力、验证与质量。外部工具规范1.4补首次不可用或相关调用/配置变化后的只读对照，区分选错、定位未继承与真实缺失/损坏；成功记录须适用，通用安装提示不代替必要性或授权。
- 链路排查2.1和自动测试2.6分别条件引用同一主来源；两个入口不假定互为必经。补充2026-10-13.8按需发现与2026-10-31重复调用停止约束，不扩写全局原则，不保存机器路径，不新增台账或强制全量诊断。
- 复用现有契约检查覆盖正文分节、双入口实际链接及删除/错向/移位等拒绝例，并同步版本和规则清单。静态检查及规则走读不代签实际窗口采用、来源环境修复或长期复发率；未修改来源项目、安装、部署、Commit、远端或自动化。
- 回退仅限本批可核差额，保留旧约束、历史证据和未提交成果；规则、入口、授权或证据变化后定点复核。本地验证与完善后审查结果留既有责任记录，未广播或远端发布。

## 2026-11-04：同事件接收采用与冻结规则恢复

- 修复默认采用锚点把历史文字计作重复标题、进度只有必要文件证明却被强制要求来源表重复登记的问题；来源优先，只接受唯一、标准路径及摘要绑定的进度备用证明。
- 接收采用协议3区分不可变转权基线和当前独立规则加载；同事件、同世代采用新规则并完成回读，原观察、确认、意图和完成封条保持原字节，冻结后的规则漂移拒绝。旧采用协议保留同基线兼容。
- 补首次采用写后的工作区复核、异常收尾的完整封条比较，以及实际恢复链和拒绝回归。规则版本为 `2026-11-04.3`；公共本地验证不代替来源采用，不恢复业务、自动化或远端权限。

## 2026-11-04：同写者新材料链与已完成authority日志衔接

- 修复仅控制权接管检查只接受同链完成或旧格式迁移、拒绝合法同写者新材料链的接缝。通过旧完成日志精确定位并核验旧链，保留项目/平台、中央与普通来源、必要文件、时序、历史限制和撤回/事件约束，不删除原链归属检查。
- 旧链只证明不可变完成事实，当前正式材料仍核完整来源、工作区、规则与远端。版本化元数据须保留可核旧快照；提交冻结旧日志原字节，同事件重试不重复换任。新增原故障和拒绝反例，版本为 `2026-11-04.2`；不改来源控制面、不恢复业务或远端权限。

## 2026-11-04：保留主机限制的正式认证查询通路

- 共享交接探针新增现成凭据提供者到curl的受控内部管道；正式调用方沿同一默认函数采用，禁跳转、固定HTTPS目标和仓库/ref，共用原总截止，不需要接受不受约束的客户端跳转。
- 凭据不进入工具输出、AI、终端、参数、文件或日志；补控制字符、配置注入、响应绑定和实际规划入口组合反例，新回归接入既有质量入口。缺工具兼容和原超时/异常停止条件保留。
- 纠正将AI方案约束误归因为操作者直接禁止、据此索取重复许可的判断；本地实施依据有效修复授权，真实来源认证与接管仍由来源核权验收。版本为 `2026-11-04.1`，未远端发布或恢复来源业务。

## 2026-11-03：交接只读查询的认证备用与兼容验证

- 增加默认关闭的认证只读备用实现；正式入口保持关闭，启用须先明确接受现成客户端的内置跳转策略。显式启用时固定初始GitHub主机、仓库和引用，共享原总截止并为备用保留时间；校验返回引用、对象类型和仓库地址，匿名请求不跟随重定向。
- 可选认证工具未安装不新增硬阻断；补齐curl退出码28的超时分类及仅40/64位提交号校验。保留进程异常、远端必需性及历史保全限制，补查询反例及真实接管规划入口组合回归，规则版本为 `2026-11-03.6`。
- 严格的客户端内部跨主机跳转限制尚未满足，认证通路未在正式入口启用；模拟通过不等于真实账号查询或来源项目接管完成。不恢复产品、远端写入、Goal或自动化权限。

## 2026-11-03：剩余本地测试缺口与周期计时说明

- 轻量会话页面回归复用现有监督与清理机制，保留原始失败并限制关闭挂起；质量入口增加显式页面检查、依赖预检和失败传播，未执行页面时明确区分非浏览器通过。
- 05补齐执行时间、自然墙钟、平台读数和暂停收尾的口径，保留旧预算及进程硬截止；规则版本为 `2026-11-03.5`。不恢复真实Goal或自动化，不安装依赖，不运行远端CI；页面依赖及宿主实际效果分别验收。
- 由有效的改前手册与配套数据同步当前校验摘要，补齐04新增1D场景绑定；将现有引用检查前置到交接长测之前，不删检查、不改手册正文及接管权限。

## 2026-11-03：1C至1D路由与一次确认衔接

- 正式材料生成器按最终封条限制派生普通或仅控制权接管入口，回执同步路线，并复用当前已核验手册的唯一1D确认正文；带历史保全限制时无需操作者再次补同一确认。
- 普通候选仍拒绝历史保全限制并提示04既有入口；路线字段和附件内确认副本不构成授权，来源冲突、身份脱节和无材料故障分支不自动放行。普通及仅远端未知场景保持原路线，历史限制不清除。
- 明确唯一中央协调权转移与动作授权的区别：旧窗口不保留并行写权，有效角色授权可回源核验复用，旧实例专属和已失效许可不自动转移。旧正式产物保持原字节，回归在隔离合成场景内执行；未远端发布或恢复业务、自动化。

## 2026-11-03：交接恢复、工作区核验与自动化失败处理

- 新工作区观察默认独立绑定完整Git索引，缺少HEAD、路径越界、链接及采样期间漂移时明确失败；旧V1封条和控制恢复链保留原字节验读，新准备及追加要求全量V2或已明确登记的范围V2。
- 补充没有正式移交材料时的有限故障接任协议；保留历史未认证限制、队列与预算，不恢复业务。接收方按事件建立自身加载记录、计划和进度，修复外置中央根、连续换任、别名摘要及半写状态恢复。
- 修复完成凭证与日志绑定，完成封条已写但日志未收口时可沿原事件恢复；附件生成只复用同封存事件、同字节产物，预检查也拒绝冲突。临时清理保留原错及身份不明的替换路径；可核的双名称发布残留只读保留，不自动删除。
- 远端探测增加非交互和共享时限；worktree观察受阻返回失败码。启动测试检查退出码、有界回收并保留失败证据；浏览器测试请求和收尾有界，续执行守卫对未确认退出保留错误、锁和登记。
- 修正会话工具复用旧服务时的健康识别，避免用读取完整任务列表作探针；修补页面生成器覆盖既有文件与身份键碰撞。跨窗口规则统一排队时序、主动索要回执和首次说明背景；规则不等于宿主已提供持久队列或自动唤醒。
- 会话工具的查询停止、进程结束及输出读取增加等待上限；停止未确认时保留活动登记和错误，空闲轮询不会因此退出服务，并限制重试频率。退出请求确认自有查询停止后才报告成功；异常清理保留原始错误和连接证据。新增故障反例及原启动、界面回归均通过，已运行的旧服务不自动升级。
- 合成交接回归在独立进程内隔离Git路由、配置和钩子，为子进程及整套检查设置时限并保留失败证据；真实持锁争用与完成后的迟到请求分别验证。修正路径检查的整行HTML豁免、同名前缀目录误收、占位符大小写及反引号边界；查询退出12项回归纳入正式质量入口并立即检查退出码。正式迁移测试使用摘要绑定的独立工作流副本，不放宽输出必须在工作流和来源目录之外的产品约束。
- 仓库质量入口在首次Git调用前拒绝路由、trace和命令配置注入；环境指定的全局/系统配置只接受逐字核验的隔离测试配置，拒绝额外内容、链接路径及非空钩子目录。忽略状态检查明确区分命中、未命中和命令失败，失败不再报通过。浏览器回归复用独立进程监督，等待CommonJS导出的完整异步流程，关闭挂起或导出Promise一直未完成时仍会在总时限内失败退出；清理前保存原始错误和现场，不操作既存用户服务。补充两库路由、错误码、配置篡改和挂起关闭反例，正常56项无头页面回归通过；完整仓库及远端CI验收仍单独保留。
- 补齐接收方工作区修订对全量V2的支持，独立核对封存索引、冻结证据和当前摘要，历史V1按原算法验读；新V1转权仍拒绝。接收方加载以完成封条为新基线，不重复套用转权前的修订；新增加载中断续接和重复零写检查。
- 浏览器回归在页面确认退出后只等待自有服务结束，避免重复请求退出造成假失败；截图与结果按每次运行隔离，失败时保留已完成检查和错误位置。
- 远端Git公告超时后，仅可在原共享期限内使用已配置公开GitHub目标的只读备用接口；有效远端摘要必须实际取得，预算耗尽、异常中止或备用结果无效仍拒绝。补齐场景引用与手册侧表摘要，保留原正文和权限边界。
- 冻结旧版5的完成日志正文，避免新版加载提示使有效历史被误判为篡改；普通新接管使用明确的渲染版本9，权限恢复6至8保持原字节，逐字比较和篡改拒绝不变。补齐两份英文说明，并纠正历史成本归因、故障因果与公开证据边界。
- worktree只读检查在调用Git前拒绝重定向与日志注入，在状态查询前检查实际分配的可执行过滤器；未使用的全局LFS定义保留兼容，子模块内容明确未观察。修正2A与4F的旧编号混用；共享画像按规则根唯一登记写者，项目换任不自动转移写权，未同步关停不得报全局关闭。后两者是协作契约修正，不是已部署的宿主并发拦截器。
- 版本升至 `2026-11-03.1`。本地定点测试已有通过证据，完整仓库检查与真实项目采用分别验收；本批未提交、发布、安装依赖或恢复后台业务自动化，未证明Token或总时长净收益。

## 2026-11-01：迁移后当前观察重基线与交接漂移诊断

- 统一封条校验拒绝 `READY_WITH_RESTRICTIONS` 搭配远端 `FAIL/NOT_APPLICABLE`，避免直接准备入口绕过远端冲突或未支持的离线交接边界；保留旧版受限 `UNKNOWN` 候选读取兼容，新增封条及预检/正式生成零产物反例。
- 修复迁移后首次接管的公共流程缺口：`CURRENT_MIGRATION` 现在必须经过 `.github/scripts/Rebase-Handoff-Draft.mjs` 重新捕获当前事实，生成不带 `migration/transition` 的 `MATERIAL_PREPARED` 观察草稿后，作为接收方观察直接进入 Recover inspect 和受控接管；不追加旧写者候选。
- 重基线刷新规则、当前工作区及必要远端事实，并逐文件刷新非封来源的必要文件摘要；原封来源摘要变化仍阻断。支持外置控制面，保留根目录标识和旧证据，旧草稿、旧封条和中央 CURRENT 不回写。
- 迁移的两种公开入口共用限制归一化：升级v4、保留历史保全未核实限制且不继承业务验收；迁移后旧事务只在精确历史摘要、世代、写者与原件校验一致时承接，不放宽其他历史门禁。
- 工作区保护文件发生变化时，验证错误会指出具体路径；候选验证 CLI 在 `errors` 非空时返回失败码，即使状态文本仍是 `READY_WITH_RESTRICTIONS`。
- 新增迁移重基线、受保护文件漂移诊断和受限状态退出码回归测试。版本升至 `2026-10-31.10`。
- 本批未修改来源项目产品文件、旧封条、宿主配置或远端；真实 16→17 接管需使用新观察材料重新执行，静态测试不能代替来源项目实测。

## 2026-11-01：桌面回合卡住、跨提供商会话查询与迁移后首次接管

- 记录 Codex Desktop 在工具完成后长时间无进展、暂停/继续后恢复，以及重复工具等待触发宿主防循环的脱敏证据；与官方故障排查及公开 Issue 对照后，归类为宿主/app-server/回合状态同步风险，不能归因于网页网络或 MagPie 单一配置。
- 修正会话交接评估：同一任务历史跨 `magpie` 与 `openai` 等提供商时不再直接查询失败，报告保留提供商变化警告，并在切换点重建 Token 趋势基线；任务身份、来源和项目绑定冲突仍保持阻断。
- 修正交接工具：合法的 `CURRENT_MIGRATION` 可以作为迁移后第一次同代控制接管的已结算前序，不再错误要求回到 `MATERIAL_PREPARED`；新增反例回归，保留严格工作区、身份、来源和权限门禁。
- 游戏开发总指挥16号的迁移链已通过；17号首次接管曾被旧门禁阻断，公共兼容修复已通过封条91项、恢复89项、准备65项和工作流341项定点回归。17号项目侧仍有临时隔离审计副本造成工作区漂移，正式接管暂未完成。
- 本批没有修改远端、宿主配置、MagPie、Goal、自动化或旧封条；官方反馈只形成脱敏建议，未直接发帖。

## 2026-11-01：旧受限交接记录的只读检查与当前迁移

- 补充 HandoffSeal 的只读历史检查：旧的 schema 5 受限接管记录只能标记为 `HISTORICAL_UNVERIFIED`，不能直接当作当前可交接状态，也不会读取或改写业务源文件。
- 新增当前迁移门禁：必须把旧记录目录作为只读来源，在另一个空目录生成首条严格 V1 当前记录；迁移摘要必须绑定旧记录的摘要、世代、写者和时间，伪造字段、复用旧目录、写入非空目录都会拒绝。
- Prepare-Handoff 接受显式 `legacy_seal_directory` 配置，普通交接路径和旧记录字节保持原有严格校验；增加历史检查、迁移回读及旧目录不变的回归测试。低层迁移入口也强制检查目标目录已被 Git 忽略，并统一清单文件的 LF 字节格式。版本升至 `2026-10-31.9`。
- 公共维护窗口没有直接修改来源项目、旧交接记录、宿主配置、Hook、后台任务或远端；来源窗口只在自身项目权限内完成了迁移准备，仍不等于正式接管。工具源码与规则清单已同步，静态规则不能替代真实宿主采用验证。

## 2026-10-31：跨任务入站回执先行与主线结束强制复核

- 针对一次“跨窗口消息已送达但接收窗口连续三次只处理本地主线、没有向来源回执”的复发案例，补充统一顺序门：先登记入站事件并发送 `RECEIVED`/`BLOCKED`（无法回源时记录 `SOURCE_REPLY_BLOCKED`），再把事件放入 FIFO；主线达到安全收口点前，必须重新取得原始载荷并处理或明确阻断，不能把本地总结、平台完成或发送成功当作来源回执。
- 对未明确要求回执的消息，无法判断时优先回 `RECEIVED`；对当前主线运行中的消息保留 `queue_status`、`operator_feedback_status` 和 `post_mainline_review_status`，压缩/换窗恢复时一并回读。
- 版本升至 `2026-10-31.7`；本批只修改公共规则、项目入口、状态索引说明、契约测试和变更记录，未启用后台任务、Hook、远端写入或跨项目业务权限。

## 2026-10-31：外部工具上游定期同步

- Agency Agents：同步已登记且确认有变化的 `Workflow Architect`、`Technical Artist`、`UI Designer`；其余四个已安装角色保持原版本。
- Matt Pocock Skills：同步 7 个新增安装范围内技能的 9 个变化文件；保留 5 个旧版或混合来源技能，不做无条件覆盖。
- CLI-Anything 与 RTK：分别确认当前登记版本与可接受上游版本一致；RTK 的 `develop` 分支变化不视为正式发布，不同步。
- 所有用户级文件先备份到被忽略的本轮目录并逐文件回读哈希；未 Commit、未 Push、未修改远端或全局配置。宿主自动发现、已打开任务自动重载和实际质量收益仍待自然任务验证。

## 2026-10-31：里程碑近义表达与依赖驱动合批

- 将“推进到里程碑”扩展为同一类自然语言触发：阶段性成果、阶段结果、可验收成果、可交付节点和阶段性收口等近义表达也采用相同语义。
- 明确里程碑是“有实质变化、可独立核对、能继续或交接的阶段结果”，不按命令数、文件数、聊天轮数或固定时间判断。
- 要求 AI 先按步骤依赖关系重排，再在同一授权、目标、基线、冲突域和可验证边界内合并 `AUTO_BATCH`；不得因减少汇报跳过授权、验证、回滚或人工门禁。
- 更新本地操作者协作画像，登记该稳定协作偏好；版本 `2026-10-31.6`。本批未修改来源项目、宿主配置、远端或后台自动化。

## 2026-10-31：重复工具调用无进展时的通用防循环分流

- 根据专项任务16号的两份脱敏故障材料及场景5A合并审查，补充通用门禁：同一工具使用相同参数连续两次返回相同无进展结果后，必须改用结果文件、文件更新时间、进程状态或一次性结束等待并报告阻断，不得原样轮询或用无意义参数绕过循环保护。
- 明确项目专用的阶段状态、明确终态、超时退出和子进程清理仍由项目自身负责；不把游戏阶段名、固定时长、脚本字段或聊天进度播报写入公共规则，也不关闭MagPie等宿主保护。
- 新增 `NO_PROGRESS_RECHECK` 观察状态，复用既有任务记录，不建立后台轮询、第二套台账或持续聊天播报。
- 版本2026-10-31.5；本批只修改公共规则、状态索引说明、契约测试、manifest和变更记录，未修改游戏项目、宿主配置、MagPie、远端或来源资料。静态验证不能证明宿主模型未来绝不重复调用。

## 2026-10-31：普通实质任务中的规则漂移分流

- 补齐普通实质任务偶然发现公共规则变化时的统一处理：不要求场景0A、0B或上下文交接，不启动后台轮询；先核当前权威来源、唯一维护者/租约、manifest自洽性和兼容性。
- 来源可核、manifest一致且仅为兼容更新时，自动采用当前规则并重基线；来源未知、manifest失配、并发写者冲突或安全/权限边界变化时，只暂停受影响的高影响动作，继续无依赖安全只读工作，不沿用旧READY、不覆盖未知改动、不要求操作者选择版本。
- 复用既有`rule_baseline`、`live_rule_epoch`、`rule_drift_status`、`rule_action`和`rule_rebase_status`字段；不新增台账、逐轮全文读取、后台监控或新的权限。
- 版本2026-10-31.3；本批仅修改公共规则、契约测试、清单和变更记录，未修改来源项目、宿主配置、远端或未知来源资料。

## 2026-10-31：外部访问链分层与CLI/平台故障案例归类

- 将浏览器、CLI、连接器、MCP和API的外部访问统一拆成网络/通道、认证、会话读取、独立状态回读、目标定位、内容读取和业务验收七层；网页已登录不再代签CLI或连接器，状态成功不再代签目标可读。
- 明确无头失败不能自动归因于网络，短链接/别名/搜索序号不能代替稳定对象核验；人工验证、平台风控、权限和会话持久性分别记录，禁止读取凭据、无限重试或新增后台轮询。
- 新增脱敏故障案例 `TRB-013`：保留小红书已核事实，明确两次飞书只有操作者报告且原始证据未找到，不把两个平台合并为同一根因。
- 版本2026-10-31.2；本批只修改本地公共规则、检查和故障目录，不修改来源项目、宿主配置、用户会话或远端。

## 2026-10-31：文件修改可追溯与跨窗错答复发调查

- 来源：操作者要求追溯两处未知变更、必要时依据当前规范裁定，并补齐文件为何存在及为何修改的记录。06既有生命周期增加逐路径的修改日期、来源依据、最简原因和新建用途；02只补入口指针。沿既有责任记录、Git和本日志关联，不给JSON加注释、不新建逐文件台账、不追认未知作者。
- `.github/scripts/HandoffSeal.mjs` 未登记的scoped控制权扩展与04严格V1要求冲突；完整保全后精确撤回该差额，恢复已发布行为，不删除脚本或清单。恢复测试补“相同scoped观察不能进入control-only”的真实准入函数反例。其他交接行为不扩大。
- 故障TRB-006补已处理来信后压缩错选旧任务的证据分层、官方补丁覆盖和社区线索。必要私有材料归入既有故障忽略区，公开记录另行脱敏；新增只读压缩提醒离线候选、测试和未启用配置样例，不连接宿主或强制续做。
- 版本2026-10-31.1；逐文件改前/改后指纹、原要求和验证以既有本地责任记录为准。未启用Hook、未修改宿主配置、未永久删除、未提交或远端发布；本地检查不能证明根治、所有窗口采用或真实Token收益。
- English summary: record path-bound purpose and change provenance in existing records; preserve and withdraw an unregistered scoped control-transfer extension that conflicts with the strict contract. Document the recurring post-compaction misrouting and add an inactive, offline-tested advisory candidate, not a deployed host guard.

## 2026-10-30：外部方法差额吸收、双维度审查与RTK限定接入

- 核心规则短入口指向既有外部接入规范：冲突或重叠不等于整套拒绝，继续核可分离差异的来源、许可、证据和优势；仅吸收兼容既有权限、安全及恢复约束的最小增量，日常复用不重复竞品分析。
- 参考Superpowers固定版本的同一审查者双维度报告，独立审查规范及审查者模板分别给需求符合性与成果质量结论，检查漏做、擅增和误解；不新增强制实例、轮次或台账。既有反馈核验、红绿回归及完成前验证复用，不整套安装第三方流程。
- 通讯录登记RTK的Windows OSS便携版显式使用入口。上游Bash Hook与当前工具接口不同，透明改写未验，不执行全局初始化。合成实测发现Node默认及TAP测试摘要丢失总数/通过数，明确不用于测试验收；Git日志仅作浏览概览，原始证据及既有Git过滤门禁不被替代。
- 实测追加发现RTK部分路径忽略历史关闭配置且会按固定期限清理本地历史；已隔离新历史库、保留旧库并验证隔离后其字节未变，撤回“历史已关闭”的判断。首次调用前默认库原状未捕获，不能承诺其历史零影响；正式业务接入暂缓，只保留无敏感合成验证。遥测、命令历史和恢复库分别核验，不以配置解析代签实际行为。
- 版本2026-10-30.3；新增分章节契约和移位反例，安装、配置、字节保全、实际运行及独立审查证据存既有本地责任记录。未提交或发布，不宣称全平台适配、全部窗口采用或真实Token/费用收益。
- English summary: compare separable external-method deltas before rejecting overlapping systems; adopt only evidenced compatible benefits. One independent review reports request compliance and result quality separately without extra mandatory rounds. RTK is an optional explicit Windows OSS tool; unsupported Node test summaries and unverified transparent hooks are excluded. Routine business adoption is on hold because the history-disable setting is ineffective on tested paths. Local evidence and publication status remain separate.

## 2026-10-30：本维护窗口带头执行与规则变更后采用

- 项目 `AGENTS.md` 明确制定和修改规则不构成执行豁免，亲自编辑不等于完成采用；新实质工作或适用规则修改后，在下一依赖动作前按既有10入口核对、补读并更新本实例原加载记录。
- 复用有效且未变化的已读内容；核验失败只暂停依赖动作，不冒签采用。不新增规则细则、台账、宿主钩子或后台任务，不要求每轮全文重读；本地文字约束不等于已部署程序拦截或模型行为保证。

## 2026-10-30：规则报告只读差集与脚本化阶段额外独立终检

- 现有规则检查器新增纯报告比较及显式 `--baseline-json`，匹配新增、移除、变化和未变路径，并区分manifest与报告元数据变化；原默认报告、读取计划、分段文本、local/pinned和活动事件行为保留。
- 输入严格核类型、路径、重复、必需条目及原算法快照自洽；比较不证明旧报告来源、可选条目完整、本实例已读或授权，不输出自动免读结论，不要求新账本或依赖。参数冲突在规则捕获前拒绝，不自动用比较失败阻断其他合法读取。
- 版本2026-10-30.2；本批仅可恢复的本地增量，修改前保留精确原件，反例与旧功能验证、常规独立实审及额外不同实例终检、最终冻结质量结果留原责任记录。不暂存或发布，不以机械比较代签跨平台、模型等效或Token收益。
- English summary: optional pure comparison of captured rule reports identifies path/hash changes while preserving existing reading plans and guards. Self-consistency does not authenticate provenance or prior reading. This local scriptization batch adds a distinct-instance counterexample final review beyond normal review; final validation is recorded separately and does not imply publication or measured efficiency.

## 2026-10-30：LFS环境下的显式部分路径盘点

- 工作区检查器新增 `--metadata-only`：不执行状态比较、过滤程序或暂存，只输出有界索引/路径观察，返回PARTIAL、complete=false及退出2；默认完整分类与写入口的门禁保持不变。
- 固定保护路径在遍历前排除；保留冲突阶段、未展开稀疏目录和子模块未观察范围。Git仍读取ignore规则，路径清单不证明内容、授权、全仓干净或可发布；参数混用、漂移与解析失败受阻，不回退无约束命令。
- 版本2026-10-30.1；保留本批修改前原件，在隔离夹具验证适用过滤陷阱、索引/配置/源字节及失败反例。最终验证、独立审查及真实仓库观察以既有责任记录为准；未提交、未发布，不承诺其他系统、iOS本机、Token收益或跨模型等效。
- English summary: explicit partial path inventory works without content comparison or filter execution; PARTIAL is not a complete status check. Existing staging and filter gates remain unchanged. Protected paths are excluded, sparse entries stay unexpanded, and rollback preserves prior work. Final validation is recorded separately; publication and cross-platform or efficiency claims are not implied.

## 2026-10-29：工作区跟踪检查器有界加固试点

- 自然语言入口不变，默认路径分类保持只读，增加显式项目根绑定、非交互Git预算、过滤配置/环境预检及结构化失败；保留旧成功字段与受控暂存入口，精确路径使用字面pathspec。
- clean/process过滤配置存在时在status前受阻；子模块内部和提交变化明确未观察，状态双读不代签内容快照。程序不证明来源、隐私、语义或授权，写入失败结果未知时须先回读；不是OS级沙箱，不更改宿主或全局配置。
- 版本2026-10-29.3；隔离CLI与模拟故障分别验证，最终质量和独立产物复核留既有责任记录。Windows为首验，其他平台、iOS本机执行、Token收益与跨模型等效未验；本条不表示试点已提交或发布。
- English summary: a bounded workspace-tracking pilot preserves natural-language usage and separates default observation from explicitly reviewed staging. Root binding, filter/environment preflight, budgets and structured failures are added. Submodule state and content snapshots are not attested; non-Windows portability, efficiency and model equivalence remain unverified. This entry does not claim publication.

## 2026-10-29：保存脚本化改造前基线并预告后续方向

- 汇集已完成的文档生命周期、项目统一适用、动态现任解析与交接恢复成果；此前各批记录保留原阶段状态，本次统一保存为改造前基线。完整仓库质量检查退出0；静态契约和合成回归不代替所有项目的实际采用或真实客户端效果。
- README中英文增加等义预告：自然语言用法不变，仅将确定性、可验证步骤交给脚本，理解、推理、决策和人工确认保留。Windows优先，iOS本地执行不作兼容承诺，macOS单独评估；保留文字回退，不将历史版本描述为已支持iOS。
- 本条不表示脚本化改造已上线，时间与Token收益、不同模型效果及跨设备兼容尚未实测。本次准备普通提交与中文注释标签并同步远端，最终状态以实际Git对象回读为准；本地专用记录和来源未明资料不纳入。
- English summary: preserve the reviewed pre-refactor baseline and announce optional deterministic scripts behind the existing natural-language interface. Repository checks passed; rollout, efficiency gains, model equivalence, and cross-device compatibility remain unverified. Windows is primary, with text fallback and no claim of existing iOS support. Publication is pending Git readback.

## 2026-10-29：专项按当前请求动态定位现任总指挥

- 10集中维护动态解析：操作者泛指本项目总指挥时重新核当前身份，发送前复核漂移；旧交接人选只作历史观察，候选或未完成中央回读者不作现任，未知不回退旧对象。只读必要控制面，不重放全链、扫描账户或新增后台机制。
- 03任务卡、1E/1F交接及09发送入口只留短指针；明确旧对象与实际来信来源不偷偷改投。有效动态角色授权可复用，旧对象绑定权限不自动迁移；04区分主动定位与获准通知、回执、双向联络确认，不以定位成功代签联络恢复。
- 版本2026-10-29.2；复用现有分章节契约与章节外移动反例，手册引用侧车和manifest同步。红测确认原正文缺少15项明确约束；最终验证与不同实例实际产物复核沿既有责任记录保存，不以静态检查代签真实窗口采用或防复发效果。
- 仅本地公共规则与检查维护，不改来源项目、不联络或广播、不恢复业务或自动化、不暂存或发布。原队列、预算与历史未知保留；回退仅本批差额并重算引用与摘要。

## 2026-10-29：历史工作区未获保全证明时的仅控制权接管

- 区分原V1保全证明与中央权转移：复用既有authority意图、锁、四中央事务与schema5，增加v2直接确认及独立当前无排除观察，不改签旧材料，不将旧摘要失败写成PASS；观察与原链同代、完成只加一。
- 全部原sources、身份和必要范围仍严格，当前索引/工作树及规则写前后重核；CURRENT版本7和持久历史限制明确不恢复产品、旧授权、Goal、预算、自动化或远端。普通后续封条和接管不得洗掉限制；旧authority恢复与普通V1路径保持原语义。
- 同批补实际Git事务的成功、篡改、并发漂移、恢复/撤回及限制保留反例；独立产物审查与完整回归结果以本轮实际记录为准，不以本条预先宣称通过。
- 独立实审发现历史盘点与当前观察的规则/远端混用，改为历史盘点严格对照原封条、当前规则与远端独立核验且不迁移远端目标；补带完整历史盘点的成功与矛盾拒绝反例，旧来源原字节不变。

## 2026-10-27：项目统一适用与普通/专项交接的按归属加载

- 10统一“项目适用、实例加载、动作授权”三层边界：已启用项目的全部实际归属专项在首次实质工作前加载，不以历史0A/0B为前提；00、项目入口、初始化与派发沿现有指针触发，不新增场景、逐窗问卷、台账或后台任务。规则适用不以中央状态健康为前提，正式修改、握手、中央写权和受控动作仍分别核验。
- 1E/1F在复制块内自动核归属与启用，遗漏首次加载的当次补齐、有效本实例证据按需增量、新实例独立读取；1C复用既有交接内刷新。独立或可核未启用任务不读取工作流、manifest或中央身份，无文件位置可用完整续接正文；归属不明、入口不可读或材料冲突不假降级。明确NOT_ENROLLED不禁止普通Handoff材料，保留正式总指挥交接限制。
- 规则版本2026-10-27.2；复用现有章节契约与章节外移动反例，手册引用侧车及manifest同批同步。前置自检和不同实例方案审查未发现阻断实施的问题；产物验证与独立复核结果沿原责任记录保存，不以方案通过代签实际效果。
- 本批仅本地规则与检查维护，不修改来源项目、不创建自动化、不发送广播、不清理真实文件、不暂存或发布。宿主是否向每个新窗口注入入口、各项目实际采用和真实漏读率尚未验证；回退仅本批差额并重算引用及摘要，保留上一批成果、队列和预算。

## 2026-10-27：按文档用途与工作节点闭环整理和清理

- 06在既有文档健康检查中统一用途/状态、首次有界盘点、后续增量检查、当前纠错、保留依据与候选实际裁定；替换原分类说明，不新增目录、场景、台账或后台任务。02为总指挥、普通任务和专项任务提供同一入口，中央单写权与各项目权限不变。
- 04将交接完成后的材料复核与调度切换分开，显式补充旧正式快照保留条款的退出条件；可靠一致副本、唯一正式原件和链/恢复证据分别判断，活动链接缺失或新摘要不代替历史精确字节。09明确实际删除仍须当次精确清单与最终确认，可恢复、已提交或一次性材料不豁免；独立审查后只补此边界，不复制来源项目字段或另建治理流程，人工核验专属门禁不变。
- 复用2026-10-24未知来源处置、2026-10-08维护保留闭环及现行附件清理规则；不把保管接管冒充原作者，不把归档冒充实际删除，不包装现有worktree检查器为文档清理器。规则版本2026-10-27.1，沿现有质量入口增加17项分章节书面契约与章节外移动反例。
- 原文红测检出17项缺失，修订后定点契约通过；完整回归与指定独立审查结果沿既有本地责任记录保存。静态检查不证明各项目已加载、实际删除或空间收益。本批不清理真实文件、不扫描来源项目、不创建自动化、不提交或发布远端；回退仅本批规则与检查差额并重算manifest，保留现场与历史证据。

## 2026-10-26：限定 Goal 准备请求期限并明确续作恢复入口

- Gen1.2 的“只准备”限制改为绑定该准备请求，已交付后不因历史保留或压缩重新生效；后续获准 Goal 仍按当前断点、权限、预算和停止条件执行，真实新增准备请求继续有效。
- 02 在既有恢复核账中明确可核的平台 Goal 续作；不新增台账、人工步骤、自动化钩子或第二套状态机，09 仅同步版本、正文不改。现有契约检查增加阶段链与边界的书面断言和变异检查，TRB-010 合并同类经验；规则版本更新为 2026-10-26.1。
- 本批验证针对仓库文档、契约、引用和摘要，不代表 Desktop 已采用修复。最新公共反馈仍有恢复上下文正确却答旧题的报告；网友源码补丁不是官方合入或本机部署证据，完整恢复请求与真实客户端效果仍未验证。不修改来源业务、宿主配置、Goal 或历史自动化。
- 原文红测检出 5 项新要求缺失；修订后 239 项书面契约、7 项 Goal 章节外移动变异、42 项 manifest 摘要及手册引用检查通过，完整仓库检查退出 0。不同实例完成实际差额和脱敏稿审查，无阻断，已按建议明确区分条款检查与真实行为回归；[单条脱敏补充](https://github.com/openai/codex/issues/42782#issuecomment-6420108942)已发布并精确回读，不上传原始会话、不重复发帖。本批未暂存、Commit 或 Push。

## 2026-10-25：按实际阶段修复交接入口并退役重复广播场景

- 场景1I不再要求操作者填写中/低置信度，改由AI核验阶段、错误证据与最小恢复条件；区分已完成后局部缺口、同事件在途恢复、中央链脱节和有限材料修复。材料修复、候选就绪与正式完成分开，不唤醒已停止旧方、不重放结果未知动作。04与轻量配置的定性置信度机制保留，不改交接实现或schema。
- 删除活跃1J标题、独立复制模板、目录项和引用绑定，0B是唯一规则广播入口，0A仍仅处理本窗刷新；旧链接无正文跳转到0B，不重排其他编号，也不抹去历史。同步侧车与质量断言，并增加退休、别名顺序和完成边界反例。
- 在既有全局生成验证条款与06维护步骤补齐同义入口、共享依赖和上下游引用检索及复用/合并/退役取舍，复用原记录，不加审批、平行台账或全机扫描。旧规则已有依赖和引用检查，不能仅凭1J仍在就认定从未检索。
- 独立Workflow Architect完成方案与实际差额两轮审查，指出并纳入在途事务分流和兼容锚点绑定风险，未发现剩余阻断。完整仓库质量检查退出0：232项工作流契约、新增10项生命周期反例、55个用途/601处引用/5份文档/39项引用变异检查及42项manifest摘要通过；原正常交接、异常恢复与准备/候选回归保持通过。全局精确回读仅替换一条，0A/0B正文及04原字节未变。静态与合成验证不保证真实AI必然遵守或来源实例已采用。本次仅本地维护，未暂存、Commit、通知、发布或恢复自动化。

## 2026-10-25：补齐中央登记脱离正式链后的有限接任恢复

- 正常材料缺漏与“中央已获授权换任、正式链未接入”分流处理：已停止旧方不再被反复要求返回更早身份补签；非正式保全包不冒充正式候选，既有合法维护成果也不因缺链被否定。
- 新增 `Recover-CommanderAuthority.mjs`，仅在当前操作者直接确认、接收方独立核验后，在原链追加schema5当前恢复记录。严格绑定已封前序、现场现任、真实接收者，保存四类中央目标的精确字节、工作区投影和原日志；不追溯证明旧转权、不继承业务、通信、远端或自动化权限，普通schema3/4门禁保留。
- 中断可按冻结事件恢复；第三种字节不覆盖，完成封条后不回滚。撤回保留不可变结算与停止状态，新尝试须有新的直接授权及现场观察；日志丢失或旧完成凭证重放不得解锁新一代，同代后继只补完成凭证、不回放旧中央计划。
- Agency独立交叉审查补正两项遗漏：只读预检与提交共用观察阶段、就绪状态和准备时间约束，拒绝不变输入先报就绪后提交失败；04末尾故障入口区分旧方仍可合法修正的材料问题与接收方异常恢复，不再把后者引回已停止旧方。增加对应反例和原章节分流检查，不增加正常交接步骤；定点复核另发现可选时间的空值默认差异，已统一为仅省略时取当前时间，显式空值一并拒绝。
- 操作手册、04、轻量配置、机器schema、必需工具登记、规则版本及清单同步，并把合成恢复回归接入现有仓库检查入口。完整仓库检查覆盖47组恢复、99项正常直接交接、91项封条、65项准备、68项候选与231项工作流契约，全部通过；其后仅调整畸形时间参数默认值并重放6组预检边界（含新增2组），均通过，恢复用例共49组。两项P2经不同实例定点复核关闭，最后的空值修正由执行者复现和验证，未再开审查轮次。公共验证不代替来源实例验收；本窗口未写入或联系来源窗口，未暂存、Commit或发布。

## 2026-10-24：同步前核验未知来源文件并明确保管责任

- 项目规则补充同步前的有界来源核验；查不到来源时，独立评估保留价值，必要文件可登记新的用途和保管责任，但不得冒认原作者或据此绕过许可、隐私及发布确认。
- 无用文件只提出带精确对象和证据的删除建议，由操作者最终决定；已知未知来源文件不再自动阻断无关工作，意外改动仍停止修改并核对。复用既有责任记录，不新增台账或后台任务；本次不发布、改写或删除存量待处置文件。

## 2026-10-24：分开提供项目排序与交接紧急度排序

- 原“一键排序”改名为“按项目排序”，保留原项目分组、总指挥优先和专项配对算法；另增“按交接紧急度排序”，将已有有效评分中3分及以上的任务置前，按分数降序排列，同分及其余任务保持原相对顺序。
- 两种排序均作用于完整清单并保存顺序，不发起查询，不修改评分或执行交接。紧急度评分由服务端读取已有结果；未知、非法、旧规则和来源变化的评分不参与优先排序，查询进行中不执行紧急度排序。中英文按钮与使用说明同步。

## 2026-10-24：卡片显示最近请求输入，修正观测与历史提示

- 评分卡片直接显示最近一次模型请求输入Token，删除卡片中的计分方法和重复时间说明；完整计分依据仍在详细报告，传统算法、十格、3/8门线和橙红样式不变。新增输入量及同次观测时间贯通分析器、隔离包装器、本地服务和历史快照。
- 经独立审查修正三处问题：原生单请求输入不再依赖窗口或累计总量才能展示；历史恢复、来源变化和刷新失败保留旧结果时，可见标为“上次查询输入”；移除未经校准的观察目标及预计到达回合，只保留已知输入、容量和实测增长。内部旧预测字段保留为空以兼容调用方，不引入替代门槛。
- 非法或缺失输入保持未知，合法0保留，缓存输入不重复相加；请求、容量与趋势统一校验输入，拒绝小数及超安全整数，避免错误容量提醒。压缩、身份切换、缺失新用量及重复旧快照不得复活过期输入。双语说明同步，54项桌面集成、63项上下文观测、293项传统评分边界和双语渲染回归通过，无页面错误及外部请求。本地运行工具已采用并通过真实页面验证；两轮独立审查与执行者后续修复的验证边界另存既有责任记录。
- 仍不能证明3分是Token成本最优点，也不把100,000或150,000 Token当作统一必须交接线。此次只涉及本地评估工具，不修改Codex、Magpie、登录、路由或远端发布。

## 2026-10-24：撤回动态压力评分，恢复传统大小与压缩次数算法

- 当前算法改为 `handoff-score-v6-traditional`：文件大小在30、50、100、200、400 MiB各增加1分，压缩次数在4、7、10、15、20次各增加1分，总分0～10。保留3分橙色建议、8分红色必须、十格及刻线；输入量、窗口占比和增长预测不再参与计分。
- 中英文报告恢复两项实际值、子分、完整分档和总分算式；旧动态结果保留且标明历史，重新查询后才采用传统算法。保留空值、编码、历史来源、失败查询及双语修复，不整文件回滚。
- 293项传统阈值与异常输入检查、44项上下文观测检查、52项桌面集成、双语渲染、记录解析及10组排序回归通过。仅正常重开本地评估工具，已有10项任务全部刷新成功，十格和3/8刻线均可见，未发现页面错误或外部请求。
- 传统阈值仍属经验规则，不能证明3分最省Token。资料研究支持独立展示最近请求输入与缓存信息，不支持把100,000或150,000 Token设为统一必须交接线；本次未实施新的Token评分。已发布ZIP未替换，Codex、Magpie、路由和登录未修改，无付费请求或远端操作。

## 2026-10-24：恢复真实任务评分条与橙红交接提示

- 修正“趋势不足即全部未知”的设计：`handoff-score-v5` 在可靠当前占比存在时给基准分，可靠趋势另加分；预测仍独立保留未知，不伪造增长。保留十格、3分橙色建议与8分红色必须，未知也显示空灰格与3/8刻线。分档和公式在中英文报告及说明中完整展示；参数未经交接成本与质量校准，不宣称最优时点。
- 修复分析器字节变化使所有历史失效的问题：同模式、同数据目录的合法历史保留原来源并标记历史及查询时间；切换模式或目录仍拒绝恢复。服务及页面仅接受0～10的整数分数，再按3/8派生等级，避免空值或异常等级产生假红色；缺失评分依据类型不冒称已有趋势。
- 新增缺趋势的评分回归，增强历史来源、异常元数据和当前评分的全链路验证；52项桌面集成、83项上下文、44项评分与双语渲染回归通过，另核对字段顺序及10组排序样例；本机10个已保存任务全部刷新成功，真实页面评分条、3/8刻线和橙红等级一致，页面错误与外部请求均为0。证据保存在本任务已有责任记录；独立审查确认核心修复。
- 仅修改本工具源码、相关说明和回归；旧发布ZIP未替换，不触及Codex、Magpie、登录或路由，不执行付费请求及远端操作。

## 2026-10-24：修复会话评估列表崩溃与中文转码损坏

- 修复未查询任务没有评分对象时直接读取 `contextPercent` 导致整个清单中断的问题；新任务、未知结果与历史快照可以混合显示，不把未知补成0分。
- 精确还原后台脚本中55行被破坏性转码的中文提示与排序表达式，保留既有逻辑改动；增加 Windows PowerShell 5.1 BOM 与替换字符检查。
- 当前压力与预测压力独立保留合法子分，总分仍需两项均可计算；报告明确未知项，把“科学评分”修正为尚未校准的工程启发评分。保留0～10、3分橙色建议与8分红色必须；补充64%对应4+4=8的边界说明，不设100,000或150,000 Token强制线。
- 虚构输入补齐压缩后六个已完成回合，修正旧测试中零增长却期待有效预测的矛盾。源码通过48项桌面集成回归（页面错误0、外部请求0）、83项上下文与评分检查及专门的双语渲染回归；这些验证不证明最优交接时点或实际节省。
- 修复只在本地源码，已发布ZIP未更新；页面修复刷新即生效，后台与分析器需仅重开本工具。未修改Codex、Magpie、路由或登录，不执行远端发布。

## 2026-10-23：改为可复算的窗口压力评分

- 本地会话评估工具采用 `handoff-score-v4`：当前输入/窗口压力和未来五回合预测压力各0～5分，按80%安全余量归一化；保留3分橙色建议、8分红色必须和十格评分条。
- 缺少当前窗口或增长样本时总分为未知，不把缺失当作低风险；20%观察点、100,000/150,000 Token不再直接加分或作为硬门槛。报告解释公式、假设、安全断点和交接收益未知项。
- 清理报告、页面和双语说明中的旧“体积+压缩”评分文案，明确文件体积与压缩次数仅作诊断；增长率不足或不为正时不伪造未来压力预测。修复 Windows PowerShell 回归脚本的 UTF-8 BOM，避免中文测试文件被按本地代码页误解析。
- 独立对抗式审查发现并修复历史“旧评分快照/旧比例快照”混淆，以及缺少累计 `total_tokens` 仍可能计算趋势的问题；补充五个精确分档边界和累计总Token缺失反例后，69项隔离分析器检查、PowerShell AST解析和桌面JavaScript语法检查通过。完整桌面网页回归仍受当前宿主 `HttpListener` 不支持阻断，未把该环境缺口写成代码通过；未修改Codex、Magpie、登录、路由或运行中的任务。

## 2026-10-22：把停止前四项检查加入总指挥统一出口

- 在 `02-总指挥核心规则.md` 增加统一停止前四项检查：目标、证据、剩余事项、停止依据。复杂任务、多部分请求和已承诺执行动作的任务，结束前必须逐项核对并在主答复报告。
- 在 `03-专项任务卡模板.md` 的共同汇报出口接入该门禁。无法核对任一项时保留未验收或待确认状态，不得写成完整完成。
- 该规则强化模型侧执行和汇报一致性，不能拦截平台崩溃、网络故障或宿主强制停止；本批不改桌面配置、不接入运行中对话、不退出或重启 Codex。
- 通过规则契约、结构、链接、空白和隐私定点检查；同步规则 manifest 与本地加载记录指纹。未执行远端写入、提交或发布。

## 2026-10-22：新增按任务启用的 CLI 验收与有限续作守卫

- 新增 [Codex 任务续执行守卫](实用小工具/Codex任务续执行守卫/README.md)：仅对明确新启动的 CLI 任务注入结束、工具前后和中断钩子。独立检查器按固定契约验收，失败且可继续时由宿主续作；完成声明或 CLI 退出零不能单独算成功。未修改用户或项目钩子配置，未接管运行中的桌面对话。
- 固定检查入口和依赖指纹，控制文件位于业务工作树之外；统一登记防止换运行目录清零预算。取消、等待人工、权限拒绝、未知验收、异常、累计时限、续作次数和无进展上限保留未验收；后台会话未回读终态时保持在途，不重放业务命令。退出再核账，后续活动须重新验收，旧成功不能覆盖取消或钩子异常。
- 自动生成隔离夹具，使用独立认证目录与本机模拟模型验证真实 CLI：错误答案以零退出的基线成立；守卫能触发后续请求并让正确答案通过独立检查，业务命令执行零次。通过已有用户层结束钩子合并及定向异常回归。该证据不代表真实业务工具链、专业质量、桌面接入或性能收益已验收；本机策略拒绝的工具试验未通过放宽权限处理。
- 更新 [TRB-010](故障排查与解决经验/05-任务没做完就结束/TRB-010-任务没做完就结束/SYS-TRB-010-任务没做完就结束.md) 的能力与适用边界。本批不扩展会话评估工具，不退出或重启 Codex，不改路由，不启动常驻服务、定时任务或历史自动化，不提交或远端发布；原队列和预算保留。

## 2026-10-22：会话评估改用输入观测，补记长任务提前收口复发

- 本地会话分析器采用 `context-observation-v2`：取消文件体积与历史压缩次数相加的综合分，按同次原生用量事件的输入及窗口展示估计，缓存输入不重复计数。文件体积与压缩次数只作诊断；缺失、非法或截断保留未知，合法零仍是零。
- 增长率要求最近六个已完成回合都有同模型、声明提供商、窗口及压缩段的有效末次观测。压缩、切换、计数回退或新用量缺失重建基线；跨段重复旧快照不能恢复旧占比。20% 仅为未校准观察点，五回合预测及容量提醒均属建议，不能代替任务断点、可恢复性与重建收益判断，不执行交接或输出强制等级。
- 桌面元数据、快照、占比条及中英文说明同步；旧分数明确标为历史规则。公开下载 ZIP 未更新，运行中旧工具不自动采用源码；本轮不改登录、路由、全局配置，不重启 Codex，不建立监控、不远端写入。
- 新增隔离指标与流式 JSONL 回归，保留既有桌面兼容、失败刷新与退出检查；独立审查发现的截断、压缩后旧快照及整回合缺用量反例均已修复并定点复核。合成验证证明读取和规则一致性，不证明真实性能提升或阈值校准。实际验证结果保存在本任务既有本地责任记录。
- [TRB-010](故障排查与解决经验/05-任务没做完就结束/TRB-010-任务没做完就结束/SYS-TRB-010-任务没做完就结束.md) 补记长任务工具未结束即收口、版本及输入错绑的复发；现有持续执行规则已覆盖，未重复增加提示词或冒称宿主硬拦截。来源业务未接管，原队列及预算保留。

## 2026-10-22.2：拒绝陈旧交接基线并纠正命名标记误判

- 交接预检现在区分具体工作区字段错误、内容哈希漂移和陈旧业务清单。`workspace` 只接受 v4 白名单字段；已确认删除、恢复说明和业务事实必须进入清单或加载记录，不能塞进工作区基线。清单内容已变化时，重基线入口返回 `INPUT_REQUIRED`，要求先在原断点更新来源事实，避免只刷新摘要后继续使用旧内容。
- 操作者称呼或窗口标题中的世代与中央 CURRENT 不一致时，只并列报告标题值、权威身份和平台绑定证据，标记为命名标记错误并继续采用 CURRENT；不得自动改代数、覆盖登记或要求重新交接。CURRENT、平台绑定或唯一写者自身冲突时仍按身份冲突暂停。
- 候选冻结前必须让 CURRENT 对齐平台任务、唯一写者、规则版本与 manifest、事实截点及实际工作区。完整预检失败不会写入半套中央终态；更新来源后重新计算摘要并整体回读，正式追加和接管仍由各自事务门禁确认。
- 同步规则版本、manifest、既有契约检查及交接工具回归。静态检查证明规则和反例已覆盖，不代表真实平台永不漏执行；本轮不接收新世代、不停止旧窗口、不执行提交、远端写入或业务恢复。

## 2026-10-22.1：修正交接正文漏更新并精简交接内规则加载

- 真实9→10交接中，工具换了机器身份，却把“唯一写者：commander-9”“控制面世代：commander-9”和旧“下一步”留在当前登记；替换器和核验器都漏认这些中文写法。新增CURRENT渲染v5，按字段重建当前身份与接续门禁，把来源完整CURRENT和队列留在事件锚定的HISTORY；v1–v4原字节算法冻结，恢复、回滚与幂等仍按原版本验证，不全局替换历史责任人。
- 文件摘要通过只能说明字节未变。准备与接收入口现在核对正式机器记录显式声明的来源世代、写者、任务ID、规则、目标/断点及已声明的远端引用和HEAD；完整记录不符即拒绝。旧指针式记录标为`NOT_DECLARED`并保留接收方独立核账；工具不猜测自然语言业务进度。失败错误细分身份冲突和镜像迁移，不降低原拒绝条件；身份标记缺失、JSON损坏或重复时返回结构化失败，不在错误出口重新解析并抛出异常。
- 1C/1D/1E在交接中只加载所需的最新完整规则，不串行启动额外0A；操作者无需选择版本。当前工具未实现按数字自动发现或恢复旧规则；旧规则只有完整已登记规则根可运行并通过现有核验时才可采用。机器参数由既有工具处理，未增加工作流或权限。
- 验证针对版本5实际渲染、中文旧字段、历史v4恢复/回滚/幂等、显式陈旧记录、旧记录兼容与规则/手册契约。静态及合成测试不代表真实项目已重新交接，也不测得Token节省；来源业务断点仍须由有权来源核实。未修改来源项目，不Commit、Push或远端写入。

## 2026-10-21.3：恢复执行时复用已验证入口与失败记录

- 在02现有压缩恢复步骤补充：复用短状态中已验证的 shell、工具入口、输出摘要方式、失败方法与累计同类失败次数；缺失、失效或环境变化时只确认受影响入口，避免恢复后重复使用已失败的方法。
- 沿用现有恢复、资源和失败停止规则，不增加逐轮探测、固定全文必读或第二套执行流程；保留可回取的错误原件，不减少必要测试、看图与权限检查。既有契约检查补相应约束，版本与manifest同步。
- 此项处理已证执行问题与恢复记录缺口，不能据此认定平台突然中断或每次压缩的底层原因。静态检查不等于真实回合已防复发；实际验证保存在既有本地任务记录。不修改来源业务，不执行部署、Commit或远端写入。

## 2026-10-21.2：接手时先查询任务标识，消除标题核对冲突

- 修正01同页“不得读取当前标题”与“查询后核对标题”的冲突；普通/专项接手复制段直接衔接10的先查询后报告要求，候选以当前运行时绑定或本轮独有消息核验。active、排序、同目录不能单独认定自身；近期列表漏项不等于目标不存在，后备工具不绕过标题与访问限制。
- 已观察到的事故是未执行查询就声称平台未提供标识；文本冲突是独立可证的可用性缺口，不能据此证明模型漏执行的内部原因。仅修现有入口与契约检查，不新增身份票据、账户扫描或接管条件；标识不可得不单独阻断普通/专项续接，真实标识不写公开文件。
- 同步手册引用元数据、规则版本与manifest。静态检查用于核对文档与必要约束，不能拦截所有真实回合，也不证明新窗口防复发效果；实际验证结果保存在既有本地任务记录。不修改来源业务，不执行远端写入。

修改前按文件/章节、问题关键词及主题检索相关历史；记录与分类方法见[06修改历史检索与留痕](总指挥工作流/第二代总指挥的工作模式/06-复盘与优化规则.md#rule-change-history)。旧条目保留原样，新条目记录一个可独立验收批次，不要求每次读取全文。

## 2026-10-21.1：厂商官方反馈强制脱敏与升级

- 主题：`身份与授权`（主）、`文档与治理`。诱因：操作者要求所有向厂商官方汇报的内容先脱敏，除常规敏感信息外，还要抹除能定位身份与位置的信息；证据必须使用地理位置或网关节点且省略会造成证据不足时，宁可少报也不硬报，不得由 AI 自行决定公开。
- 位置：`docs/SECURITY_BOUNDARY.md` 新增“厂商官方反馈脱敏（核心规则）”，列出姓名、电话、住址、邮箱、国籍、国家、地区、城市、当前实际地理位置、公网出口 IP、代理/网关节点等默认抹除字段及升级方式；根 `AGENTS.md` 的“对外故障反馈”新增对应入口并指向细则。
- 边界：只补脱敏与升级规则，不改变既有二次确认、重复检索去重、远端确认门禁、账号授权或隐私硬门禁；不新增监控、自动化、后台任务或远端权限。
- 验证：改动文件与引用逐字回读；`git diff --check`；敏感字段抽样核验；未暂存、未提交、未推送。本次不触及 00–11 编号规则，版本号与 manifest 不变。

## 2026-10-20.4：工作区测试清理保留统一路径与安全边界

- 测试创建与清理统一使用原生真实路径，并固定创建时的临时目录父路径；清理前同时核对原始测试目录身份、直接父目录和专用名称，拒绝父目录、嵌套目录、同名前缀的其他目录及错误父路径。成功提示移到清理完成之后，避免用例通过但收尾失败时仍先报整体通过。
- 仅修正测试收尾及其反例验证，不修改生命周期检查工具、不移除防误删断言，不清理真实项目工作区；本地验证与云端完整结果分别记录，不由本条代签。
- 云端该提交已输出全部质量检查通过，但整个作业含检出及收尾超过原有十分钟上限，被平台取消。将作业总时限设为十五分钟，为完整检查及收尾留出有界余量；不改变单项超时、断言、权限或检查范围，最终作业状态仍单独回读。

## 2026-10-20.3：工作区检查测试兼容临时目录别名

- 修正生命周期测试把系统临时目录默认当成规范路径的假设：建立假仓库前先解析真实路径，避免路径别名触发合理的复核提示后被误判为测试失败。普通临时目录与别名临时目录分别运行原有 27 个 Git/CLI 用例；显式别名仍须复核，不放宽检查工具或删除权限。

## 2026-10-20.2：首页入口与安装说明修正

- 中英文首页把 Windows 会话工具写成完整的 `0.2.0-dev.10` 桌面开发预览版，英文首屏先提供轻量英文导读，并补齐 ZIP 下载、目标项目路径替换和规则归属提示，减少新手误把本仓库当目标项目的风险。
- 修复 `ChatGPT-Web/README.en.md` 中侧栏脚本安装链接误指向默认聊天脚本的问题；中文页、英文页和首页相对链接、深链接锚点及双语源指纹已重新核验。
- 本批只改文档与安装入口说明，不改变脚本代码、工作流权限或远端发布流程。

## 2026-10-20.1：Worktree生命周期补齐资源去留判断

- 02沿现有登记和4K集成收口补创建、同步、任务/用途变化及交接触发，区分业务任务、聊天归档与物理资源状态；未知遗留对象保留责任方、差额和复核条件，不因未归档永久冻结，也不自动判断可删。03/09仅衔接触发与权限，04保全契约复用。
- 10允许索引指向项目已有唯一映射表；保留原集成字段及旧状态读取，补资源去留/恢复/移除回读。必要检查投影是本地输入，不新增权威台账。Git外唯一成果、可重建缓存和离线依赖按证据区分，不全量备份所有运行环境。
- 新增只读 `Inspect-WorktreeLifecycle.mjs`，明确工作区与事件输入，Git实查、负责人声明和未验证分开。27组合成Git/CLI用例通过，纳入现有仓库质量入口；版本与manifest同步，最终公共契约/质量和独立复核结果保存在既有私有记录，不由本条代签。
- 边界：不自动Fetch、修改Git配置或引用、GC、停服务或删除；候选与平台快照不增加清理权限，实际移除仍核精确对象。公共修改不代表来源项目已采用、真实恢复或清理通过；未Commit、Push、部署或广播。回退仅本批差额，保留原证据并重算指纹。
- English: Extended existing worktree records with event-triggered resource disposition, keeping task state, chat archival and physical retention independent. Reuse each project's sole registry and preservation contract. Added a read-only inspector and 27 synthetic Git/CLI cases; declarations never verify restoration, process dependencies or deletion permission. Local public changes only; no product changes, removal, commit, push, deployment or broadcast. Project adoption and live recovery remain separately verified.

## 2026-10-19：公开成果同步与首页导览整理

- 首页：中英文说明精简为用途与入口，快速开始前移，封面缩小显示，导航保持对应；更新摘要覆盖本批实际规则和检查成果。移除操作者已删除的独立交接提示词链接，保留删除结果，不恢复文件；效果预览沿用已有获准图片，无新增截图公开。
- 交接实现：纳入接收方受控工作区补正，维修证据绑定明确删除与维护范围，重建原基线并拒绝其他漂移；新意图和事务记录绑定补正结果，历史封条、旧写者和中断恢复保护保留。对应合成回归用于验证程序边界，不代签其他项目的真实交接。
- 检查衔接：仓库质量入口的两处旧断言分别同步内部助手创建边界与最新完整成果定义，保留原安全和验收要求。规则、引用、版本及交接回归按当前候选验证，首页另作宽屏/窄屏渲染核对；实际证据留本地记录，远端推送和CI结果分别回读。
- 发布范围：仅已核定的公共代码、规则、文档与明确删除；本地控制面、过程证据、私人资料及未采用的待办草稿不纳入。只同步源码，不创建Release、Tag、部署或自动化；回退须另核当前远端与权限，不改写已发布历史。

## 2026-10-19.2：最新部署覆盖相关完整成果并说明实际功能

- 主题：`验证与质量`（主）、`表达与交付`。补充2026-09-08成果连续性、2026-09-01.4/.5运行身份入口及2026-10-19.1人话输出；已有保护保留，解决“最后可靠候选”可能静默遗漏较新相关成果的口径缺口，不把来源AI的部署报告当作实际漏部署证据。
- 位置：02部署门禁定义任务范围内最终有效成果与候选缺口，01场景2D同步直接入口；PR标准4.3.1部署身份补相关工作区增量并引用04/02。04清单和指纹、原汇报契约不复制，现有契约检查补四组断言；06保留复盘，版本、手册元数据和manifest同步，不新增运行器、版本账、状态表或审批步骤。
- 边界：相关已提交、暂存、未暂存及必要未跟踪成果不能因未存档被排除，主动删除、回退和指定旧版仍有效；未落盘不称已包含，无关实验与未授权素材不自动纳入。登记/启动门禁缺口按已有权限处理，禁止绕过或静默降级；组件版本、实际运行、人工及专业验收不互代，不增加提交、存档、部署、通信、自动化或远端权限。
- 验证、限制与回退：现有契约、引用、版本/指纹、差异检查及相关边界走读，独立审查实际差额；结果留既有本地记录。公共文本检查不证明来源产品、所有使用窗口采用或实际服务/客户端加载正确；真实入口由使用项目在其授权内验证。仅撤本批差额并重算当时最新版本/指纹可回退，保留前序成果和硬门禁。
- 采用：可等待交接时检查；现有证据未证明在途产品实际漏部署或需紧急广播。已有受影响使用任务在下一次部署前按其权限核具体包含性，公共落盘不代签采用；本批不联系其他窗口。

## 2026-10-19.1：执行结果统一说明实际效果、完成边界与下一步

- 主题：`表达与交付`（主）、`文档与治理`。补充2026-10-11.6的人话输出约定，解决内部核账目录、五项外壳与复盘顺序并存的问题；不以一次实例推断所有窗口同因。
- 位置：02保留唯一用户可见输出契约，十二项改为内部核账；00/01/03/06/09引用该契约，五处版本头、manifest及现有契约检查同步。五项按信息覆盖执行，可合并段落，不强制空标题；结果先说明对原目标的实际效果及未证明部分，人话主答末尾统一给一条行动方、动作与目的明确的下一步。01仅同步开头说明，各场景明确要求的复制格式保留。
- 边界：成功、失败、部分完成与原因未知如实区分，纯问答、明确输出格式和紧急安全提示保留例外；已有授权不重复索取，交接、发布及其他强制出口字段不省略。不新增定时提醒、逐工具汇报、来源业务修改、跨窗口消息或远端写入。
- 必要一致性补缺：既有手册与配套摘要先由已验证旧正文和元数据投影同步；本批开头说明修改再由同步后的有效对投影，不覆盖其他正文。为已纳入指纹的交接补正脚本补精确LF属性，不放宽引用语义、指纹或换行检查。
- 验证与回退：现有规则契约、引用、版本/指纹与差异检查，配合典型分支语义走读及独立差额审查；实际结果保存既有本地记录，不代签所有窗口采用或模型遵从。回退只撤本批差额，保留前序成果并重算当时最新版本及指纹，普通采用按既有刷新入口执行。

## 2026-10-17.2：内部子 Agent 与独立对话的默认创建边界

- 主题：`工具与能力`（主）、`身份与授权`、`资源与成本`。诱因：操作者希望临时助手集中在当前任务内，实例记录却显示以`create_thread`另建独立对话后命名为子Agent。补充既有协作载体选择与2026-10-17.1成本规则，不把命名等同真实载体，不推断所有窗口同因。
- 位置：协作规范1.1明确已有配对优先、阶段内新增默认内部原生入口、独立对话须明确要求、内部能力缺失不静默改建；01场景五说明和5A复制入口同步，06保存复盘，版本/manifest更新。宿主仍可展示内部线程，不承诺所有客户端完全隐藏。
- 影响：新版采用者减少不必要的新独立对话；明确要求独立窗口的流程与既有配对保留。必要独立审查、权限、身份和单写者门禁不变；不迁移/归档现有任务、不联系来源、不改其他项目或客户端配置，不广播或远端写入。
- 验证与回退：现有规则契约、指纹/LF/差异检查及创建分支走读，独立审查实际差额；结果留本地。检查不代签真实UI、全体采用或节省比例。回退仅撤本批差额并同步当时最新版本/指纹，不覆盖前序成果、不自动新建或归档任务；无已证紧急安全风险，按现有交接刷新采用。

## 2026-10-17.1：质量优先的 Token 核算与子 Agent 选型边界

- 主题：`资源与成本`（主）、`工具与能力`。诱因：节省建议容易把便宜模型、短主上下文或工具输出压缩率当成整项任务收益，并假定强主模型能补足弱审查漏检。补充既有最小充分Token控制、2026-10-13.2档位映射及2026-10-16.4候选评估，不建立第二套选型体系。
- 位置：05第3节补独立验收、AI选样、实现/审查分测、子任务配置及供应商边界；第5节整合质量门、总成本、模板复用、进入上下文前的日志摘要、缓存子集核算与压缩器安全条件。06保留短复盘，五处版本头与manifest同步；没有固定型号排名、定时巡检或新必读研究报告。
- 影响：已加载新版的窗口先减少无效动作，配置变化仍受已有权限和回读约束；必要验证、独立审查、单写者、交接与高资源门禁保留。未安装工具、切换模型/供应商、修改认证、广播或远端发布；不承诺质量比例、节省幅度或所有窗口已采用。
- 验证与限制：使用现有规则契约、稳定指纹、LF/差异检查和边界走读，并由不同Agent审查实际差额；实际结果留本地记录。检查不代签模型质量、计费、第三方路由或真实工程收益，个别不可读参考不阻断独立结论。
- 回退与采用：仅撤本批差额，保留其他成果并重算版本/指纹；不回退身份或授权。当前无已证需紧急广播的风险，可按交接刷新采用；提供商能力、计费口径或验收变化时定点重核。

## 2026-10-16.5：REA 退出可用候选并保留退役兼容入口

- 主题：`工具与能力`（主）、`身份与授权`。诱因：操作者要求规避可选工具的账号审核不确定性。沿2026-10-13登记、2026-10-14风险边界及2026-10-16.2生命周期规则退役，不将网传封号写成已证因果，不将头像等同实际模型路由。
- 位置：外部工具通讯录移除活跃EXT-004行并保留不可复用退役编号；REA中英说明、调用及维护入口改为停用提示；双语首页撤推荐。契约改验无活跃候选、无首页推荐、旧链接不诱导调用、未安装与账号风险不冒充已核；其他工具的按需发现不变。
- 发布导航：中英首页补齐已完成的独立上下文交接提示词与只读任务名称定位入口；无新增获准公开截图，既有效果预览保持原样，不把规则与合成检查宣传成真实采用。
- 影响：新版读取者不再推荐、安装或调用REA；明确必用任务只暂停依赖项，独立任务继续。历史与旧链接保留，不等于全机卸载、所有旧窗口更新或账号风险消失。无广播、认证/代理调整、安装/卸载、其他项目写入、Commit或远端发布。
- 验证：轻量契约、版本/manifest、双语来源摘要与限定差额审查；本地记录保存实际结果。回退只撤本批差额、保留并发成果并重算版本/指纹，不自动恢复使用许可；重新引入另核证据与授权。

## 2026-10-16.4：候选能力评估由AI准备案例并有限收口

- 主题：`工具与能力`（主）、`文档与治理`。诱因：接入评估虽要求试用，却可能停在要求操作者提供真实实例，增加新手负担并使研究长期搁置。复用`.2`接入路线和`.3`维护/使用分域，不新增场景或试验系统。
- 在[共同规范1.3](引用的外部工具/外部工具自动对接规范.md#integration-choice)补AI选样、独立预期、预算和退出责任，模板第5节仅引用并补采用决定。无案例不阻断独立评估；不适配候选可有据不采用，安装和共享配置仍核精确权限。
- 分开资料、合成实测及真实验证；样例不能证明自动触发、跨项目兼容、专业效果或成本收益。每批有限收口，缺口只限制依赖动作，不新增后台任务或无限等待。
- 验证：限定差额审查、规则分支走读及现有轻量检查；合成方法试验另留本地证据，不等同插件安装或真实工程验收。不改其他项目、身份或唯一写者，不广播、Commit或远端写入。回退仅撤销本批差额并按当时最新状态重算版本及指纹，不覆盖既有成果。

## 2026-10-16.3：公共工程维护与项目使用分域

- 主题：`身份与授权`（主）、`文档与治理`、`工具与能力`。诱因：公共工程同时被各项目引用，原有唯一写者边界已存在，但通用“总指挥”、修改历史义务及工具模板负责人可能混淆维护方与使用方；这是文本适用范围风险，不宣称已发生越权。
- 补充2026-10-16.2：00第3节明确公共规范维护、通用执行、项目实例和共享安装的责任；06第6节限定公共维护义务；工具共同规范1.3按实际对象选择历史记录，接入模板明确公共登记用途。共享规范不共享项目状态、预算、授权或中央写权，本工程AGENTS不自动推广给其他工程。
- 保留原身份、场景、读取契约和权限，不移动目录或另建管理体系。同步版本与manifest；用既有轻量契约、引用和分支走读核验，不代签其他窗口已采用。仅本地修订，无广播、安装、其他项目写入、Commit或远端发布。
- 回退仅撤本批差额并保留前序成果；职责或写权模型变化时定点重核。暂无已证必须立即通知的在途风险，可等待交接采用；真实跨项目遵从仍未验证。

## 2026-10-16.2：修改因果留痕、按需革新与工具生命周期

- 主题：`文档与治理`（主）；`工具与能力`、`资源与成本`（辅）。诱因：维护需求要求能追溯规则原目的、判断新能力是否值得替代，以及减少无用常驻。现有06已有复杂度预算及退役机制，但定位索引将变更原因与治理方法混在一起，工具接入路线和共享进程退出边界不够具体；不据此认定当前机器存在无用进程或已获性能改善。
- 位置与决定：06“修改历史检索与留痕”明确先检索后改动、稳定主题、原因/替代/验证/失效记录；原“按需时效核验与退役”补同等验收下替代比较。相关文档定位索引把本次变更因果归CHANGELOG、通用方法归06，00短入口同步允许有据的能力改进。旧历史不批量补造，不新建台账或定期自动化。
- 工具与资源：共同规范1.3/1.4及接入模板补复用、外挂、吸收、独立、迁移候选与暂缓判断，区分宿主可见、安装、可调用、加载和运行；05第6.1/6.4/6.5将回收限定到本任务归属明确、无共享依赖且可安全停止的进程。保留原失败/停止边界；整体迁移须独立方案与精确授权，公共维护权不延伸到全机配置。
- 历史关系：补充本文件“未发布：工作流复杂度预算”、2026-10-13.8通讯录、2026-10-15.3有限等待及06既有退役机制；收紧旧“本工作流创建”的回收范围，不撤销单写者、授权或验收保护。未采用第二套革新体系、自动巡检和全机安装扫描，因已有入口足够且新增常驻/读取成本缺乏收益证据。
- 验证与限制：同步五处版本头及manifest，执行现有轻量契约、引用检查和定点分支走读，并核对实际差额。真实模型遵从、全机安装覆盖、资源释放和时间/Token收益仍未验证；本轮无安装、停进程、系统修改、真实迁移、自动化、广播、Commit或远端写入。
- 回退与采用：原环境、工具生命周期或能力覆盖证据变化时定点重核；撤回只反向处理本批差额，保留前序未提交成果、历史和未完事项。当前未见必须立即通知受影响窗口的有据运行风险，可等待交接采用；若确认共享进程正在面临误回收，按06另行判断紧急定向通知，不由本条自动发送。

## 2026-10-16.1：交接前按需刷新与更新紧急性判断

- 04复用0A/10，让已接入工作流的1C/1E在冻结候选或生成主快照前核对权威当前规则与本实例实际采用证据；必要时同轮刷新再续交接，复用未变已读正文，保留严格交接校验、专项写入边界和1D/1F独立核验。未启用的普通任务及尚未加载新版的旧窗口不冒称自动生效。
- 01同步短入口及“先核规则、再准备锁”的顺序；06要求每次公共修订区分可等待交接采用与须立即通知的有据风险，通知紧迫性不产生发送权限。本轮属于入口完善，可等待交接检查，不自动广播或修改其他项目。
- 同步既有版本头、手册引用侧车与manifest，增加静态契约并核对分支、引用及实际差额；这些检查不证明真实窗口采用、永久使用最新版或Token收益。未执行真实交接、广播、远端操作、Commit或业务恢复。

## 2026-10-16：高内存与工具服务常驻病例记录

- 新增 TRB-012，区分分页位置迁移生效、重启后内存回涨、客户端短窗增量与工具常驻；保留 CPU 瓶颈、泄漏及安全回收未证的边界，不把截图与某次日志事件强行绑定。
- 同步故障目录中英文索引；公共副本使用匿名相对阶段，私有原件、精确时间线和本机明细不公开。05/09已有所需保护，本轮不改公共执行规则或规则版本。
- 本轮仅本地记录与文档核验，不重新采样、清理进程、修改系统、恢复业务或执行远端操作。病例审查及文档检查不代签真实性能或根因修复。

## 2026-10-15.4：交接共用追加准入与主线反馈闭环

- 修复同链进度更新后预检READY、正式追加必然拒绝的差异：预检和锁内追加共用只读计划，保留来源、身份、前序、轮换、事件、时序及幂等保护；补当前证明的提示不冒充权限，也不掩盖缺参或来源错误。
- 01/04明确普通业务无需即时续签，下次交接冻结前由仍有效现任写者在原授权内完成必要证明；真实冲突继续局部停止。02复用既有下一步出口，补插话不替代主线、工作流反馈说明是否修改/依据/影响。
- 增加真实API连续生命周期与准入反例，同步手册侧车、五处版本头和manifest。仅本地公共修复，不代写来源项目、不完成其交接、不广播、Commit或远端发布；实际采用与模型遵从仍须实例证据。

## 2026-10-15.3：资源不足先行轻工作与有限等待

- 05第6节复用既有串行和异常降载，补未启动本地重步骤的独立轻工作先行、立即复查及约15分钟最多4次的有限等待；原截止、预算与授权继续有效，恢复不重置，结果未知先核账，到限保留未完。
- 区分物理可用、系统提交、工作集及本批预算；声明采样和错峰不提供全机互斥。等待依赖已有可靠低成本能力，不新增全局台账、锁服务、后台守护或自动化；09只短引用，01无需调整。
- 同步必要版本、指纹、静态契约与记录，以规则分支走读和轻量检查验证；不启动实际构建、浏览器、采样等待或压力测试，不恢复其他项目、旧Goal或自动化，不广播、安装、付费、结束他人进程、Commit或远端写入。真实性能与等待执行能力仍需项目实例证据。

## 2026-10-15.2：压缩历史载荷归属与本机文件链接

- 02恢复规则同时覆盖用户摘要和历史工具载荷；09先核实际新增入站再解析委派，不凭包装重建事件。保留真实新增的同文请求、有效未完事项和局部阻断，不新增封套、字段或台账。
- 02输出契约明确聊天交付使用经核目标的本机绝对路径链接，公开文档保留可移植链接；目录与客户端能力如实降级，路径逐字保真和读写权限不变。
- 独立只读审查后实施；06、五处版本头与manifest同步，现有轻量检查及限定差分用于本地验收。真实压缩恢复和点击效果仍待实例证据，不宣称宿主根治或错接率已下降；不广播、不改其他项目或控制身份、封条，不Commit或远端发布。

## 2026-10-15.1：1H 空白窗口独立恢复

- 重写 1H 复制提示词及操作说明：精确定位旧任务、核对历史要求与变更、建立材料清单、核实成果与权限、排除未知副作用和后台并发后续作；普通或专项任务无需 0A。
- 收紧历史读取覆盖和恢复完成范围；任务续接不单独授予中央或共享写权。02/04 同步适用边界和引用登记，手册侧车摘要同步，06 保存复盘，五处版本头与受管指纹同步。
- 本轮仅本地文档调整与检查，不启动真实恢复、不发送跨任务通知、不接管其他项目、不 Commit 或远端发布；真实平台读取和续作效果待实例验收。

## 2026-10-14：独立上下文交接提示词

- 基于 1E/1F 生成《上下文移交方提示词》和《上下文继承方提示词》，可独立用于未接入工作流的普通或专项对话；必要要求写在文件内，不依赖工作流章节、中央登记或任务 ID。
- 保留目标与未完事项、精确断点、成果与验证、权限及预算边界、文件可达性和后台进程检查；无文件工具时输出完整 Markdown，核验后直接续作范围内的低风险工作。
- 两份文件已回读，格式、独立性与关键约束检查通过；未实施真实跨对话或跨软件交接。本轮只交付独立提示词，不修改正式 1E/1F 控制面流程、不发送或创建任务。

## 2026-10-14.5：REA 封号风险两层口径与 Windows 路线分级

- REA 中英文 README 补 Windows 路线分级（只读/静态/原生 Ghidra/ASAR-Electron/Wakaru），本机未实测不称稳定；自然语言入口与既有权限边界保留。
- 新增“封号与平台审核风险”两层口径：平台误拦合法会话 与 对无权目标真违规，不写“某个提示词导致封号”；调用指南与维护记录同步，并保留开源传播责任边界。
- 场景5A独立审查将REA列为“条件性短期验证”候选，要求先明确需求、权利、维护成本与验收。本机未安装、未运行；不安装、不广播、不 Commit、不远端发布。
- 后续对抗式复核纠正两处过度表述：公开可下载不等于获准分析或转售；合法工作被误拦也可能遭遇账号限制，不能仅凭现象认定具体封禁原因。业务验证不以安装 REA 为前置，具体项目总指挥负责判断需求和绑定，共享维护者仅在确需用户级安装且权限齐备时负责准备。
- 中英文 REA 入口补“谁来准备，谁来使用”：项目总指挥先判必要性，共享维护者负责获准的用户级安装，项目总指挥负责绑定与验收；操作者不需要寻找样本或填写工具参数。
- 同步五处工作流版本头与规则刷新 manifest 的受影响指纹，避免前述工具目录和 06 记录的本地增量使精确规则核验失配；不据此宣称其他窗口已刷新。

English: Adds Windows route tiers and a two-layer ban/moderation-risk model (platform false positives on legitimate sessions vs real violations on unauthorized targets) to the REA docs, without claiming "a specific prompt causes a ban". The call guide and maintenance record are kept in sync and open-source distribution boundaries retained. A bounded independent review keeps REA as a conditional trial candidate gated on demand, rights, maintenance cost and acceptance. Not installed or run; no broadcast, commit or remote publication.

## 2026-10-14.4：刷新记录兼容与精确名称定位

- 刷新只读入口兼容既有Markdown唯一区段和同回合内存活动绑定，解决首次没有合法JSON记录的循环依赖；原JSON、事件归属、终态与快照校验保留。0A明确继续实际读取，内部载体差异不转交操作者处理；内存不得冒充持久记录。
- 新增按精确项目根/显示名称查询本机threads元数据的只读后备工具，规范化路径前缀，排除归档与歧义，匹配后仍核平台回读，不改变任务或数据库。
- 新增实际CLI/只读数据库回归，同步必要规则、五处版本头和manifest。仅本地修复；目标采用、真实压缩及宿主列表全量能力仍分别验收，无远端发布或业务恢复。

## 2026-10-14.3：压缩恢复的事件归属与刷新防重放

- 根AGENTS补最短恢复指针；02先核实际事件、当前请求/回合、终态、待交付及原截止，再恢复仍有效的计划。10和刷新包将已有读取游标绑定事件与快照，不新增账本。已结束不重读，待交付不顶替新来信，合法续接核账后可重绑当前时隙。
- 现有只读Inspector新增可选活动记录，捕获、清单、整文件、分段及交付检查均核归属；显式绑定失败不降级。普通独立读取兼容且标明未核活动；首次捕获、有限重基线和原快照检查保留，不替代来源授权、正文理解或业务验收。
- 补实际导出函数/CLI正反例及规则契约，同步五处版本头与manifest。验证仅覆盖本地受控入口；桌面构建对应上游补丁、保留标记和真实压缩恢复仍待核。本轮无客户端/全局配置修改、来源产品恢复、通信、强制压缩、Commit或远端写入。

English: Binds compaction recovery to the actual request/event, processing turn, terminal state, pending delivery and original deadline before resuming eligible plans. Existing refresh records and the read-only inspector now guard baseline capture, list/whole-file/segment reads and pending delivery against stale-event replay. Independent reads remain compatible and explicitly unguarded. Regression coverage exercises the real local CLI, not live model compaction or host interception; client deployment and retained-input evidence remain unverified. Local only, with no client/configuration changes, source-product resumption, communication or remote publication.

## 2026-10-14.2：场景零收敛为接入刷新与范围广播

- 场景零只保留0A与0B，移除重复兼容复制分支。0A只填身份与工作流路径，补齐总指挥、新专项及已接入专项的示例；“已登记”仍需核验，首次总指挥建立、专项登记及握手不被替代。
- 0B改为筛选对象减排除对象，支持任务名/ID分号混填与明确泛指；使用最新任务列表和必要登记核验，未归档有效任务去重后每批最多5个，批次收口再继续。保留默认串行、限流停止、待确认与恢复不重发，跨项目仅限操作者本次明确授权的规则通知。
- 手册导览、09广播入口、现有契约与侧车引用同步，五处版本头及manifest更新。检查与独立审查证据留既有记录；本轮仅本地配置，不实际广播、不新建任务、不远端发布，不代签目标窗口采用或平台并发效果。

English: Consolidates scenario zero into 0A (receiver-only onboarding/refresh with identity and rule-path inputs) and 0B (explicit selection minus exclusions). Resolves names/IDs and authorized role/project selectors to unique active, non-archived targets; batches at most five with acknowledgement closeout, rate-limit stops and non-duplicating recovery. Cross-project scope grants rule notification only. References, contracts, version headers and manifest are updated; live delivery, adoption and platform concurrency are not certified. Local only, with no broadcast or remote publication.

## 2026-10-14.1：跨软件专项协作的最小框架

- 增加按需加载的跨软件协作规范及启动、任务、结果/审阅和脱敏反馈模板；沿用原业务场景，不增加编号场景、中央账本或后台通信服务。
- 衔接 00/01/03/04/09 与根 AGENTS 的入口，明确外部创建、实例登记、规则读取和文件/人工文本往返；保留同应用原生流程及授权边界，不伪称平台接入或身份核验成功。
- 具体项目总指挥负责未来接入、测试与采用，公共维护者负责证据审查和规则优化。新增静态契约防止入口脱节，版本和规则 manifest 同步；实际软件运行、安全隔离与成本收益未验收。本轮仅本地框架，不安装、不创建外部任务、不远端发布。

English: Adds an on-demand transport adapter for cross-software specialists, reusing existing scenarios, task cards, permissions and state records. It covers external creation, registration, rule loading, bounded file or manual-text round trips, result review and deidentified feedback. Project commanders own future client adoption and trials; the public workflow maintainer reviews evidence and evolves common rules. Native same-app gates remain intact. No connector, watcher, external task, installation, remote publication or live-client acceptance is included.

## 2026-10-13.11：内部验证说明绑定当前业务目标

- 在 02 既有输出契约补明：先解释内部验证为什么与当前目标有关，区分假数据测试与真实业务动作、测试位置问题与产品失败、本地检查与远端要求；必要术语配当前任务解释，授权只核真实差额，不放宽安全门禁或新建审批流程。
- 06 保存最小复盘，静态契约补对应断言；五处版本头及 manifest 同步。首页和展示页沿本批已完成刷新，无新增展示成果不机械改页。实际测试、推送与远端检查结果留对应执行证据，不由本条代签。

English: The existing output contract now requires explaining how internal validation relates to the current goal, separating synthetic tests from real actions, fixture-location problems from product failures, and local checks from remote-platform requirements. Necessary terms are explained in context; existing permission and safety boundaries remain intact. The incident summary, static contract, five version headers and manifest are updated. Home and showcase pages retain the current batch refresh; actual test, push and remote-check results require separate evidence.

## 2026-10-13.10：同步候选整理与首页展示维护

- 汇总本地已完成的规则、外部工具说明、提示词与故障案例；中英文首页更新本批入口和限制，REA 仍为仅登记、未安装及未运行验收，不把跨平台程序化方案写成已实现。
- 核实会话工作台 dev.10 已有公开预发布，SHOWCASE 更正旧的本地候选措辞，保留截图时点和非稳定版限制；没有新增真实截图或发布资产。
- 02 的 4K 增加每次同步前检查中英文首页、展示入口和更新记录的要求；无新变化不机械改页，也不产生后续远端授权。契约检查补对应断言，五处版本头与 manifest 同步。
- 待发布复盘另制脱敏公开内容，保留初步判断被后续证据修正的过程；原始差异、私有计划和未确认草稿留本地。同步及 CI 的实际结果以对应提交和本地执行记录为准，不能以此条预告代签通过。

English: Consolidates completed local workflow, tool, prompt and troubleshooting changes. Bilingual home pages describe the current entries and limits; REA remains documented-only, not installed or runtime-validated, and portability/automation proposals are not presented as implemented. SHOWCASE now reflects the existing public dev.10 prerelease without adding screenshots or release assets. The 4K rule checks public-entry freshness on each sync without requiring cosmetic edits or granting future publication rights. The static contract, five version headers and manifest are synchronized. Incident summaries are deidentified while retaining the correction of earlier hypotheses; originals, private plans and an unconfirmed draft stay local. Actual push and CI results require their own recorded evidence.

## 2026-10-13.9：外部工具泛称与无提醒选择

- “外部工具”“工具通讯录”等泛称指向唯一通讯录，不要求操作者记完整名称；不提工具名时，沿已有默认门禁按目标判断，必要时查摘要、读候选并在可用与授权范围内调用。
- 中英导览取消要求操作者再发一次调用指令的措辞；简单任务跳过、同阶段复用、具体技能主动调用限制及正式刷新范围保持。没有安装、后台检索、其他窗口刷新或广播，不把规则配置冒充宿主强制执行或最低 Token 成本证明。
- 06 保存决策，五处版本头与 manifest 同步至 2026-10-13.9，既有契约补泛称、无名任务与权限边界断言。范围内验证和独立审查证据留本地记录。仅本地，未 Commit 或 Push。

English: Generic external-tool wording resolves the unique directory without requiring its full name. Goal-only tasks use the existing default gate: assess current capabilities, consult the summary when useful, and read and invoke selected tools only when available and authorized. Bilingual guidance removes the second-command requirement while preserving simple-task bypass, reuse, explicit-invocation restrictions, and formal refresh scope. Version/manifest and static contracts are synchronized. This is rule configuration, not a host interceptor, background search, installation, cross-window refresh, or proof of minimum token cost. Local only; no commit or push.

## 2026-10-13.8：外部工具通讯录与按需取用

- 外部工具入口改用“通讯录”名称；保留原物理路径与旧标题锚点，复用唯一登记表，补齐用途标签、适用场景和基本用法。中英 README 只导览，不维护平行工具名单。
- 共同规范与接入模板同步：先查摘要再读选中工具；简单任务跳过、同阶段复用和正式刷新必读范围不变。登记不默认克隆或安装，软件资源与公开说明分离，必要时在有效授权内取得最小可运行资源。
- 06 保存决策，版本头与 manifest 更新至 2026-10-13.8；现有检查增加通讯录结构及缺失/重复反例。验证与独立审查证据留本地任务记录，不代签真实窗口遵从、安装、调用或 Token 收益。仅本地，未安装、Commit、Push 或广播。

English: Renames the visible external-tool entry to a shared directory for people and AI while preserving physical paths and legacy heading anchors. The unique registry gains task tags, use cases, and starting steps; bilingual overviews do not duplicate the tool list. The common contract and template require summary-first, selected-detail reading and authorized on-demand acquisition without changing simple-task bypass, reuse, or formal refresh requirements. Public guidance stays separate from local packages and private outputs. Version/manifest and static negative fixtures are synchronized; evidence does not certify live adoption, installation, invocation, or token savings. Local only, with no installation, commit, push, or broadcast.

## 2026-10-13.7：REA 外部工具登记与按目标分流

- 新增 EXT-004：REA 的中英文入口、调用指南和维护记录，接入唯一工具目录与既有按需选择规则；状态为 DOCUMENTED_ONLY / NOT_INSTALLED，不自动安装、注册 MCP/Skill 或运行目标。
- 说明同类游戏设计先做公开资料与可观察行为研究，具体制品问题才考虑逆向；缺工具不阻断无依赖交付，显式必用不能冒充。保留目标权利、数据外发、运行副作用、Windows/IL2CPP 和发布版边界。
- 06 保存决策；版本头与 manifest 更新至 2026-10-13.7，既有契约增加登记与分流断言。检查结果留本地任务记录，不代签真实调用、跨项目采用或模型兼容。仅本地，未 Commit、Push 或广播。

English: Registers REA as EXT-004 with bilingual operator entries, an AI guide and a maintenance record, discoverable through the existing goal-based tool registry. It remains documented-only and not installed. Game-design research starts with public material and observable behavior; artifact analysis is conditional, independent work continues without REA, and an explicit REA requirement cannot be reported as satisfied by another method. Permission, data disclosure, runtime, platform and release boundaries remain separate. Version/manifest and static contracts are updated; no installation, live compatibility certification, broadcast, commit or push.

## 2026-10-13.6：协作文稿交付一致性与证据边界

- 文档评审规范升至版本 5：共享或可执行复制片段绑定可回读检查版，不检查一版却交付另一版；语言、符号和 LaTeX 检查面向实际交付文本，普通短答不强制落盘或计算哈希。
- 补明归因与验证范围：原交付缺失不能从其他文件无错确定责任；02 的验证粒度改为实际写入边界、协作并发风险和拟声明范围；共享修订核对版本漂移，不以文件计数证明内容未变。
- 06 保存通用审查结论和不采纳项；既有规则刷新契约增加四组静态断言，五处版本头与 manifest 同步至 2026-10-13.6。检查结果留既有任务记录，不代签来源事故、真实模型遵从或效率收益。仅本地，未 Commit、Push。

English: Document-review standard v5 binds shared or executable copy blocks to a readable checked edition and targets language and TeX checks at the actual delivered text. 02 now bounds validation by effective write scope, collaboration concurrency and the intended claim; the document standard clarifies attribution limits and version drift. Ordinary short answers do not require per-answer files or hashes. Four static contract checks and the existing version/manifest entries are synchronized. Local only; no commit or push. Source incidents, live-agent adherence and efficiency gains are not certified by these checks.

## 2026-10-13.5：压缩后恢复增量化与不引入新缺陷原则

- 针对来源反馈的压缩后重复核验，02 新增“上下文压缩后的恢复与增量读取（默认）”：先回读持久化最小状态，复用仍有效的身份、指纹与正文证据，只重核受影响部分；10 的压缩/恢复触发改为回读短状态与关键章节，正式交接仍全量。不把规则修订当作缓存问题或 Token 收益已被运行验证。
- 02 工作流改进候选新增第 5 条：不为修复一个缺陷引入新缺陷、不为优化局部伤害全局；改前列出受影响行为与必须保留的既有功能，改后按原失败条件、反例及受影响旧功能回归核验。
- 规则刷新契约新增对应断言；版本头与 manifest 同步至 2026-10-13.5；契约、操作者手册引用与仓库质量检查回读通过。仅本地记录，未 Commit、Push。

English: Responds to reports of repeated post-compaction verification by adding incremental recovery to 02: read minimal durable state, reuse still-valid identity, fingerprints and text evidence, and recheck affected parts. 10 separates compaction/recovery from formal handover, which retains full reading. This rule change does not certify resolution of caching behavior or measured token savings. 02 also adds a fifth improvement rule: do not fix one bug by introducing another, or optimize locally at the cost of the whole. The refresh contract and version/manifest were updated at that stage, before publication.

## 2026-10-13.4：总指挥接管铸造全新身份硬门禁

- 场景5A复核后更正早期事故判断：接收方执行过接管写入，但沿用了旧世代、旧写者和旧平台任务身份，中央未指向真实接收窗口，完成回读因此误判。专项任务依据中央解析对象，不能把误投归因于其违规。
- 01场景1D提示词、04身份登记、轻量配置第8节新增：新世代=中央世代+1且writer_id新造、平台任务ID必须为本窗口实测值，三者禁止沿用旧值；附件来源世代与中央当前世代不一致报来源冲突；中央回读仍指向旧窗口身份时报BLOCKED/INPUT_REQUIRED，不得报完成。
- 规则刷新契约新增对应断言；版本头与manifest同步至2026-10-13.4；契约、操作者手册引用与仓库质量检查回读通过。仅本地记录，未Commit、Push。

English: Scenario-5A verification corrected the initial incident assessment: the receiver did execute takeover writes but reused the old generation, writer and platform task identity, so the central pointer never moved to the receiving window. A task resolving the recipient from central state was not thereby violating the rules. 01/04/lightweight-config now require a freshly minted identity (generation+1, new writer_id, the receiver's own verified platform identity), treat an attachment-source generation mismatch as a source conflict, and forbid reporting completion while the central readback still points at the old window. The refresh contract asserts the new gates. Version headers and the manifest move to 2026-10-13.4 with checks passing. This entry records the local state at that stage; publication status is recorded separately.

## 2026-10-13.3：交接身份错误与汇报误投的初步复盘

- 初步将误投定位到中央交接链：专项任务依据中央状态解析对象，消息仍发往旧身份。后续复核确认不是完全未执行写入，而是接管写入复用了旧身份；以 2026-10-13.4 的更正为准。
- 结论与候选修复写入 06：完成汇报必附中央回读实证、专项汇报先回报解析对象、归档旧窗口前确认中央指向新世代、无本机写权必须报 INPUT_REQUIRED。本轮只记录，未改任何规则正文。
- 版本头与规则刷新 manifest 同步至 2026-10-13.3；契约、操作者手册引用与仓库质量检查回读通过。仅本地记录，未 Commit、Push。

English: The initial review located the misroute in the central handover chain: a task resolving the commander from central state still reached the outgoing identity. Subsequent verification found that takeover writes had occurred but reused the old identity; the 2026-10-13.4 correction supersedes the earlier no-write hypothesis. Initial conclusions and candidate safeguards were recorded in 06, including central readback evidence and INPUT_REQUIRED when necessary local access is unavailable. Version headers and the manifest moved to 2026-10-13.3 at that stage; publication status is recorded separately.

## 2026-10-13.2：模型建议档位制与跨模型通用执行约束

- 01 全部场景的“模型建议”和 05 场景起步表由具体型号改为快速/标准/高质量/极限四档，新增 05 2.3 档位映射表与操作者默认偏好（知识问答类快速档，其余高质量档，取更高者不降档）。
- 02 新增跨模型通用执行约束，作为默认而非死命令；换模型后重报能力清单，不继承旧模型结论。契约测试同步改为“模型建议使用中性档位”。
- 版本头与规则刷新 manifest 同步至 2026-10-13.2；契约、操作者手册引用与仓库质量检查回读通过。仅本地记录，未 Commit、Push。

English: Model suggestions in 01 and the starter table in 05 now use four neutral tiers instead of concrete model names, and 05 gains a tier mapping table with operator defaults (knowledge Q&A uses the fast tier, everything else the high-quality tier, never auto-downgraded). 02 adds cross-model execution constraints as defaults rather than rigid commands. The contract test asserts neutral tiers. Version headers and the refresh manifest move to 2026-10-13.2 with contract and repository checks passing. Local only.

## 2026-10-13.1：跨模型适配讨论结论入档

- 完整读取两个已读窗口在 DeepSeek 轮的收尾对话；共同故障模式与四指标优先级结论写入 06，候选方案（模型建议去品牌化、通用执行约束）仅登记，未改任何规则正文。
- 版本头与规则刷新 manifest 同步至 2026-10-13.1；契约检查与 git diff --check 通过。仅本地记录，未 Commit、Push。

English: The final DeepSeek rounds of the two referenced task windows were read in full. The shared failure pattern and four-metric priority conclusion are recorded in 06; candidate changes (model-neutral model advice and a generic execution constraint) are registered only, with no rule text changed. Version headers and the refresh manifest move to 2026-10-13.1 with contract checks passing. Local only, no commit or push.

## 2026-10-12.6：一次性事件限定输出门禁

- 交叉审查轮误把 1D 的加粗停旧提醒带进业务汇报；该提醒只绑定正式完成轮，来源真实但作用域错误。
- 02新增一次性事件限定输出条款：只输出一次的固定内容只在触发事件发生的那一轮输出，后续轮不因历史指令重复；1D提示词同步写明提醒的一次性边界。
- 规则刷新契约新增对应断言，版本头与manifest同步至2026-10-12.6；契约、外部入口与整仓质量检查回读通过。

English: A one-time 1D reminder leaked into a later business round. 02 now scopes one-time fixed outputs to the round in which their triggering event occurs, and the 1D prompt states the reminder's single-round boundary. The refresh contract asserts the new rule; version headers and the manifest move to 2026-10-12.6 with checks passing.

## 2026-10-12.5：交叉审查吸收与交付维护拆分

- 完整读取并审查独立交叉审查附件；故障分类、分层验证、自然语言入口和默认工具选择等已存在，不重复建设，只吸收最小增量。
- 02新增工作流改进候选与业务交付拆分：改进建议与当前业务分开，非紧急候选集中评估，验证过收益的修改限受影响文件与检查，未验证不升格规则或推广。
- 06记录附件审查结论、已覆盖项、本轮增量与不执行项；不把附件加入AGENTS.md或全局必读清单。
- 五处版本头与规则刷新manifest同步至2026-10-12.5；契约、外部入口与整仓质量检查回读通过。

English: The independent cross-review attachment was read in full and audited. Existing mechanisms were reused; the minimal increment adds a delivery/maintenance split to 02 and an audit entry to 06, without adding the attachment to global required reading. Version headers and the refresh manifest move to 2026-10-12.5 with contract checks passing.

## 2026-10-12.4：提示词复制框与默认工具选择入口

- 7份技巧提示词使用独立可复制文本框，说明留在框外；除通用第一性原理提示词外，原提示词正文仅统一换行和末尾空行。文字流程图接口保持不变。
- 精简通用提示词，将按需选择落实为触发与权限齐备后的实际使用；简单任务直接处理，同阶段复用，不全库扫描。
- 工作流常驻入口统一引用默认工具选择契约，不依赖手动粘贴；覆盖现有与未来场景，保留具体技能的主动调用、权限和停止边界。仅已启用并实际加载新版的任务生效。
- 沿既有文档契约和阅读器验证机制检查；实际模型后续遵从、其他阅读器兼容及系统剪贴板仍需单独观察。

English: Seven prompt documents now provide fenced copy blocks while preserving six original payloads and the text-flowchart interface. The shorter generic prompt and persistent workflow entries share default, scoped tool selection with actual use when trigger and permission conditions hold. Live model adherence, other readers and the system clipboard remain separately unverified.

## 2026-10-12.3：跨场景角色与技能协作及无工具降级

- 在外部工具共同规范建立所有现有与未来场景的协作契约：场景限定目标、权限和停止点，角色与Skill按需补方法，复用同一计划、证据与整体汇报。
- 分开处理可选工具缺失、方法不适配、显式必用与副作用未知；不自动安装、不绕过必要验证、不制造全局阻断。
- 升级通用第一性原理提示词并在既有接入模板与检查中补跨场景验收；没有外部工具或未启用工作流的项目也可按普通任务执行。

English: A shared contract composes existing and future workflow scenarios with optional roles and skills into one task. Missing tools, unsuitable methods, mandatory tool requests and unknown side effects have distinct scoped recovery paths. The generic prompt, onboarding template and static checks retain permissions, evidence and stop boundaries. Live behavior remains separately unverified.

## 2026-10-12.2：Matt Pocock Skills按需接入

- 新增EXT-003来源、自然语言操作者入口与安装维护说明；不复制第三方技能正文进入公共仓库。
- 安装实物与项目初始化分开，明确已有同名版本保留、按需加载、主动调用限制及权限边界；首次推荐只读解释练习。
- 本地用户环境新增22份正式技能，逐文件核对来源，保留5份已有技能；混合版本编排、宿主发现和真实项目首次使用尚未验证。

English: EXT-003 adds a source index, natural-language entry and maintenance boundaries for Matt Pocock Skills. Installation is separate from project setup. Twenty-two new stable skills were verified in the authorized user environment; five existing skills were retained. Host discovery, mixed-version orchestration and first live project use remain unverified. No remote publication.

## 2026-10-12.1：外部工具按需选择与渐进解释

- 统一以目标、阶段和实际能力缺口选择工具，同阶段复用有效读取证据；简单任务不扫描工具库，失效只定点重核，重叠方法去重。
- 自然语言即可开始；保留具体工具的主动调用、安装和权限边界。解释按需展开，回答学习问题后回到原任务，不要求记命令或新建学习档案。
- 在既有接入模板补适用/排除、复用与验收条件；复用既有检查覆盖关键文档契约，不新增工具、台账、自动化或固定人工步骤。
- 本地文档与契约检查；真实窗口选择、恢复行为和Token收益仍待观察，未安装新工具、Commit或发布。

English: External tools share goal- and capability-based routing, valid evidence reuse, overlap reduction and targeted rechecks. Natural-language requests and progressive explanations retain invocation and permission boundaries and return to unfinished work. Existing templates and document checks cover the contract; live model behavior and cost benefits remain unverified. No new tool installation, commit or publication.

## 2026-10-11.8：规则刷新读取计划与提前收口约束

- 规则检查工具按当前文件生成必要正文清单及Unicode长度，保持“未证明已读”语义；未使用实现仍按需加载。
- 0A要求保存实际读取范围与下一偏移，压缩后恢复；没有真实停止条件不得以正文未读完收口。
- 成功、未完成和受阻均使用人话正文，技术字段放在执行细节；补充实物计划覆盖与契约检查。
- 仅本地修改，不联系来源窗口、不修改来源项目、不提交或发布；真实窗口重新采用与模型遵从待观察。

English: Rule inspection now emits the required text plan and Unicode lengths without attesting Agent reading. Refresh retains reading ranges and cursors across compaction and cannot close on unread text alone. Human-readable reporting covers every outcome. Local validation only; live adoption and model compliance remain unverified.

## 2026-10-11.7：普通任务交接忽略操作者人工标题

- 修复普通/专项任务接手时把新窗口人工标题、名称或数字后缀与交接材料编号不一致误判为身份冲突的问题。
- 场景 1F 现在只依据主快照的任务类型、范围和当前可核验事实；平台实际任务 ID 只用于运行时定位和首次回执，不参与身份、授权或交接成败判断。
- 普通交接输出同步使用五项人话外壳，详细字段放入“执行细节”，并增加标题干扰回归检查。

English: Ordinary and special-task handoff no longer treats an operator-assigned window title or numeric suffix as an identity conflict. Scene 1F uses the handoff snapshot, scope and current evidence; the platform task ID is only for runtime routing and the first receipt. Human-readable five-item output and a regression check cover the fix.

## 2026-10-11.6：统一执行型任务的人话输出与技术细节分层

- 所有执行型场景统一先输出四项人话：执行结果、未完成内容、阻断项及原因、下一步操作建议；没有内容时明确写“无”。
- 第五项固定为“执行细节”，用于放验证依据、错误、恢复条件和必要的规则字段，避免 manifest、哈希、状态码和内部登记信息干扰主答复。
- 更新总览、操作者手册、核心规则、专项任务、交接、自动化授权、状态索引、刷新回执和契约检查；普通问答不强行套用完整模板。

English: All execution scenarios now use a human-readable five-item shell: result, unfinished work, blockers and reasons, next action, then execution details. Technical evidence and internal fields stay in the final detail section. Local workflow rules and contract checks only; no remote writes, cross-window messaging or source-project changes.

## 2026-10-11.4：在途调整方向的请求合并与局部取消门禁

- 明确客户端“调整方向”按中途 steering 输入处理：增补、纠正和细化默认并入原活跃请求；只有明确指向的取消/替代才局部终止对应项；提问处理后回到原执行账。
- 要求 steering 后重新核对原请求项与新增项的动作、证据和状态，最终汇报逐项列出完成、阻断、取消或替代，避免专项任务只处理插话内容后提前结束或漏报原任务。
- 增加增补、局部取消、状态询问三类离线契约回归；仅修改本地规则与检查，不提交、远端写入、跨窗口联络或修改来源项目。

English: In-flight “adjust direction” input is now treated as steering: additions, corrections and refinements merge into the active request by default; only explicit targeted cancellation or replacement stops the affected item; questions return to the original execution ledger. Steering requires a full item/action/evidence/status reconciliation and itemized closeout. Offline contracts cover additive, scoped cancellation and query-resume cases. Local rule and test changes only; no commit, remote write, cross-window messaging or source-project modification.

## 2026-10-11.3：交接 CURRENT 语义一致性前置门禁

- 接管事务在写入前逐个检查四个中央 CURRENT 目标的控制身份标记及已存在的世代、写者、平台任务 ID 字段，发现混合旧值时拒绝生成事务写入计划。
- 增加四目标一致性回归用例，继续保持候选生成、中央接管、封条和完成回读的阶段分离。
- 本地规则与契约修改，无 Commit、远端写入、跨窗口联络或来源项目修改。

English: Takeover planning now validates the canonical identity marker and any existing generation, writer and platform-task declarations in all four transactional CURRENT targets before writing. Mixed old/new identity text is rejected before a transaction plan is committed. A regression case covers all four targets while preserving the separation between candidate preparation, central takeover, seals and completion readback. Local rule and contract changes only; no commit, remote write, cross-window messaging or source-project changes.

## 2026-10-11.2：1C/1E准备与继任者解耦

- 明确场景1C/1E只负责整理、冻结并核验来源侧交接材料，输出“可安全交付”或具体阻断；继任者、接收窗口、候选任务 ID 和平台 ID 由操作者在后续交付阶段自行指定，未知接收方不是准备阻断。
- 接收位置可访问、实际接手、停旧确认和复现仍在操作者指定接收方后的1D/1F阶段核验；1D的真实接收身份与单写者校验不变。
- 增加无继任者准备路径的契约回归断言，防止提示词再次把接收方误作1C/1E前置条件。本地修改，无Commit、远端写入或跨窗口联络。

English: Scene 1C/1E preparation now only organizes, freezes and validates source-side handoff material. The operator chooses the successor and receiving window later; an unknown recipient is not a preparation blocker. Receiving-location access, actual takeover, old-writer stop confirmation and reproduction remain 1D/1F checks, and strict 1D identity gates are unchanged. Contract coverage guards the no-recipient preparation path. Local changes only; no commit, remote write or cross-window messaging.

## 2026-10-11.1：5A交接 CURRENT 兼容字段分层

- 接管 CURRENT 投影新增版本 3：来源规则加载记录、权限、切换状态、当前下一动作和调度阻断改用来源字段；未知字段与原队列表格保留并标明为来源历史投影，接收方状态和独立加载记录单独写入。
- 旧版本事务日志继续使用原字节渲染算法；增加字段别名、未知表格保留、旧日志恢复和渲染版本篡改回归。
- 私有布局迁移和备份登记仍需具体入口与真实布局材料，本次不把来源项目脚本升格为公共实现；不宣称真实跨窗口或跨机行为已修复。

## 2026-10-10.10：发布授权分流与连续执行

- 09统一直接执行与准备/预览的授权判断；明确的范围内Push、提交PR要求可作为执行确认，AI在写入前补齐技术参数，不因候选形成或阶段切换重复索权。
- 4A/4K、核心路由与PR准备/恢复入口复用同一规则；4K复制提示词明确同步动作及排除项，4A准备模板保留先预览路径。授权内修复不自动重置权限，实质漂移只补受影响差额。
- 保留人工通读、明确最终载荷后另确认、分次确认、团队与隐私门禁；允许且获准的Push/Draft与后续Ready/正式审查分开，提交PR不含合并、部署、标签或删除。
- 定点契约与独立审查核验规则一致性，不证明真实模型遵从、远端执行或Token收益。本地修改，无Commit、远端、来源业务或跨窗口外发。

English: Direct remote execution requests and preparation-only requests now share one authorization rule. Agents resolve technical parameters before writing and reuse valid scoped operator confirmation. Preview-specific, human-review, team and privacy gates remain; authorized push/draft progress is separate from readiness, formal review and merge permissions. Static contracts and independent review do not certify live model compliance or token savings. Local changes only.

## 2026-10-10.9：交接提交门禁与加载分层

- 生成预检、候选停旧建议与正式提交共享私有存储检查；不合规布局提前报告输入缺口，私有索引、运行日志与历史证据保护不放宽。
- 新事务工作区投影只容纳四目标的精确旧/新字节，完整证据摘要绑定不可变direct intent，拒绝日志篡改及删除；保留非事务内容、Git索引、原作用域及规则核验，完成封条绑定实际完成态。旧intent/日志沿原严格算法，不补签；旧读取器不识别新字段时暂停切换并更新，中断恢复、回滚和幂等保持。
- 轻量角色恢复入口明示规范字段；普通刷新保留全部完整性核验与规则正文，未使用实现源码按需补读安全依赖，旧全文模式兼容。
- 失败汇报区分材料准备、登记完成和行动方；仅正式完成后显示新任务提醒。隔离回归与独立审查不代签真实来源迁移、跨机器效果、模型遵从或Token收益。仅本地修改，无Commit、远端或跨窗口外发。

English: Preparation, candidate stop recommendations and takeover share the private-storage gate. Versioned workspace projection accepts only exact planned control transitions while preserving unrelated evidence, the Git index, the original scope and historical journal semantics. Completion seals bind the verified final workspace. Rule text and full integrity checks remain required; unused implementation text is deferred until its execution or safety dependencies require it. Failure reports separate material readiness, registration and the recovery owner. Synthetic validation does not certify real project migration, model compliance, cross-machine effects or token savings. Local changes only.

## 2026-10-10.8：单向同步与人工验收衔接

- 场景入口接入既有交付完整性和复现标准：对应本地认可成果、候选与必要资源，远端到本地按目的分开报告代码同步、运行采用和效果验收；仅源码同步不强制启动。
- Checks按Push前、Push后及Ready/合并门禁分别核验，避免等待尚不存在的未来Head检查；未知、失败与旧检查不代签通过，团队及远端最终确认保持。
- PR主规范与模板提供最小人工验收单，保留准备步骤和明确失败条件；CI引用精确Head实时入口、异常及未覆盖范围，不复述日志，不代签成员复现。
- 既有契约与离线Git/自有进程fixture覆盖原风险条件，独立审查与具体验证结果保存在既有私有记录。没有旧事故原件，不归因历史故障，不承诺跨机器完全一致或Token收益；只做本地修改，不提交、发布、联络或恢复自动化。

English: Sync entries now use the existing delivery completeness and reproduction contracts. Accepted local results must map to the candidate and available resources; code inclusion, actual runtime adoption and effect acceptance remain separate and purpose-dependent. Checks follow pre-push, exact-head post-push and readiness/merge gates without waiting for nonexistent future checks. PRs provide actionable manual acceptance steps and reference CI evidence instead of copying logs. Offline Git/process fixtures and independent review cover scoped regressions, not real cross-machine acceptance, historical causation or measured token savings. Local changes only; no commit, publication, cross-task messaging or automation restart.

## 2026-10-10.7：交接生成与接管读取精简

- 快照副链接从已核来源与规范机器记录派生，统一分隔符；未封存的契约指针标注读取前核验，缺必要源在追加封条前拒绝。生成的完整验证命令带可选`--summary`，底层核验、全部错误、退出码和旧完整输出保持。
- 新接管事务显式记录CURRENT渲染版本，清理旧准备状态并区分来源断点和旧加载记录；无版本历史日志继续旧字节算法，恢复、回滚及幂等回读不放宽。新加载记录仍由接收方独立建立。
- 已有直接停旧及转权确认时使用接管入口内部组合核验，不再预跑一遍相同组合；CURRENT定点读取、同实例不变角色加载证据复用，新实例独立加载。锁内前后复核、授权、成果保全及完成门禁保持。
- 合成回归与独立审查证据保存在既有私有工作项；覆盖历史日志、失败路径、并发、中断、旧入口和规则引用。未来真实交接耗时与Token收益待实测，不承诺零Bug。本地修改，不提交、不发布、不恢复自动化；既有发布隐私限制保留。

English: Snapshot links now derive from verified sources and the bound inventory; unsealed contract pointers require verification before reading. Generated verification commands use optional `--summary`, retaining full checks, errors, readiness fields, exit codes and the original full-output CLI. New takeover journals version CURRENT rendering while historical journals retain their original byte transformation for recovery, rollback and retries. A confirmed direct takeover uses its internal candidate checks; CURRENT is read first, and unchanged loading evidence may be reused within the same instance. New instances still load independently. Identity, authorization, locks, preservation and completion readback remain required. Synthetic regressions and independent review cover compatibility and failure paths; real handoff time and token savings remain unmeasured. Local only: no commit, publication or automation restart; existing publication privacy restrictions remain.

## 2026-10-10.6：交接未提交成果展示口径

- 修正生成器把必要未跟踪文件误称为未提交测试的展示文字；明确已跟踪但未提交的代码、配置和测试仍按规范机器保留清单恢复。读写、schema与授权门禁不变。
- 成品回读须逐项核当前机器记录、加载记录及契约链接，混合路径分隔符不得留下旧候选入口；历史原件保留，不覆盖。
- 定点生成器、规则契约与引用检查；宿主遵从未实测，全仓质量另有发布隐私限制，不能冒称通过。

## 2026-10-10.5：交接身份分流与阶段状态核账

- 场景1C区分已证实普通/专项身份与工具不可用导致的核验未完成；后者只报告受影响动作和恢复条件，不引导误换场景，不放宽中央身份或唯一写者验证。
- 10补阶段收口状态核账：按字段所有权更新中央清单、进度视图和索引并回读；业务摘要陈旧与身份有效性分开判断，冻结来源保持不可变，新候选必须重建并完整预检。
- 增加两项文本契约反例检查；本项目登记恢复、必要未提交成果及正式材料的实际验证留私有交接记录。未验证未来模型遵从或宿主工具故障根治，不提交、不发布、不通知。
- English: Scenario 1C now distinguishes verified non-commander identity from an incomplete lookup caused by unavailable tools. Stage closeout reconciles existing central records by field ownership and reads them back, while preserving frozen sources and all identity and permission gates. Text contracts do not prove enforcement by the host or future model behavior. No commit, remote publication, or cross-task notification is included.

## 2026-10-10.4：阶段收口与预算边界

- 采纳跨项目场景 5A 的最小公共层建议：阶段性收口不自动触发新预算或新授权请求，只有周期/预算到限、范围/权限/风险变化、明确停止条件或新增高风险依赖时才生成候选。
- 项目专属的 R25 数字、矩阵和停止账保留在来源项目规则，不写入公共工作流。
- 增加预算边界合成回归测试；本轮未向来源回传，未执行远端写入。
## 2026-10-10.3：跨任务入站的可见收件反馈

- 针对执行途中收到跨任务消息但操作者看不到任何 UI 反馈的样本，新增下一次可见文本优先报告“已收到/当前状态/处理计划”的硬门禁。
- 新增 operator_feedback_status、HOST_NO_VISIBLE_TURN/UNKNOWN 和缺失反馈的 OUTPUT_UNVERIFIED/BLOCKED 出口；来源无需回执不再免除本窗口可见反馈。
- 增加排队、业务结果抢先、宿主无可见回合和无事件的合成回归测试；本轮不修改来源项目、不发送跨窗口消息、不执行远端写入。
## 2026-10-10.2：跨任务汇报的信息保真

- 针对近期专项任务与总指挥窗口的只读样本，补足跨任务实质汇报契约：逐项映射原始要求、状态、结果、证据、未证明范围和下一行动方，保留工程参数与测试边界，区分事实、推断、建议和待确认。
- 增加长载荷的 `part i/n` 完整性要求，以及 `REPORT_INCOMPLETE / INPUT_REQUIRED` 缺项出口；同步 02、09、10、轻量配置和规则清单。
- 新增工作流契约与合成反例验证；本轮只做本地规则和记录修改，不提交、不推送、不发远端评论、不跨窗口通知。

## 2026-10-10.1：当前请求优先与错投输出诊断门禁

- 记录普通新用户回合把上一轮远端同步结论错投到“跨任务窗口的对话”请求的事实、证据边界和分层根因；不能把网络或压缩写成已证实唯一原因。
- 在 02/09 增加当前请求优先、旧主答复隔离和 OUTPUT_MISROUTED / OUTPUT_UNVERIFIED / UNKNOWN 收口；压缩恢复保留原目标、队列、断点和未完成项，并重新核对可能产生副作用的计划。
- 按独立对抗审查撤回无法连接宿主当前消息、工具事件和最终出口的伪检查器；新增合成反例只验证规则契约，不宣称宿主运行时拦截。
- 已检索并去重官方 Codex 既有反馈，当前仅形成补充草稿；本轮不发表评论、Issue、PR、提交、推送或跨窗口通知。

## 2026-10-09.9：执行型指令的人话结果摘要

- 统一要求读取、刷新、修改、测试、交接、回执等执行型指令先在主答复说明结果状态、执行效果或失败原因、下一步最推荐建议及行动方。
- 同步总览、核心规则、操作者手册、风险分级和复盘记录；保留场景 2、交接、发布门禁的强制技术出口，纯聊天问答不机械套用状态模板。
- 本地验证通过；未提交、未发布、未远端写入或跨窗口通知。

## 2026-10-09.8：明文输出直接交付

- 增加用户可见输出契约：提示词和操作者指令明文要求的解释、报告、列项或交付内容，必须进入主答复正文，不能埋在执行细节、工具卡片、附件或受控记录中。
- 约束主答复与执行证据的分工；未完成、待确认或受阻的输出必须在主答复直接标明状态、原因、影响和恢复条件，不要求泄露内部推理或完整机器日志。
- 同步操作者手册与规则版本，保留本地验证边界；本轮不提交、不发布、不通知。

## 2026-10-09.7：PR审阅结论的证据与边界

- 修正Comment、Request changes、Approve的选择条件，将审阅认可与完整合并门禁分开；有据必修明确要求修改，未审完不强判，合法批准可附非阻断建议。
- 同步单PR提示词、正式复审与正文编辑边界、静态契约、版本和规则清单；保留单条正文、现有授权及完整合并门禁。只读载荷工具不代替语义判断。
- 本地验证和独立审查不代签模型遵从或远端实测；不提交、不发布、不通知。

## 2026-10-09.6：PR审阅交付聚合

- 新Review默认由一条完整正文承载本轮意见及精确定位，区分一次API调用与多条独立线程；例外数量、用途及依据纳入最终预览。作者已有讨论、合法团队行内流程和新Head复审保持。
- 增加只读PR载荷检查及原结构/例外/CLI回归，接入仓库质量；同步PR主规范、单PR提示词、09入口、版本和规则清单。结果未知先回读，不因本地验证报错重放发布。
- 本地规则与工具验证不代签模型遵从或平台拦截；本轮不改来源产品或远端评论，不提交、不发布、不通知。

## 2026-10-09.5：本批收口核验与注释同步

- 核对本批已授权的自动验证反馈、零返旧接管、唯一主快照与最终汇报修复；验收记录与保存字节一致，没有本批必做功能后补。
- 更正封条工具的旧远端注释，说明已实现的v4显式受限接管；运行逻辑及旧v3要求保持。同步规则版本和清单，已交付状态回读归于既有私有主记录。
- 历史兼容续用证明、原子发布入口及通用持久远端依赖策略仍是独立未实施设计，不冒称完成或作为本批刷新前置；不新增架构、不提交、不发布、不通知。

## 2026-10-09.4：业务恢复与交接汇报出口隔离

- 接管汇报仅用于本轮切换或尚欠最终交付的接管收尾；已交付的交接不覆盖新来信及业务压缩恢复。默认四句人话摘要，技术模板按需；同步02旧章节引用及04恢复条件。
- 09现有最终出口核对当前请求、实际动作、证据与状态，要求实质判断及剩余交付；回信或采纳不能代替操作者汇报。不新增同义状态机、队列或通信探针。
- TRB-006补充脱敏复发症状、可证规则歧义及既有公开反馈差额；同步版本、manifest与契约检查。仅本地修正，静态验证不代签宿主遵从、底层根治或真实重放；不提交、不发布、不通知。

## 2026-10-09.3：普通与专项交接主快照

- 普通/专项换窗统一唯一主快照，文件名包含任务与交接目的，主快照链接必要辅助材料；同步准备/接手提示词和任务卡入口。最终明确能否安全交付、只转哪个文件及使用哪个接手场景。
- 交付前核对链接访问与必要成果恢复，材料缺口局部限制；保持旧授权不继承、普通身份、总指挥停旧及直接接管协议，不增加中央票据或封条。
- 同步版本、手册配套摘要及规则清单，增加定点契约回归。只做本地修改与验证，真实跨窗遵从及Token收益未验证；不提交、不发布、不通知。

## 2026-10-09.2：交接正常路径零返旧

- 场景1D默认一次发送附件及真实停旧、转权确认；新方核验后内部准备、提交和回读，操作者不另取票据。可选只读预检保留；末尾提醒不能代替真实停旧。
- 新旧受支持入口共用权威索引控制锁；直接接管采用schema v4、私有可恢复日志及精确字节核对。完成前不放行调度，第三方变化拒绝覆盖；无完成封条时支持保留停旧状态的受控撤销。旧链和旧意图保留，不继承旧授权。
- 同步规则、手册、清单、schema及合成交接旅程测试，覆盖重复、错目标、并发、内外根、逐写入中断与依赖限制。仅本地实施；真实跨窗口遵从和Token收益未验证，不提交、不发布、不通知。

## 2026-10-09.1：自动验证反馈与人工参与门槛

- 自动验证有未解决失败、适用必验未覆盖或证据不足时，先核对象/身份/输入/判据和失败层，给一个首选下一步及理由、预期新增证据、行动方、权限/预算差额和停止条件。
- 区分达到事前自动标准后的正式人工复核，与必要定点补证、判据校准及专业咨询；预算到限不自动加轮、部署或转人工重复已知可自动复现失败。无关失败局部隔离，硬项/样本/判据不放宽，全绿结论限已测范围。
- 测试标准2.6为主来源，同步02质量/停止出口、01生命周期及2C/2E/2G/Gen1.3提示词，版本与配套清单一致；保留交接、授权及累计资源规则。新增公共成果仅本地，不广播、不处理来源产品、不发布远端；真实模型及来源采用另核。

## 2026-10-08.11：交接判断与发布前核验收口

- 区分材料可靠度、停旧条件与正式换任；修复轻量汇报契约矛盾和重复章节号，同步引用并保留旧章节锚点。操作者手册继续只保留人类正文，机器引用配套摘要同步。
- 规则差额分类校验版本、摘要、路径与版本方向，并保护候选、工作区和恢复工具依赖；没有可信差额时仍保守重基线，不宣称已实现兼容规则续用。
- 候选组合入口在返回停旧建议前重新核对封条、票据、来源、规则和保护工作区；实际中途来源漂移反例及旧正常路径回归验证，不承诺返回后状态永不变化。
- 调整既有日志中范围与恢复章节的归属，保留原事实。稳定发布入口、显式新版本远端策略及中央事务恢复仍未实施；本轮不广播、不处理来源业务，远端发布须对最终范围明确确认。

## 2026-10-08.10

- 操作者手册移出机器引用绑定与历史范围注释，独立配置绑定手册摘要及场景入口；正文、复制提示词和原目录链接保持，校验器仅在内存恢复检查依据。
- 明确人类手册与机器维护信息分离，配置缺失、漂移、重复或历史定位异常失败；同步投影成对返回正文与配置，保留原语义、编号、目录及复制块反例。
- 仅本地修改和验证，不广播、改来源项目、执行交接设计任务包或发布远端。

## 2026-10-08.9

- 完整核对操作者手册当前场景互引，修正本地开发、独立审查和正式交接的旧编号残留，同步目录标题、排序、注册表及旧锚点兼容入口。
- 场景采用稳定语义锚点与块内引用绑定，新增默认只读引用检查及纯文本同步投影；编号仍存在但换义也拒绝，复制框与历史迁移分别核验，接入仓库质量入口。
- 保留既有交接、权限、专项范围及额度保护；验证和未覆盖项见本地维护记录。仅本地修改，未发布远端。

## 2026-10-08：在途专项与交接保护范围

- 公共2026-10-08.8：新增显式范围算法，默认旧V1全仓严格；新草稿固定无关在途目录及已封存归属证据，中央、规则、必要成果及未分类路径仍严格，索引与工作树分别绑定。准备、重基线、候选和schema同步；无关专项活文件按必要依赖改为阶段观察与动态入口，旧sources、票据和恢复记录不改签。
- 保留.7规则重基线恢复链及HEAD/tree/branch、远端、唯一写者和单次消费门。新增采样稳定性与附件落盘前工作区复核；正反范围及真实候选/轮换回归接入原质量入口。验证证据见既有本地记录；不代签来源现场，不广播、修改来源产品或执行远端写入。

## 2026-10-08：已准备轮换票据的规则重基线恢复

- 公共2026-10-08.7：封条链增加不可变 `RULE_REBASE` 恢复记录。仅旧写者仍在位、中央身份和控制面来源实时通过、待消费票据唯一匹配时可记录；旧非控制面来源若发生可读取的摘要漂移，逐项登记实际摘要，不能将其写成旧来源通过。旧票据保留，必须先续接同写者 `CURRENT_ATTESTATION`，再生成新候选与新票据。
- 本地合成测试覆盖旧票据保留、重复恢复、跳过证明、篡改和新票据续接；项目实例的正式交接仍须按当前来源、工作区、预检及候选独立回读分别验证。无产品或远端写入。

## 2026-10-08：额度保护确定性核验

- 公共2026-10-08.6：增加只读额度判定函数与标准输入CLI，统一字段方向、累计下界、重复采样、固定重置锚点一秒兼容及未知缺口；续接不初始化、不清预算、不解除其他暂停。工具纳入manifest及真实API/CLI质量回归，01引用05唯一规范。
- 历史回执证明已用与剩余方向不同，停止文案应带基线日期和两种数值；缺字段不代签，工具合成测试不证明未来模型遵从。未执行广播、来源产品、Goal恢复或远端写入。

## 2026-10-08：额度字段方向与重置边界

- 公共2026-10-08.5：05明确已用与剩余换算、额度池/窗口/重置绑定，禁止绝对差及跨重置直接相减；额度重置不清零任务预算，历史累计缺口保留未知。01补短入口和下限等号边界，契约检查同步。
- 历史停止缺原读数不能代签误判；当前工具读数与规则检查不证明历史计算或未来模型遵从。未修改来源业务、解除停止、补发广播或远端发布。

## 2026-10-08：规则刷新来源续接与有界正文读取

- 0A和普通刷新允许同一窗口复核有效权威根及完整同字节阅读记录，保留历史路径、跨窗已读、撤销和漂移拒绝边界。
- Inspect新增可选Unicode代码点分段及快照、文件摘要和下一位置，原整文件CLI/API、28项全文、严格验收和NOT_ATTESTED保持；明确正常截断继续读、真实停止条件与当前事件回执对应。
- 公共版本2026-10-08.4；真实分段及原功能回归、独立审查与自然执行未验证项保存在本地记录，未执行来源业务、广播补发或远端发布。

## 2026-10-08：工作流维护的保留行为闭环

- 将公共规则、模板和检查工具的维护契约、操作者时序、入口兼容、适用回归接入和回滚收口合并到06文档治理唯一主位置；测试手册删除两段重复义务并保留短指针与测试方法。
- 区分可复现行为故障、不能机械复现的人机流程及非行为文档修改，验证深度按实际影响确定；保留原安全与授权门禁，不增加审批层、平行账本或零回归承诺。公共版本2026-10-08.3及manifest同步，实际差异与验证保存在既有任务记录；未执行远端发布。

## 2026-10-08：停旧前轮换准备衔接修复

- 候选验证新增独立轮换结果：材料通过不等于可停旧，匹配本候选的唯一未消费票据才满足准备条件；正常缺票据只提示下一步。保留既有 API/CLI 材料状态、外部根输入分类、远端依赖与安全拒绝语义，不改封条 schema。
- 同步01D、04、轻量配置和阶段矩阵的“旧准备→候选回读→停旧→正式确认”顺序及过早停旧恢复；真实组合与正式消费回归接入质量入口，防回归做法并入已有测试规范。公共版本2026-10-08.2及manifest更新；本地验证、独立审查和未覆盖边界见既有记录，未执行远端发布或来源业务。

## 2026-10-08：发布前交接入口回归修复

- 发布审查修复 Windows 重基线工具入口与配置相对路径、公共规则根绑定、附件规则、回执与清单定位；把远端观测失败和成功读取后的基线漂移分开，已确认漂移阻断依赖远端的动作。受限候选只放宽远端观察，保留中央来源与摘要验证。
- 仓库质量检查同步手册精简后的等效语句，保留原验收语义；新增真实 CLI、跨项目模板定位和远端漂移/不可观察回归。公共版本2026-10-08.1与manifest同步；验证结果及未实测边界留既有记录，不宣称真实客户端故障根治或完成来源项目交接。

## 2026-10-07：文档查找与替换范围的可操作定位

- 文档评审唯一主规范第2节区分单行完整短句和长句/跨行/多段的双端定位，保留原标点与空格、重复消歧、明确范围包含及完整句尾；省略号仅展示中间内容，不能拼成一次查找串。约100字符为操作建议，未证实为记事本技术上限；第3节独立成稿块保持，第6节补实际改稿回读旧尾、重复与结构。
- 主规范版本3、公共2026-10-07.13及manifest同步，既有入口复用，无平行规则或操作者手册新模板；实际最小差异、静态/指纹及有限独立审查见既有私有记录，不冒称已进行记事本界面或查找长度实测。

## 2026-10-07：工作流局部修改与原有功能保留

- 复用既有按影响回归规范，补齐公共规则/模板/检查工具变更的允许改变与必须保留行为、共享依赖、原入口能力继承和真实调用兼容验证；02只设短指针。范围外字节稳定与共享依赖行为保持分开判断，不承诺绝无回归，不要求每消息全库测试。
- 候选验证增加仓库内中央 API/CLI 正常路径，保留外部根与原安全反例。实际验证、有限独立审查及未覆盖范围见既有私有记录；公共版本2026-10-07.12与manifest同步，无来源业务、身份/CURRENT或远端写入。

## 2026-10-07：外部中央根候选验证接口修复

- 候选组合验证器新增可选 externalControlPlaneRoot API 参数及 --external-control-plane-root=<root> CLI 透传；缺少、空或空白参数保留 INPUT_REQUIRED，不把当前目录当外部根。原来源、身份、规则、工作区、阶段及远端门禁保持。
- 定向验证采用仓库忽略区内完全虚构夹具，修前真实复现接口遗漏；修后 API/CLI 正反例、静态契约及独立审查结果见既有私有记录。公共版本2026-10-07.11及manifest同步，不替来源生成封条或执行交接，不写来源中央、产品或远端。

## 2026-10-07：文档范围引用与无星号说明

- 文档评审规范补齐真实章节标题及逐字首尾引用、唯一定位和范围包含边界，不能以开头或省略号代替完整范围；最新正文不可读时不编造引文。
- 说明标签改普通文本，保留标题层级和独立text复制块；02同步自然语言无星号加粗/强调，代码、数学及明确保真原文保持。主规范版本2、公共2026-10-07.10及manifest同步；静态检查与回传见既有记录，未实测宿主显示或执行远端写入。

## 2026-10-07：文档评审显示与复制正文分层

- 新增唯一文档评审规范：只列需改项，沿原文组织，清晰标题与独立text成稿块，通俗专业表达及每轮去重精简；保留全文核对、统计/时长口径、作者风格、必要限制和待续证据。
- 根AGENTS、00/02、06和语义索引按需引用，修正文档建议字母标识与数字阅读顺序、复盘数量与审稿数量的边界。公共版本2026-10-07.9，manifest及规范LF属性同步。
- 实际静态与双方核验见06和私有记录；未宣称宿主复制、字号或剪贴板已实测，未改来源文件、广播、Commit或远端发布。

## 2026-10-07：跨任务旧答复复发取证

- 完整新来信已被读取，压缩后却回答旧问题且漏回执；后续同事件恢复发送仍不能证明根治。脱敏事件追加至TRB-006，不套用旧HTTP空输出样本或把压缩先后当唯一因果。
- 独立计划反证确认09与协作规范已有对应门禁，来源也曾实际读取；不叠加同义协议、不把未广播当唯一解释。只补案例与06记录，公共版本2026-10-07.8及manifest同步。
- 实际静态检查和独立产物审查见06与私有记录；宿主级原因仍待证据。未改来源业务、宿主或配置，未重复投递、广播、Commit或远端发布。

## 2026-10-07：场景1F首轮一次性ID汇报

- 普通/专项任务接手首轮报告接手结果、阻断及处理建议，并报告当前平台实际任务ID；同窗口同次接手只一次，后续推进、补缺重验和压缩不重复。ID不可取得写UNKNOWN及原因，不单独阻断接手。
- 01场景1F复制块及预期结果同步，公共版本2026-10-07.7与manifest更新；真实多轮客户端行为未实测，未Commit或远端发布。

## 2026-10-07：场景5A原始资料共享

- 协作规范1.4要求逐项共享操作者为本工作项提供的全部附件、路径、网页链接等资料，提供原件或实际可读入口，确认必要正文已读；新增资料同步，稳定资料复用，不以作者总结替代原文。
- 01 5A模板及02/09入口同步，受限资料明示缺口和结论影响，保留隐私、访问、外发与局部停止门。公共版本2026-10-07.6，协作规范纳入规则manifest和LF属性；实际静态及独立审查见06与私有记录。未做新通信演练，未Commit或远端发布。

## 2026-10-07：Goal质量反馈与验证时机

- 两来源完整取得原附件并串行讨论、复核统一方案后实施；保留案例因果边界，不把不同运行当模式对照，不否定已有人工反馈和有效测试。
- 02补早期必要质量校准、每批证据判断和按事件请求人工；自动测试标准2.5明确按变更验证/复用、真实产物入口与代理边界。01补短指针和预排节点，暂停或等待继续时须明确继续及真实恢复证据。
- 保留预算、局部停止、专业验收及项目更严回归门，不新增固定全量或人工轮次。版本2026-10-07.5与manifest同步；实际静态和独立审查结果见06与私有记录，真实Goal运行及质量收益未验证。未Commit或远端发布。

## 2026-10-07：Agency默认适配与关键节点核验

- 先与不同实例工作流架构负责人达成方案共识，再新增共同规范2.3公共默认；已启用并加载当前规则的任务无需角色口令，新专业任务条件齐备后实际读取使用，同阶段复用、阶段变化重评、入口恢复。
- 保留简单任务跳过、明确关闭/暂停优先、项目更严限制、正式持久消费及原预算；缺角色条件只限制相关调用。启动/专项/恢复入口和中英文使用说明同步，模板保留为定制差额入口。
- 关键节点按既有第一性原理及风险审查核证据，显式提醒合并不叠轮；版本2026-10-07.4和manifest同步。实际检查/独立终审见06与私有记录，真实自动触发及收益未验证，未Commit或远端发布。

## 2026-10-07：补强Agency目录提取覆盖核验

- 共同规范分别核验上游接口和筛选后候选覆盖，保留任意深度角色，辅助文件有据排除，未知分类保留待核；沿既有记录保留覆盖依据和匹配理由。
- 跨项目验收及既有入口检查补多层路径、辅助Markdown与本地浅层安装用例；合成差集拒绝旧两层筛选，有效缓存可复用，不新增联网或安装系统。
- 规则版本2026-10-07.3，版本与manifest同步；实际静态检查和独立产物审查见06及私有记录，真实窗口行为未验证。未Commit或远端发布。

## 2026-10-07：优化手册说明与Agency角色适配

- 精简Gen1.2重复步骤，完整审阅01旁白，补齐空白操作说明并拆开长段；保留其他复制块及目标、权限、预算、停止、文件保存和平台状态核验。
- Agency明确自然语言请求先匹配完整上游目录，在实际安装权限内复用或取得角色；按实质阶段重评，支持一个AI承担多个必要职责。删除首次试验准备用户模板，保留常规与持续模式；项目专属安装门禁、独立审查和人工验收边界保持。
- 规则版本升至2026-10-07.2，既有契约新增相应目录/缓存/权限边界核对；中英文入口同步。静态验证及独立差异复审结果见本次06与本地记录，真实平台/跨窗效果未验证。未Commit或远端发布。

## 2026-10-07：Goal 准备改为详细执行规范与短目标

- Gen1 保留原四栏输入和十二栏规范骨架；准备阶段在已有文件授权内保存并回读一份详细执行规范，AI 给出含最终结果、适用验收、权限边界、预算和规范指针的短 Goal，操作者只提交短正文。
- 启动及续接核对平台实际持久目标和原始状态；分别说明首次、旧目标未完成、同目标恢复、换窗及误判完成，保留预算与历史。PLAN_ONLY 以方案验收为准，人工验收缺口只限制依赖动作；读取规范不等于完成。
- 规则版本升至 `2026-10-07.1`。九分支静态走读、96项现有契约、严格 manifest、换行属性及相关入口/链接/差异检查通过；完整仓库测试与真实平台运行未执行，不宣称解决客户端缺陷。未 Commit 或远端发布。

## 2026-10-06：拆分窗口角色与项目总指挥身份

- 修复 1B 误把“目标项目总指挥身份未核验”扩大成“整个窗口没有身份”的问题。新增 `WINDOW_ROLE`、`PROJECT_ROLE`、`CONTROL_PLANE_IDENTITY` 三字段；未知只暂停依赖中央身份的动作。规则版本升至 `2026-10-06.39`。

## 2026-10-06：Git 推送恢复并回读远端 Head

- 在有界 Git 探测成功后完成 `main` 推送；GitHub API 回读远端 Head 为 `0f5f441`，本地与 `origin/main` 对齐。独立 `ls-remote` 仍偶发空回复/连接失败，记录为读取链路残余风险。规则版本升至 `2026-10-06.37`。

## 2026-10-06：记录 Git HTTPS 链路间歇性失败

- 诊断确认本地提交和远端地址正常，GitHub API/网页可用但 Git smart HTTP 间歇性超时、空回复或连接重置；远端 `main` 未变化。补充“有界只读探测→分类失败→停止盲重试→恢复后单次 Push 并回读”的执行要求。规则版本升至 `2026-10-06.36`；本轮未执行远端写入。

## 2026-10-06：主线收口主动汇报待解决队列

- 补充“待解决队列”持久化和主动汇报门禁：跨任务反馈、临时问题、延期项和结果未知动作在进入 `COMPLETED/CANCELLED/SUPERSEDED` 前必须登记来源、优先级、状态、下一行动方、恢复条件和证据入口；本轮新增未终态事项置顶；主线汇报没有待办时也要明确写“无”。本批已将游戏开发总指挥3号额外问题列为第一项，并记录远端推送连接重置和待审查建议。规则版本升至 `2026-10-06.35`。

## 2026-10-06：远端提交前处理全部当前失败检查

- 4K 在远端动作前必须读取目标 Commit/Head 的全部 Checks 和 Actions；当前候选上的失败默认逐项分类、修复并重跑，包括只影响首页显示的质量检查。历史提交、外部平台故障或规则允许跳过的失败必须保留依据，不得关闭检查或用空提交掩盖。规则版本升至 `2026-10-06.33`。

## 2026-10-06：收紧 Goal 启动后约束与 Gen1.2 审查回执

- 明确默认约束仅可在 Goal 启动前由操作者删减，启动后不得由 AI 自行删除、放宽或改写；Gen1.2 审查改为按章节、短摘录、动作、替换文本、影响和验证输出。
- 进一步区分普通低风险本地操作与高风险、跨任务、远端等受控动作，避免把“未禁止”误读成“可以执行”。规则版本升至 `2026-10-06.32`。

## 2026-10-06：Goal 编号恢复与 EXT-002 工作流接入

- 恢复并整理 Goal 标准模板的编号，将原“排除项”和“允许操作”合并为“操作许可”，避免编辑或交接时把同一条边界拆散；Gen1.2/Gen1.3 改为按需核验外部工具与专业角色，登记、安装、激活和实际使用保持分离。
- 在 01 操作者手册加入 EXT-002：CLI-Anything 的人话入口、适用边界和交接记录要求，并增加回归检查；不把 CLI-Anything 强制加入普通 Goal。规则版本升至 2026-10-06.31。

## 2026-10-06：README 增加外部工具接入说明

- 首页中新增“外部工具接入”入口和最近更新条目，解释登记、安装、项目激活三种状态的区别，并列出 `EXT-001 Agency Agents` 与 `EXT-002 CLI-Anything` 的分工。
- 中文和英文 README 同步更新整体内容分类、仓库架构说明、导航入口与使用边界；未改变工具安装状态、项目权限或远端行为。

## 2026-10-06：登记 EXT-002 CLI-Anything

- 已完成官方资料只读研究并登记 `EXT-002`：记录 CLI-Hub 消费端、Harness 生成/验证流程、Codex 实验性接入、适用场景和安全边界。当前状态为 `DOCUMENTED_ONLY / NOT_INSTALLED`；未安装、未运行第三方命令、未写入用户目录或远端。
- 新增 `引用的外部工具/cli-anything/` 的中文入口、调用指南、维护记录和激活卡模板，并同步中英文工具索引。上游测试数量、社区 harness、Windows 兼容性和真实项目效果均保留为未验证项。规则版本升至 `2026-10-06.30`。
## 2026-10-06：Gen1 Goal 提示词精简与平台状态门禁

- 根据游戏开发总指挥 3 号的运行反馈，明确区分平台 Goal 状态与普通聊天；`BLOCKED`、`PAUSED` 或 `UNKNOWN` 时不得把普通消息当成恢复证据。
- Gen1.1 增加排除项，按目标依赖触发素材检索、旧任务收口、验收证据和细粒度记录；自动日志改为最小必要且脱敏，跨任务通信需正文明确授权并重新绑定来源。
- 额度不可读时的跳过改为必须有操作者明确许可；预算算法和平台命令以 05 为唯一主来源。规则版本升至 `2026-10-06.29`。
- 未声称真实 Goal 平台行为已修复；需后续有限运行对照验证。

## 2026-10-06：Gen1 Goal 提示词冗余与冲突审查记录

- 记录 Gen1.1/Gen1.3 与 05 的重复、默认规则与停止条件的重叠、额度策略授权歧义，以及自动化日志的脱敏缺口。
- 本轮只完成审查和主记录落盘，未修改 Goal 模板或执行规则；版本升至 `2026-10-06.28` 仅用于同步受 manifest 覆盖的审查记录。
- 待操作者确认额度默认策略后，再决定是否实施模板精简和有限真实运行对照。

## 2026-10-06：场景五来源确认状态与本地完成状态分离

- 修正“本地审查已完成、等待来源确认”却把场景状态写成 `COMPLETED` 的语义冲突。
- 09/02/04 现在要求分别记录 `local_processing_status` 与 `source_delivery_status`：发送工具成功但没有匹配来源文本时只能是 `SENT_PENDING_CONFIRMATION`；来源确认后才是 `RECEIVED_CONFIRMED`；双方要求均满足后才能登记事件 `COMPLETED`。
- 增加规则契约断言，覆盖状态分离、待确认出口和正式场景五回执字段；不改变正式交接封条的 `switch_status` 枚举。
- 版本升至 `2026-10-06.27`；未执行来源项目业务、远端写入或新的跨窗口发送。

## 2026-10-06：跨任务工具结果入站解析与回执顺序修正

- 明确 `functionCallOutput`、工具结果和 `<codex_delegation>` 载荷必须先规范化为独立 `INBOUND_EVENT`，重新绑定发送方、接收方和消息标识，不得继承上一事件的项目或结论。
- 消除“先本地反馈”和“先发送来源回执”两个第一项动作的冲突，改为 A（非空本地收件反馈）→B（首个工具动作发送回执）→C（业务处理）。
- 增加可观察状态机与收口双证据：缺少非空操作者反馈、匹配的发送结果、来源绑定或最终文本时，保持 `OUTPUT_UNVERIFIED/BLOCKED`。
- 版本升至 `2026-10-06.26`；新增契约断言覆盖来源隔离、工具结果入站和顺序门禁。静态测试不能证明宿主级 guard 已安装，真实平台故障仍保留待验证状态。

## 2026-10-06：跨窗口委派授权核验与 0A 接收门禁修正

- 明确“AI 消息不能单独证明授权”不等于“授权不能经可信委派传递”：发送方必须携带可回源的操作者原始要求、目标绑定、精确范围、排除项、失效条件和回报要求，接收方按 09 核验后在范围内执行。
- 缺少或无法回源时返回 `AUTHORIZATION_EVIDENCE_REQUIRED` 并向委派方补证，不再仅因用户未在接收窗口直接输入而一律拒绝；同账号、标题和 AI 自称仍不构成授权。
- 场景 0A 增加委派封套核验步骤，保留产品修改、远端写入、部署和再次委派等独立门禁。
- 版本升至 `2026-10-06.25`，同步 manifest 与规则正文摘要。
- 验证：规则刷新契约 93 项、严格 manifest 23/23、差异检查通过；未执行产品或远端写入。

## 2026-10-06：规则来源、双根解析、任务 ID 与刷新限流门禁

- 场景 0A 现在把规则内容自洽、规则来源权威性和项目采用记录分开；项目登记中的旧绝对路径不能再被当作“最新公共规则”。无法证明当前权威来源时返回 `SOURCE_NOT_LOCATED` 或 `STALE_SOURCE_UNCONFIRMED`，不把旧版本自洽写成成功刷新。
- 强化 manifest 双根解析：`.github/` 和 `repository_root_prefixes` 必须按 `repository_root_ref` 解析并记录实际根，不能把仓库根条目拼到规则根后误报缺失。
- 固定平台任务 ID 的 discovery 顺序；只有完成探针且明确不可用才允许 `UNKNOWN`，并保留“ID 可见性不单独决定切换状态”的分层。
- 0B 批量刷新默认串行；遇到 429、重连失败或空输出停止新增发送和盲目重试，保留待确认状态。
- 版本升至 `2026-10-06.24`，同步 manifest 与接收回执字段。已知旧 `.21`/`.6` 交接材料只能重新定位当前规则源并重基线，不能直接接管。
- 验证：规则刷新契约、全仓质量、严格 manifest 与差异检查待本轮完成；未读取来源项目代码、未执行远端写入或跨窗口实际刷新。

## 2026-10-06：交接规则世代漂移与场景 0A 分层修补

- 将公共规则源 `live_rule_epoch`、候选冻结 `rule_baseline`、项目 `project_adoption_record` 分开记录；项目登记旧指纹或待同步不再否定普通 0A 刷新。
- 为 0A/1C/1D/1E/1F 增加自动规则漂移分类：`SAME`、`NEWER_COMPATIBLE`、`AFFECTED_RECHECK`、`INCOMPATIBLE`、`UNAVAILABLE`；不要求操作者在版本之间选择，只暂停受影响阶段。
- 扩展交接封条的规则基线字段，校验候选快照路径和摘要；正式生成器对过期候选返回 `RULE_REBASE_REQUIRED`，避免旧附件被误当成当前依据。
- 更新启用声明、交接矩阵、接收回执、状态索引和场景 0A 提示词，并补充模拟漂移、快照和项目登记分层测试。
- 验证：全仓质量脚本、规则刷新契约 90 项、封条 58 项、正式准备 29 项通过；未执行来源项目业务、远端写入或真实跨窗接管。

## 2026-10-06：规则采用记录与身份控制面分层

- 规则刷新成功后，允许在已核验路径和权限范围内同步独立的规则采用记录（版本、manifest 摘要、刷新时间、结果）。
- 明确不得借规则版本同步修改总指挥、唯一写者、CURRENT、交接封条或产品配置；没有路径/权限时报告 `RULE_ADOPTION=PASS`、`PROJECT_REGISTRATION=SYNC_PENDING`。
- 正式交接前必须处理 `SYNC_PENDING`，避免继任者把旧登记版本误当成当前采用版本。

## 2026-10-06：跨任务事件可见反馈与空回合出口修正

- 将“无来源回执授权”和“无操作者可见反馈”分开：前者只禁止对外发送，不能取消本窗口收件登记。
- 要求取得处理时隙后的第一项可观察动作输出非空收件状态；最终空文本、工具卡片或平台完成标记只能进入 `OUTPUT_UNVERIFIED/BLOCKED`。
- 增加跨任务回执模拟用例，覆盖无外发授权、工具成功但无本地反馈、空白最终文本和有效双通道收口。
- 将同一硬门补入公共 `02-总指挥核心规则.md`；`AGENTS.md` 仅保留为本仓库附加护栏，不再作为跨项目约束来源。

## 2026-10-06：交接身份冲突与平台空回执处理修正

- 明确状态索引 `CURRENT` 是身份唯一权威：派生入口旧值分流为可迁移残留或真实身份冲突，操作者确认不替代身份证据。
- 增加 `thread not found`、提交失败或目标暂不可达时暂停控制面写入，恢复后重新核对，并禁止把相关性写成因果。
- 明确跨任务工具失败或空最终文本必须返回非空 `BLOCKED`/`FAILED`；未修改来源项目、产品或远端。

## 2026-10-05：交接控制面扫描的最小边界修复

- 交接脚本在进入目录前跳过两个明确受保护的目录组件；保留其他位置的递归、重复活动索引检测及历史登记验证。不按Git忽略状态或近似目录名扩大排除，不跟随目录别名。
- 新增隔离回归核对禁区未列未读、深层忽略/未跟踪及近似名称目录仍检出、联接不进入禁区；正式交接仍须独立执行1C预检。
- English: Fixed protected-directory boundaries in the handoff control-plane scan. Legal directories remain in scope, including ignored and untracked paths. Isolated tests check protected subtrees, duplicate detection, and directory aliases.
- 验证：28项交接隔离回归、全仓质量、严格manifest及diff检查通过，独立实例两轮只读审查完成，未发现扫描遗漏或新增阻断；实际合法范围扫描无重复活动索引。未生成正式交接材料、Commit或执行远端操作，正式交接仍需1C预检。

## 2026-10-05：Goal到限后继续的操作入口

- 01 Gen1.3补充正常恢复、到限后有界续跑与再次到限的三步流程及准备提示词，通常不用重写整份Goal。05明确当前生效周期与原模板旧预算的关系，保留历史与专项累计限制，平台状态和硬限额单独核验。
- English: Added a bounded continuation procedure after a Goal work cycle reaches its limit. Each new cycle requires approval and a saved budget; historical usage and cumulative limits remain intact. Platform resume controls are checked separately.
- 验证：全仓质量检查通过；独立只读审查发现并修正“恢复沿用原预算”的旧措辞，最终定点契约与指纹复核通过。静态检查不能证明真实客户端恢复或模型持续遵守。未启动来源业务、Commit或执行远端操作。

## 2026-10-05：同应用回复预授权与操作者反馈

- 09新增操作者直接授予的同应用回复预授权：明确要求直接回执，未说明自主判断，明示无需回复及纯确认不互答；不逐消息重复询问。根AGENTS、02入口、01接入/恢复模板与10恢复记录同步。
- 始终向操作者反馈实际处理、来源回复状态与下一步；实际发送、来源确认和业务完成分开。来源须由可信宿主事件定位，预授权不覆盖新增业务、远端、敏感载荷或第三方联系；通信缺口局部处理。
- English: Added reusable user authorization for replies to incoming tasks within the same app. Explicit requests receive a reply; unspecified requests are assessed for value. Every event still produces an operator-facing report. Business permissions, sensitive data, and external communication remain separately controlled.
- 验证：两轮独立只读审查定位并修正逐消息许可、失效及纯确认互答冲突；全仓质量检查通过，末次场景五修正再核相关契约与指纹。静态检查不能证明模型持续遵守；未向其他窗口广播、Commit或执行远端操作，真实跨窗恢复尚未测试。

## 2026-10-05：Goal高资源授权说明与范围内复用

- 01明确常规本地授权不包含高资源运行；Gen1.2由AI提前准备必要的有界授权候选，并给出模板版本、项目填充与实质改动说明。待确认草稿不冒充有效授权，验收附录按需提供。
- 09维护已有有效授权的复用与差额确认，05同步引用；阶段、批次编号或脚本名称变化本身不重新索权。实际范围、资源风险、剩余专项限额及项目逐次确认要求仍核验，不将单次授权扩大为整个Goal许可。
- English: Clarified that routine local permission excludes resource-intensive runs. Review prepares bounded permission candidates and identifies substantive template changes. Valid permissions are reused within scope; project-specific confirmations and resource limits remain in force.
- 验证：两轮独立只读审查关闭候选问题，最新全仓质量、72项规则契约、23项严格manifest及24项LF检查通过。文本契约不能证明真实运行不再提问；未运行来源业务或测量长任务中断率，未Commit或执行远端操作。

## 2026-10-05：复杂指令提前澄清与自主选择

- 02新增启动前必要只读预检，集中当前可预见的必问事项；已有事实/权限及低风险可回滚选择由AI解决，没有必问项不再索取开始确认。01 Goal正文与审查提示同步，09规定有依据的选项标“（推荐）”并说明取舍。
- 项目精确授权、远端最终载荷、费用和专业验收等门禁保留；运行中新问题只处理差额，未答复不阻断无关已授权工作。推荐、沉默与跳过不产生授权，不承诺未来无中断。
- English: Added scoped preflight checks and grouped known questions before long-task execution. AI resolves authorized low-risk choices and labels supported recommendations; later discoveries and final approval gates remain separate.
- 验证：两轮独立只读审查无剩余问题，新增3项文档契约及最新全仓检查通过；真实长任务中断频率尚未验证。

## 2026-10-05：Agency 普通对话持续适配

- 工具唯一README增加普通对话项目周期入口及英文对应说明；项目适配约定独立于业务绑定，按任务与风险选择少量当前角色，恢复依赖真实入口和实际正文读取，不依赖Goal或永久聊天记忆。
- 内部指南、激活卡和跨项目引用同步配置、切换、撤销、恢复与验收；共同规范仅补两层生命周期边界。关键歧义有限追问，新增角色或权限只处理差额，自换角色不代替独立审查/人工验收，质量用原主任务证据评价。
- 本批未安装角色、改全局配置或调用产品；真实跨阶段切换、跨窗恢复和质量收益未执行，不以文档检查代签。
- 验证：独立实例两轮审查及暂停边界定点复核无剩余阻断；全仓质量、双语、工具入口契约与受管指纹检查通过。
- English: Added optional project-wide role adaptation for ordinary chats. Project policy survives individual tasks, while task bindings retain separate permissions, budgets, and recovery evidence. No permanent-memory or accuracy guarantee is claimed.

## 2026-10-05：精简 Goal 子场景

- 删除独立的启动子场景及启动核验提示词，将必要提交说明并入Gen1.2末尾；原Gen1.4暂停恢复与交接收口改为Gen1.3。同步编号总表、前向指针及检查，手动进入Goal后粘贴正文的操作保持明确。
- English: Removed the separate launch scenario and extra verification prompt. Launch instructions now follow the review step; pause and recovery are renumbered as Gen1.3.

## 2026-10-05：Goal 启动命令与正文分离

- 根据操作者当前桌面版反馈，移除可复制Goal模板的 `/goal` 首行；启动说明改为手动输入命令、确认进入目标模式、再粘贴完整正文。审查提示也要求只返回正文，避免修改后重新加回命令。
- 截图支持命令仍在普通正文中，手动输入有效由操作者报告；未独立复现客户端触发机制，不推广为所有版本的行为。失败时不提交正文，先核对客户端入口。
- English: Keep the Goal activation command separate from the copied prompt body. Enter Goal mode first, then paste the reviewed text; client behavior may vary by version.

## 2026-10-05：Goal 准备与正式启动分步

- Gen1按填写模板、普通聊天审查与角色准备、确认并启动、暂停恢复与收口拆为四个二级子场景，嵌入审查、启动核验和收口提示词。“角色配置”兼容旧“身份赋予”，外部工具安装与调用细节仍由工具唯一入口维护。
- 准备不使用草稿授权执行业务，不安装或启动Goal；核验当前必要角色，区分候选、安装、绑定与实际加载。平台启动/暂停/恢复以实际能力及状态回读为准，不承诺恢复命令跨版本可用；旧预算和其他门禁保持有效。
- English: Split Goal preparation, review, launch, and pause/recovery into explicit steps. Optional role configuration is verified before use; draft permissions do not authorize execution during review.
- 验证：两轮独立只读审查未发现阻断，最新全仓检查通过；最后栏目名称统一后定点回读。真实客户端启动、恢复与角色续接未在本轮执行。

## 2026-10-05：交接身份与导航一致性

- 统一五份必读控制面来源，身份只登记在状态索引CURRENT，其他来源保存导航；实时封条验证新增身份结果，未核身份不再返回可交接。旧链和封条原件保留，不补造历史；缺外部根仍为输入缺口。正式准备及带新导航的直接追加均验证身份，防止摘要通过被误当整体完成。
- 新增18项身份与导航回归，包括旧入口、启用残留、重复未知状态、历史身份、封条不一致、未知平台映射及半切换；既有封条55项、正式准备25项及全仓检查通过。独立审查意见已定点关闭；静态检查不代表来源项目已修复或已核实编号映射。
- English: Added live identity and navigation checks for handoff readiness. Legacy seals remain readable, but byte integrity alone no longer establishes readiness. No historical takeover events are fabricated.

## 2026-10-05：公开反馈的证据与语言检查

- 根AGENTS的现有公开反馈规则加入发布前必做的证据、适用范围、语法、标点、文风、隐私和授权核对；无需操作者另行提醒，不新增审批层。审查不能把操作者报告冒充独立复现，也不能为润色改变技术含义。
- 验证：新增条款人工回读及差异空白检查；公开反馈另按实际发布回读核验。未验证未来任务是否始终遵守，不改变平台权限或Goal工具能力。
- English: Required evidence, scope, language, style, privacy, and authorization checks before public feedback. Operator reports must remain distinct from independently reproduced results.

## 2026-10-05：无法读取额度时的明确豁免

- Gen1增补操作者许可：无法查看额度时可跳过依赖额度读数的停止项，记录未知及无法监控；旧任务未获该许可仍按原约定。05同步真实耗尽/硬预算、时间、轮次、费用与高资源门禁，以及读数恢复时的累计未知处理。不根据登录方式假定能力或授权，不伪造额度。
- 规则版本 `2026-10-05.7`；全仓质量、65项规则契约、18项刷新回归、23项严格manifest及24项LF检查通过。静态验证不代表真实API计费或额度读取测试，本批不执行远端或付费操作。
- English: Added explicit permission to skip stop conditions that require unavailable quota readings. Unknown usage is recorded, while actual exhaustion, hard budgets, time, iterations, and spending permissions remain enforceable. Authentication mode alone does not authorize the exception; recovered readings cannot erase unknown earlier usage.

## 2026-10-05：提示词指代、语法与文档质量检查

- 完整审查01的55个复制块及其他公开提示词，修正0A省略对象、续接窗口指代、协作约定与载体迁移混用、重复词及内部契约的压缩表达；外部工具英文入口同步。权限、停止条件和验证义务保持。
- 将句子主体/动作/对象/条件、操作者角度回读及语言与规则语义复核并入06现有修改审查清单，不新建审批层。脚本只核已知文本/结构问题，不证明语法正确或模型永久遵守。
- 规则版本 `2026-10-05.6`；两轮独立语言/语义复核通过，全仓质量、64项规则契约、18项刷新回归、8份入口、23项严格manifest及24项LF检查通过。已知旧语句断言按新等义表述同步，未降低角色与权限检查。本批不启动来源业务或执行远端写入，不宣称脚本验证了全部自然语言。
- English: Reviewed public copyable prompts and clarified recipients, handoff roles, collaboration updates, and compressed internal wording. Added language and semantic checks to the existing document review checklist without adding an approval layer. Script checks do not attest natural-language correctness or future model behavior.

## 2026-10-05：Goal授权入口与工作周期预算

- Gen1以明确的常规本地授权句替换待选菜单，特殊权限仍按项目门禁；停止条件直接说明局部暂停及全停例外。旧菜单未选择不视为全选，删除授权栏目只沿用已有授权。
- 05统一周期计数：默认累计实际执行时间，暂停不清零；恢复/换窗不重置，明确批准新周期目标与预算才重算周期时间和总迭代。失败证据与同问题、重型运行、独立审查累计限制保留，平台预算/状态独立核验。04/09/10短引用与既有记录同步，不新增账本。
- 规则版本 `2026-10-05.5`；两轮独立只读审查通过，无阻断或必修问题；全仓质量、63项规则契约（含新增四类）、18项刷新回归、23项严格manifest及24项LF检查通过。真实Goal运行与计时可靠性未验证。本批不启动业务或远端写入。
- English: Replaced the permission menu with explicit scoped authorization for routine local work while preserving special gates. Clarified partial pauses and hard stops. New cycle budgets require explicit approval; recovery does not reset counters, and failed-method, heavy-run, and review limits remain cumulative. Timing, handoff records, and platform state remain distinct.

## 2026-10-05：EXT-001标准准备与节点调用

- 区分常规使用和首次试验准备，用户沿用原 Goal 业务模板；AI 保存唯一绑定并生成必要短引用，不再要求拼接长追加提示词。未启动 Goal 可准备，真实目标待启动后核验；准备不创建或恢复 Goal。
- 明确专项自身写者、中央指针、获准传递及执行者实际加载证据。准备不消费正式尝试，成本及预检角色读取仍记录；到约定节点先持久消费并回读再执行，原预算、停止与续接门保持。
- 规则版本 `2026-10-05.4`；与实际使用方两轮讨论及独立静态审查通过，无功能阻断。按审查建议将双语复制入口改为独立文本框；全仓质量、59项规则契约、18项刷新回归、8份入口、23项严格manifest及24项LF检查通过。真实首次试验、压缩后自动发现及效果收益仍待验证；本批不启动来源业务、不安装角色、不执行远端写入。
- English: Added routine-use and first-trial preparation entries. AI maintains one canonical binding and a short reference while preserving the original business Goal template. Preparation before Goal starts does not create or resume it or consume a formal attempt; costs and prior role exposure remain recorded. Specialist write ownership, authorized delivery, recipient loading evidence, and consumption at the agreed stage are explicit. Live recovery and effectiveness remain unverified.

## 2026-10-05：0A直接更新、0B项目转达与对话身份消歧

- 0A只作用于直接接收指令的AI，无论总指挥、普通任务或专项身份；已接入就更新，未接入就核对最小条件，不盘点、联系或替其他对话更新。0B仅由已核验的本项目现任总指挥向本项目全部或指定子任务转达，指定范围可只有一个专项；名称由AI核对唯一编号，不让操作者填技术表。
- 01启动/交接/续接入口区分接收对话、中央登记的现任总指挥与原/旧对话；10维护唯一定位规则，04短引用，06保存脱敏复盘。平台实际ID、逻辑写者、世代、标题分列；平台字段不可见保留UNKNOWN及原因，不用逻辑ID冒充，也不单独否定中央证据确认的身份。指代确认不自动换任、扩权或继承授权，身份缺口不否决普通规则刷新。
- 版本 `2026-10-05.3`。文档样例覆盖旧对话准备、新候选读取和接收对话消歧；PowerShell7全仓质量、59项规则契约、18项普通刷新回归、8文档入口、23项严格manifest与24项LF检查通过。独立审查发现旧0C复制块缺少新门禁，已原位修正并增加直接检查复制块的回归，定点复核关闭。未修改来源项目、未回传来源、未执行远端写入；真实接收窗口行为仍待复测。
- English: Scenario 0A updates only the conversation directly receiving the instruction, regardless of role. Scenario 0B is restricted to the verified current commander and forwards to all or selected tasks within the same project. Updated startup, handoff, and continuation prompts to distinguish the receiver, registered commander, and source conversation. Platform IDs, logical writers, generations, and titles remain separate; unavailable platform IDs are recorded as unknown without invalidating independently verified control evidence. Reference clarification neither transfers authority nor blocks an otherwise successful ordinary refresh. Three documented cases cover old, new, and receiving conversations. Repository checks, 59 contract checks, 18 local-refresh regressions, eight entry documents, 23 strict manifest entries, and 24 LF checks passed. Independent review identified a missing gate in the legacy 0C copy block; it was fixed, directly checked, and closed by focused re-review. No source-project changes, reply, or remote writes occurred. Live receiver behavior remains unverified.

## 2026-10-05：发布准备中的简单问题由AI自主处理

- 场景4K的自然语言同步请求由AI连续完成可发布成果盘点、有限修复、验证、精确暂存及分组Commit。目标、归属和权限明确、处理可逆且能验证的小问题自行决定；文档链接/换行、版本/清单同步、普通新增文件和限定检查修复不再直接升级为操作者裁决。
- 同步01/02/09与文档契约检查；保留最终远端确认，不取消测试或降低验收，不覆盖未知成果。实质产品含义、权限、隐私、不可逆或无法安全合并的问题仅暂停受影响对象；已授权写入网络报错先回读，结果未知不重复副作用。重复迁移指针按明确规则保留本地并排除，不拖住独立成果。
- 发布前发现受管文件工作区CRLF与Git检出LF不一致；按23项清单精确统一LF，并为受管脚本、外部规范及schema补齐精确换行属性，防止提交/克隆后原始字节指纹失配，不改变正文语义。
- 版本 `2026-10-05.2`；换行修正后54项规则契约、18项刷新回归、8文档入口及全仓质量复验通过，23项暂存区/工作区字节与manifest匹配、24项LF属性与实际字节检查通过。独立实例两轮定点审查通过，无实质返工项；38项可发布成果准备完成，私有资料和重复迁移指针留本地。此次整理同时包含前轮EXT-001、普通规则刷新、0A/0B、模型建议及双语入口成果；真实专项恢复/效果仍未验证，远端发布尚未执行。
- English: Scenario 4K now resolves well-scoped, reversible, verifiable preparation issues autonomously, including documentation, version/manifest synchronization, reviewed new files, and bounded test repairs. Updated 01/02/09 and the contract regression. Final remote approval, privacy, acceptance, and destructive-action gates remain in force. Unknown write outcomes are read back before any retry. Clearly excluded local items are preserved without blocking independent deliverables. Publication checks identified CRLF worktree bytes that Git would check out as LF; normalized the 23 manifest entries and pinned line endings for managed scripts, external contracts, and the schema without changing semantics. After normalization, 54 contract cases, 18 refresh cases, eight entry documents, and repository checks passed. All 23 staged entries matched worktree bytes and the manifest; all 24 managed files passed LF checks. Two rounds of independent targeted review passed with no substantive rework. The 38-file candidate excludes private materials and a duplicate migration pointer. Live role recovery and effectiveness remain unverified, and remote publication has not occurred.

## 2026-10-05：EXT-001职责覆盖、任务绑定与专项阶段调用

- 按场景5A由维护者执行、另一项目总指挥只读独立审查，原身份与写权不变；先覆盖目标、交付物、阶段及平台职责，再分开安装集合与本阶段调用。默认轻量遗漏检查，关键未知最多追问1～3项，复杂或关键风险才评估独立分析者，不把首次少量试用缩成完整需求。
- 统一任务职责、阶段加载与单次结果；确认任务职责随同一业务任务保留，明确一次试用仍受其边界约束。开始前持久消费并回读，中断/失败占一次，同次恢复不清零、不重跑。自足专项卡在授权有序计划内自主继续，暂停/撤销/人工验收及独立互审终点门优先；03/04/07/10和轻量交接入口显式续接锚点，继任者独立读正文核权。
- 补登记六个已有共享角色，保留原工作流架构师，共7个；真实文件名和来源/实物/指令摘要保留，用户根使用可移植占位符，不重新安装或改全局配置。规划、已授权实现及检查用途同步中英文入口、AI契约和通用模板；01仍只索引唯一工具README。主复盘位于角色经验文件。
- 规则版本 `2026-10-05.1`；入口8份文档及角色契约、刷新契约53项、全部23项manifest精确核验、7份TOML/文件/指令与六份来源摘要、PowerShell7全仓质量及diff检查通过。第二轮独立审查完整取得必要正文，独立重核入口、冻结manifest/snapshot及7份角色TOML摘要，R1–R4在静态契约层关闭，A–H静态情形通过，无实质返工项；双方一致收口。真实专项首次调用、模糊需求覆盖、压缩/换窗/换任恢复、阶段自主执行及原生发现尚未验证。未启动来源专项/Goal，未改来源产品，未Commit或远端写入。
- English: Separated full responsibility mapping from installation and current invocation. Persisted task responsibilities, stage loading, and individual results independently; consumed attempts are saved before execution and retained across interruptions. Specialist tasks may continue through an authorized ordered plan while honoring pause, revocation, acceptance, and review-closeout gates. Added explicit recovery pointers to task and handoff entries. Registered six existing shared roles without reinstalling them, bringing the registry to seven. Bilingual entries, internal contracts, and templates are aligned. Entry and role contracts, 53 refresh cases, all 23 pinned manifest entries, seven TOML/file/instruction checks, six source hashes, repository quality, and diff checks passed. The independent reviewer read the necessary actual documents, rechecked entries, the frozen snapshot, and seven role files, and closed R1–R4 at the static-contract level. Eight static scenarios passed with no substantive rework; both parties agreed to close the batch. Live recovery, specialist execution, and native discovery remain unverified. No source-product changes, trial start, commit, or remote writes.

## 2026-10-04：普通规则刷新采用已保存本地正文

- 实际刷新在工具目录已保存、旧清单尚未同步时失败。已将普通0A/0B与精确版本验收分开：默认完整读取并采用稳定的已保存正文，清单旧预期指纹只作维护提示；指定版本、同内容广播、正式交接/封条及发布仍严格核验，不能自动降级。
- 新增只读检查入口 `Inspect-RuleRefresh.mjs`：正文与实际摘要来自同一字节，逐文件输出可绑定同一基线，终点重核实际来源；拒绝坏清单、缺文件、重复路径、链接/越界和漂移。它不写规则/清单，不替模型声明已读，也不观察编辑器未保存缓冲。漂移最多由AI重读一次，仍变化则保留原规则。
- 普通广播不再冻结到所有回执，逐目标登记实际读取截点，不能将不同内容汇总为同一版本通过。操作者不填写指纹、状态字段或未保存证明；成功说明采用情况，待同步时不冒称旧编号正式版本通过。
- 同步00/01/02/09/10、刷新包与回执、外部工具对接/接入模板及检查契约，规则更新为 `2026-10-04.18`。复盘主记录在06。验证：刷新回归18项、刷新契约53项、入口8文档、manifest23项、本地普通/精确模式与同基线正文输出、PowerShell7全仓质量检查及diff检查通过；独立复核两项建议已修正并回读。真实接收窗口复测未执行，不代签多窗口行为。未广播、未修改来源产品、未Commit或远端写入。
- English: Ordinary refresh now adopts stable saved local text, treating stale manifest expectations as maintenance diagnostics. Exact-version verification, identical-content broadcasts, handoffs, seals, and release checks stay strict. Added a read-only byte-bound capture and verification helper with path and completeness guards. Receivers record individual snapshots without holding ordinary broadcasts frozen until all acknowledgments arrive. Editor buffers and model comprehension are not attested; live receiver retesting remains pending.

## 2026-10-04：单角色共享安装与任务绑定续接

- 经操作者限定授权，只共享安装 Workflow Architect；保留上游正文，以 TOML 解析和安装/正文指纹回读验证。一个独立实例实际加载角色并完成一轮只读审查，未安装其他角色、未改产品代码或全局配置、未执行远端操作。
- 根据审查补齐首次名称或专业审查意图触发、授权安装后的连续调用、03/10 的私有绑定指针及启动/恢复步骤。角色职责叠加原身份，绑定与本轮结果分开；完成后待命，恢复不重跑、不清零预算。
- 同步工具中英文入口、内部指南和通用接入模板；规则版本升至 `2026-10-04.17`。共享登记只维护角色实物，业务绑定留在项目私有记录，下一项目自行核验、加载和绑定。
- 验证结果：共享TOML三字段解析及安装/正文指纹匹配；manifest全部22项、入口8份文档、刷新契约53项、PowerShell7仓库质量检查与diff检查通过。限定角色审查已完成；原生自动注册、跨项目首次调用、压缩后自动恢复及实际体验收益未验证，不以文档通过代替运行证据。未 Commit、未广播、未 Push。
- English: Installed only Workflow Architect under explicit authorization and verified its TOML and instruction hashes. An independent instance actually loaded it for one bounded read-only review. Added continuous invocation after authorized installation, private task bindings, and recovery pointers in 03/10; binding lifetime and review results are separate, completed reviews are not rerun, and used budgets persist. Updated bilingual entries and rule version to `2026-10-04.17`. Native discovery, cross-project cold starts, recovered execution, and user benefits remain unverified. No product code or global configuration changes, other role installations, commit, broadcast, or remote writes.

## 2026-10-04：外部工具跨项目自动对接修复

- 针对已通知规则后仍找不到 EXT-001 的实际调用，补齐“已核验规则根 → 正式工具目录 → 唯一 README → 来源、共享状态与内部指南”的名称路由；不要求操作者重复提供已登记地址或配置。
- 刷新 manifest 纳入工具目录和共同对接规范，版本更新为 `2026-10-04.16`；广播、0A、检查及交接生成器统一按声明的仓库根前缀解析。交接生成器现在核验 manifest 全部条目，防止新依赖未被检查。
- 明确正文必须实际呈现给模型，字节统计不能冒充理解；任一必需失配不允许部分采用后报告刷新完成。默认共享安装、项目独立激活，安装许可与中央登记写权分开。
- 详细复盘保存于 `引用的外部工具/角色经验与反馈记录.md`；接入模板加入跨项目验收矩阵，后续 EXT-002/003 使用同一门禁。英文入口同步更新。
- 验证结果：交接生成器 25 项、规则刷新契约 53 项通过；新增实际 manifest 解析、失配、缺失和越界回归，以及入口文档检查。PowerShell 7 仓库质量检查（含新增规范）通过；Windows PowerShell 5.1 因 UTF-8 解码产生解析失败，不用于本次有效验收。真实来源窗口复测尚未执行，不声明模型自动调用效果已验证。本轮未安装角色、未联系来源窗口、未修改来源产品、未提交或远端写入。
- English: Added registry-first discovery from the verified workflow root, included the registry and common discovery contract in refresh scope, and made handoff verification cover every manifest entry. Separated file-byte reads from model-visible reading and prohibited successful refresh claims after required failures. Standardized shared installation with per-project activation, added reusable cross-project acceptance cases, and recorded the incident without source-project details. Live-agent retesting remains pending; no installation, source-project change, cross-thread send, commit, or remote write was performed.

## 2026-10-04：外部工具新手入口与工作区跟踪安全门禁

- 已统一外部工具入口：每个工具提供自然语言入口或固定复制模板，AI 自动判断适用性、选择角色、核对安装状态并组合正式提示词，操作者不需要知道内部编号、安装命令或手工拼接提示词。
- 已完善 Agency Agents：增加跨项目共享状态、版本/哈希复用、项目激活卡、自然语言反馈和安装状态边界；当前仍为 `DOCUMENTED_ONLY / NOT_INSTALLED`。
- 已新增工作区跟踪扫描器：默认只读分类 `SAFE_CANDIDATE`、`REVIEW`、`PROTECTED`；暂存必须逐项提供已复核路径，拒绝路径越界、符号链接和混合失败，不能替代内容审查或提交授权。
- 已修订交接工具：远端基线支持公开 GitHub 只读 API 备用查询；正式交接附件和回执统一使用实时封条验证命令。
- 已验证：工作区扫描器、外部工具入口、规则刷新契约和仓库全量检查通过；本次未安装 Agency Agents，未执行远端写入。

- English: Standardized beginner-friendly external-tool entry points with natural-language routing or copyable templates; AI now selects roles, checks installation state, and composes formal prompts internally. Added shared Agency Agents state, activation cards, feedback routing, and explicit `DOCUMENTED_ONLY / NOT_INSTALLED` boundaries. Added a read-only workspace tracker with explicit reviewed-path staging and symlink/path-traversal rejection. Handoff tooling now uses a read-only public GitHub API fallback and one live seal verification command. Full repository checks passed; no Agency Agents installation or remote write was performed.
# 变更日志
## 2026-10-04

- 重新定义 EXT-001 的入口层级：01 操作者手册只保留功能简介、边界和相对路径索引；每个外部工具子目录的 `README.md` 作为该工具唯一的操作者入口，集中维护标准入口模板和工具说明。
- 将“ 小白固定入口（推荐直接复制）”改为“标准入口模板”，并统一外部工具目录中的相关标题，避免口语化表达。
- 明确新增外部工具的扩展规则：主手册负责索引，工具 README 负责操作，AI 内部文件负责安装、激活、维护和反馈，减少多入口漂移。

## 2026-10-04

- 更新模型推荐到 GPT-6.1 Sol、GPT-6 Luna、GPT-6 Astra 的性价比优先分层：低风险重复任务优先 Luna，常规工程和复杂审查优先 6.1 Sol，高影响难例只有在代表性验收证明能力不足时才评估 Astra；保留 GPT-6 Sol 作为 6.1 不可用时的兼容回退。
- 将 01 手册的模型建议统一为“适配范围 + 升级条件 + 实际可用性待确认”，避免把型号写成永久硬编码。
- 修正场景 0B 操作者模板的中英混杂，复制提示词现在使用“全部子任务 / 指定子任务”等纯中文表达；英文枚举仅保留在内部机器规则中。
- 完成阶段性双语审查，为高可见工具、外部工具入口、经验库和故障经验库补充或优化 `README.en.md`；后续故障案例子目录仍按优先级逐步补齐。

## 2026-10-04：工作区未跟踪成果自动分流

- 已新增：`Inspect-WorkspaceTracking.mjs` 自动检查未跟踪文件，将普通成果、待确认对象和受保护对象分别标记为 `SAFE_CANDIDATE`、`REVIEW`、`PROTECTED`。
- 已明确：在整理本地成果、准备交接或准备提交时，AI 可以只对安全候选使用精确路径暂存；敏感、临时、来源不明和受保护内容必须保留并说明原因。默认扫描只读，不自动提交、推送、删除或覆盖。
- 已补充：操作者手册加入新手最短路径和工作区跟踪说明；新增回归检查。本轮未执行远端写入。

## 2026-10-04：交接验证命令与实时封条来源统一

- 已修订：交接生成器现在从实际封条目录、来源根和外部控制面根实时生成唯一验证命令，并把同一命令写入正式附件和回执；旧模板中的候选编号或旧目录会在生成时被替换，缺少验证入口则直接失败。
- 已补充：新增旧验证命令漂移回归用例，覆盖正式附件与回执命令一致性；更新规则刷新 manifest 指纹。本轮未修改来源项目、未执行远端写入。
- English: Handoff generation now derives one live verification command from the actual seal directory, source root, and optional external control-plane root, and writes it to both the formal artifact and receipt. Stale candidate or seal-directory commands are normalized, while a missing verification entry fails preparation. Added regression coverage and refreshed the rule manifest; no source-project or remote writes were performed.

## 2026-10-04：跨任务事件增加操作者六段汇报出口

- 已修订：跨任务来信处理结束、阻断或等待回调时，统一向操作者说明来源与要求、实际读取与分析、执行决定、来源回执、必要的操作者步骤、事件状态与原主线恢复。
- 已明确：来源回执与操作者汇报是两件事；发送工具成功只能写“已发送待确认”；缺少通信授权只能写“尚未向来源回执”；阻断或待回调不得写“处理完毕”。
- 已补充：`01` 入口指针、根 `AGENTS.md` 引用和工作流契约回归检查；规则版本更新为 `2026-10-04.12`。本轮未修改来源项目、未新增跨任务发送、未执行远端写入。
- English: Added a six-part operator-facing report for cross-task events, covering source/request, reading and analysis, execution decision, source receipt, required operator action, and event closure/mainline recovery. Clarified that source receipts and operator reports are separate, and that blocked or callback-waiting events must not be reported as complete. Updated rule version to `2026-10-04.12`; no source-project changes, new cross-task messages, or remote writes were performed.

## 2026-10-04：交接身份门禁、连续入口与专项自动化范围修补

- 已修订：1B 改为可选的轻量预处理；1C 保留自带预检，并在任何收口、封条或中央写入前增加总指挥身份硬门禁。普通/专项任务误收到 1C 时必须停下，不升级身份、不生成 `final-*`，改用 1E/1F。
- 已修订：1C 明确记录准备锁；规则、manifest、中央世代、单写者或工作区发生影响性漂移时，候选标记 `SUPERSEDED` 后按新基线重来。1B 的“继续”只有在明确可进入 1C 且基线未漂移时才进入正式交接。
- 已修订：1E/1F 只核对与当前任务或项目有绑定证据的自动化；无绑定证据时写“无；未扫描账户级任务”，避免把其他项目的定时任务误列为专项事项。
- 已记录：示例前哨项目 7/8、示例图像项目 35/36、示例游戏项目专项 2/3 的只读复盘。规则版本更新为 `2026-10-04.11`，刷新 manifest 指纹；本轮未修改来源项目、未发送跨任务消息、未执行远端写入。
- English: Added a commander identity gate before any 1C closeout or control-plane write, kept 1B optional with explicit continuation semantics, froze handoff preparation baselines, and scoped 1E/1F automation checks to task/project-bound evidence. Recorded read-only findings from three handoff sample pairs. Updated the rule version to `2026-10-04.11` and refreshed manifest digests; no source-project changes, cross-task messages, or remote writes were performed.

## 2026-10-04：统一 EXT-001 操作者入口并增加路径变更检查

- 已修订：01 手册目录、场景总览和正文统一使用 `EXT-001：Agency Agents`；正文改为面向操作者的人话简介、适用时机、最小例子和边界说明，并保留可点击的文件相对链接。
- 已补充：操作者可见的仓库根相对路径显示，统一采用 `ChatGPT-Workflows/...`；新增 01 手册场景编写规范，明确自然语言新增、修改、迁移和改名时要同步核对的对象。
- 已新增：`Test-OperatorManualExternalEntries.mjs`，在手册或外部工具入口变化、路径改名/移动/删除以及 Commit 前，检查入口文件、标题、EXT 编号、根路径展示和受影响链接；不扫描无关未跟踪文件。
- 已验证：规则刷新契约、操作者手册与外部工具入口检查、仓库质量检查和 `git diff --check`；规则版本更新为 `2026-10-04.10`。本轮未安装 Agency Agents，未修改其他项目，未执行远端写入。
- English: Unified the visible `EXT-001: Agency Agents` naming, rewrote the operator entry in plain language with a minimal example and boundaries, and kept clickable file-relative links. Added repository-root path display conventions, a natural-language manual-update contract, and a scoped external-entry/path consistency check. Updated the rule version to `2026-10-04.10`; no Agency Agents installation, other-project change, or remote write was performed.

## 2026-10-04：补齐外部工具场景的 EXT-001 子场景入口

- 已修订：操作手册原本只在段落内提到 `EXT-001`，没有独立子场景标题，导致阅读器中不易发现。现已在目录和正文中增加 `EXT-001：Agency Agents` 子场景标题及详细正文入口。
- 已保持：操作手册仍只保存外部工具索引，不复制 Agency Agents 的完整提示词、安装命令或角色正文；具体说明继续放在 `引用的外部工具/agency agents/`。
- 已验证：新增子场景回归断言、规则刷新契约、仓库质量检查和 Markdown 差异检查；规则版本更新为 `2026-10-04.9` 并同步 manifest 指纹。
- English: Added a visible `EXT-001: Agency Agents` child entry to the operator manual and table of contents. The manual remains an index only; detailed prompts, installation notes, and role content stay in the tool directory. Added a regression assertion, updated the rule version to `2026-10-04.9`, refreshed manifest digests, and passed repository checks.

## 2026-10-03：自动化能力分层与适配器故障误判修补

- 已确认：一次 `not a function` 包装器错误被错误扩大为“平台无法进行原生窗口自动化”，随后正确读取 Computer Use Skill 并初始化备用入口后成功发现目标窗口；这是可复现的流程缺口，不是授权缺失或平台整体不可用。
- 已修订：`09-自动化授权与风险分级.md` 新增命令行、浏览器、原生窗口、项目专用四层能力核验，以及 `ADAPTER_FAILURE`、`CAPABILITY_UNAVAILABLE`、`TEST_ASSET_MISSING`、`HUMAN_JUDGMENT_REQUIRED` 分类；声称整体不可用前必须读取适用 Skill、核验工具清单、正确初始化并尝试首选与明确备用路径。
- 已补充：`02-总指挥核心规则.md` 增加适配器错误的按需加载指针；`06-复盘与优化规则.md` 记录根因、永久措施和边界；Goal 只因全部授权路径被证据阻断才可 `BLOCKED`，单个适配器错误或测试资产缺失只影响受影响步骤。
- 已验证：工作流刷新契约回归检查新增能力分层断言；规则版本更新为 `2026-10-03.8` 并同步 manifest 指纹。未接管来源项目、未执行微信窗口操作、未执行远端写入。
- English: Added layered automation capability checks and adapter-failure classification. A wrapper `not a function` error can no longer be promoted to platform-wide unavailability. The workflow now distinguishes CLI, browser, native-window, and project-specific paths; requires skill/tool/initialization and preferred-plus-fallback checks before `CAPABILITY_UNAVAILABLE`; separates `ADAPTER_FAILURE`, `TEST_ASSET_MISSING`, and human judgment. The rule version is `2026-10-03.8`, with manifest digests updated and regression assertions added. No source-project operation or remote write was performed.

## 2026-10-03：外部工具调用场景与 EXT-001 注册模板

- 已新增：`可选功能场景：外部工具调用`，在 `01-操作者操作手册.md` 中只保留外部工具目录、EXT-001 工具索引和正文指针；Agency Agents 的详细提示词与维护记录仍独立保存在工具子目录。
- 已新增：`引用的外部工具/README.md`、`外部工具目录.md` 和 `外部工具接入模板.md`，统一使用不可复用的 `EXT-xxx` 编号；当前 Agency Agents 登记为 `EXT-001`，不采用容易与 export/experiment/version 混淆的 `exp01`。
- 已补充：外部工具登记、安装、激活和项目实际使用是四个独立状态；模板覆盖来源版本、安装范围、Goal 状态、权限、回滚、基线、证据和停止条件。
- 已验证：中英文 README 互链及源哈希已更新，新增手册链接使用仓库内相对路径；本轮仅修改工作流文档，未安装 Agency Agents，未修改其他项目，未执行跨任务通信或远端写入。
- English: Added the optional “External tool invocation” scenario. The operator manual now keeps only EXT-00 routing, the EXT-001 index, and pointers; Agency Agents prompts and maintenance records remain in its tool directory. Added a registry, a reusable registration template, and the stable `EXT-xxx` naming scheme. Registration, installation, activation, and project use remain separate states. README links and source hashes were updated; no Agency Agents installation, other-project change, cross-task message, or remote write was performed.

## 2026-10-03：Agency Agents 傻瓜式接入文档与维护记录

- 已新增：`引用的外部工具/agency agents/` 文档区，包含中文入口、调用指南、跨项目引用提示词、角色激活卡、个性化配置建议和安装维护记录；项目总指挥可按入口逐步接入，归档后仍能从仓库恢复操作方法。
- 已补充：相关文档定位索引增加外部角色工具入口。明确 Agency Agents 当前仅登记为 `DOCUMENTED_ONLY / NOT_INSTALLED`，不自动安装、不加载全部角色，不增加产品、跨任务或远端权限；个性化配置只提供候选短路由文本，未修改全局配置。
- 已验证：新目录文件清单、中文 README 与英文 README 互链、英文源文档 SHA-256 同步、`git diff --check` 均通过；本轮未安装 Agency Agents，未修改其他项目，未执行远端写入。
- English: Added `引用的外部工具/agency agents/` with a Chinese entry point, usage guide, cross-project prompt, role activation card, personalization guidance, and an installation/maintenance ledger. Added the external-tool entry to the document locator. The current state remains `DOCUMENTED_ONLY / NOT_INSTALLED`; no automatic installation, all-role loading, product, cross-task, or remote permission is granted. The personalization text is only a candidate short router and global settings were not changed. Verified the file list, reciprocal README links, synchronized English source SHA-256, and `git diff --check`; no Agency Agents installation, external-project change, or remote write was performed.

## 2026-10-03：独立审查完成门禁、故障复发性与提交回读修补

- 已修订：独立审查必须实际读取共同契约点名的必要正文，并回报读取清单、证据指针、未读项和状态；只确认文件存在、只看目录或中途停止时登记 `UNKNOWN/INCOMPLETE_REVIEW`，不得写成审查通过。
- 已修订：阻断、故障、验证失败和流程偏差收口前必须判断一次性环境因素、可复现操作失误或系统性流程缺口；后两类必须留下永久措施和回归验证。
- 已修订：复杂任务在当前操作者已授权的范围内可由总指挥自主安排只读分析者或独立审查者；该授权不扩展到跨任务通信、产品写入或远端写入。
- 已修订：本地 Commit 使用真实换行的提交说明文件或多个独立 `-m` 参数，提交后必须回读提交正文并检查字面量 `\\n`、截断和验证信息。
- English: Independent review now requires reading the necessary source bodies named by the shared contract and returning a read list, evidence pointers, unread items, and status. File-existence checks, directory-only inspection, or an interrupted read must be recorded as `UNKNOWN/INCOMPLETE_REVIEW`, never as approval. Failures must be triaged as one-off environmental factors, reproducible operational errors, or systemic workflow gaps; the latter two require a permanent control and regression evidence. Complex tasks may autonomously use read-only analyzers or independent reviewers within the operator’s existing authorization, without extending communication, product-write, or remote-write permissions. Local commits must use real-newline message files or separate `-m` arguments, then read back the commit body and check for literal `\\n`, truncation, and verification notes.

## 2026-10-03：自然语言场景路由与旧任务兼容过渡

- 已优化：在不引入 API 服务或复杂运行环境的前提下，增加“自然语言入口 → 场景提示词按需加载”的路由契约；明确确定命中、有限候选和无法判断三种分流，减少无关规则读取。新增 `workflow_version`、`state_schema_version`、`scenario_id`、`loaded_sections`、`route_confidence` 和 `migration_status` 的导航语义。
- 已补充：新版采用“双读、单写”兼容过渡，能够读取旧任务快照并生成新版当前视图；`LEGACY_READABLE`、`MIGRATION_REQUIRED`、`MIGRATED` 和 `MIGRATION_BLOCKED` 不得被解释为完成、授权或真实平台验收。脚本仍只承担确定性核验，语义判断和高风险门禁保持在 AI/操作者侧。
- 已验证：刷新契约从 39 项增加到 41 项；`Test-Repository.ps1` 全部通过。独立 AI 审查因未完成正文读取，状态保留为 `UNKNOWN/部分审查`，未把它写成通过。
- English: Added a natural-language routing contract that loads only the matching scenario prompt pack without introducing an API service or complex runtime. The route distinguishes a clear match, a bounded candidate set, and an unknown route, and records workflow/schema versions, scenario, loaded sections, confidence, and migration status. Added a dual-read/single-write compatibility path for legacy tasks; migration states do not grant authorization or prove completion. Deterministic checks remain scriptable while semantic and high-risk decisions stay with the AI/operator. Contract checks increased from 39 to 41 and the repository quality suite passed. The independent review is recorded as `UNKNOWN/partial` because the reviewer stopped before reading the required source sections.

## 2026-10-03：ExampleImageProject 交接反馈的预检与候选唯一性修补

- 已执行：将真实交接反馈区分为网络偶发因素与流程性缺口；补充交接前第一道 `preflight_only` 门、固定事实截点与规则基线、远端失败分类和有限重试、唯一 active candidate 登记、附件与封条两阶段边界，以及旧链只读兼容要求。未修改来源项目，未执行远端写入。
- English: Classified the real handoff feedback into an intermittent network factor and workflow gaps. Added a first `preflight_only` gate, frozen fact cutoff and rule baseline, remote failure categories with bounded retries, a unique active-candidate registry, a two-phase artifact/seal boundary, and read-only compatibility for legacy chains. No source-project or remote changes were performed.

## 2026-10-03：跨窗口材料完整读取与只读互联网核验

- 已修订：收到跨窗口消息后，默认完整取得并阅读当前消息提供的可访问材料；必要时可在只读范围内检索互联网、公开文档和公开代码仓库。读取、核验和总结与来源项目执行授权分离，不再因为未获执行授权而拒绝阅读或总结。本轮回读了 ExampleImageProject 反馈消息及其可见引用内容，未修改来源项目或发送外部消息。
- English: Updated cross-window handling so the receiver must fully obtain and read all accessible materials provided with the message, and may perform read-only searches of the web, public documentation, and public repositories when needed. Reading, verification, and summarization are separate from authorization to act on the source project; lack of execution permission no longer justifies refusing to read or summarize. This batch reread the visible ExampleImageProject feedback and references, with no source-project or external-message changes.

## 2026-10-03：公开故障反馈先查重与透明引用

- 已修订：公开发帖前必须在目标网站检索相似故障，记录查询范围、命中链接和“跟进原帖 / 新发 / 不发布”的决定；相同主题优先跟进原帖。公开载荷必须脱敏，仓库链接只能作为复现记录或参考实现，不得伪装广告或官方背书。本轮只完成规则更新和只读检索，未向外部平台发帖。
- English: Added a pre-publication duplicate-search gate for public bug reports. Before posting, search the target site for similar symptoms, model/version, interface, client, and error terms; record the scope, hits, and the decision to follow an existing thread, create a new post, or not publish. Use a redacted payload and link the repository only as a reproducibility record or reference implementation, never as disguised advertising or implied official endorsement. This batch updated the rules and performed read-only searches; no external post was submitted.

## 2026-10-03：Goal 模板用法与内容触发回执门限

- 已修订：保留现有 Gen1 字段和顺序，在 Goal 入口说明整段代码块才是可编辑区输入，解释文字不重复粘贴；Agency Agents 仍是基线之后的可选只读附录，不是 Goal 启动前置条件。跨任务消息新增内容触发回执信号：场景五/5A–5D、对抗式反馈、征求建议、希望帮忙分析、请审查或评估并给意见。同步定义“入站事件”，并明确“需要回执”与“允许发送回执”分开核验。
- 已记录：用户转述或附件没有当前可定位的来源、目标和本轮通信授权时，只能登记 `尚未向来源回执 / INPUT_REQUIRED`，不得凭猜测补发。未修改来源项目、产品代码或远端状态。
- English: Clarified that the existing Gen1 field order stays intact and the full code block is the editable Goal input; explanatory text is not pasted again. Agency Agents remains an optional read-only appendix after the baseline, not a Goal startup prerequisite. Added content signals that imply a receipt is expected: Scene Five/5A–5D, adversarial feedback, requests for advice or analysis, and review/evaluation requests. Defined an inbound event and separated “a receipt is required” from “sending permission exists”. If a forwarded text lacks a locatable source, target, and current communication authorization, record `NOT YET ACKED / INPUT_REQUIRED` instead of guessing a recipient. No source-project, product, or remote changes were made.
## 2026-09-30：Goal 验收可达性、跨项目反馈路由与复盘积压收口

- 已修订：跨项目来信先核验项目归属；其他项目或归属未知时默认只做 `WORKFLOW_FEEDBACK`，不接管来源业务。Goal 新增逐验收项证据类型、模糊目标的可观察判据、缺证自主恢复与风险相称复核规则；平台未定义原始状态保留为 `UNKNOWN`，不把业务缺口、Pause 和部署门禁互相推导。状态索引新增 `WORKFLOW_FEEDBACK` 最小字段；06 建立阶段状态表，已落地项转观察、外部候选冻结、无触发项不再作为当前待办。未安装外部 Agent、未启动 Hindsight、未执行产品或远端动作。
- English: Updated cross-project routing to verify project affiliation first. Messages from another or unknown project default to `WORKFLOW_FEEDBACK` and do not take over source business work. Goal now records evidence type per acceptance item, converts vague goals into observable criteria, attempts bounded recovery before local waiting, and performs risk-proportional review after decisions; undefined platform states retain their raw value and normalize to `UNKNOWN` instead of conflating business gaps, Pause, and deployment gates. Added minimal `WORKFLOW_FEEDBACK` fields to the state index and a phase status table in the retrospective. External Agents remain uninstalled, Hindsight was not started, and no product or remote action was performed.

## 2026-09-30：场景 0A 固定提示词补齐 manifest 双根路径规则

- 已修复：场景 0A 的长期人工兜底提示词现在直接携带 manifest 的路径解析规则：`.github/` 条目从规则根向上两级的仓库根读取，其他条目从规则根读取。操作者不再需要在失败后手工补发这段规则；同时加入刷新契约检查并更新规则版本。
- English: Fixed the Scene 0A long-term manual fallback prompt so it carries the manifest path-resolution rule directly: `.github/` entries are read from the repository root two levels above the rule root, while other entries are read from the rule root. Operators no longer need to append this rule after a failed refresh. Added a refresh-contract check and updated the rule version.

## 2026-09-30：修正候选交接评分映射

- 已修复：候选材料控制面证据完整且无真实控制面阻断时，交接评分必须为 `HIGH`。`READY_WITH_RESTRICTIONS`、候选阶段旧写者仍为 `IDLE/UNKNOWN`、编辑器缓冲不可观察，以及运行/专业状态 `UNKNOWN/NOT_RUN/FAIL` 只影响各自依赖动作，不再把控制面评分降为 `MEDIUM/LOW`。新增组合回归测试，规则版本更新为 `2026-09-30.6`。
- English: Fixed candidate handoff scoring. When control-plane evidence is complete and no real control-plane blocker exists, the confidence must be `HIGH`. `READY_WITH_RESTRICTIONS`, a candidate-stage old writer still being `IDLE/UNKNOWN`, an unobservable editor buffer, and runtime/professional `UNKNOWN/NOT_RUN/FAIL` states only restrict their dependent actions; they no longer lower control confidence to `MEDIUM/LOW`. Added a combination regression test and updated the rule version to `2026-09-30.6`.

## 2026-09-30：Goal 交接平台暂停闸门

- 已修订：针对 Goal 交接后仍继续执行的实战记录，增加 `Goal 平台状态` 与 `Goal 交接权限` 两个控制字段。交接请求后进入 `PAUSE_REQUIRED / CLOSEOUT_ONLY`；平台确认暂停后才能安全收口；交接材料生成并回读成功后，旧 Goal 的交接权限改为 `NONE`，不得继续测试、修改、分析或启动新批次。`MATERIAL_PREPARED` 和 `GENERATED_NOT_DELIVERED` 不再被视为平台已暂停或旧 Goal 可继续的依据。
- 已补充：模型容量错误在 Goal 中先保存断点、登记 `PAUSE_REQUIRED`，不重复重试同一模型；更新了手册、状态规范、交接模板、阶段矩阵、模型策略、复盘记录和质量契约。版本与规则 manifest 已同步更新。
- English: Added a platform-pause gate after a real Goal handoff incident where the old Goal continued running. Handoff records now carry `Goal platform state` and `Goal continuation authority`: a handoff request enters `PAUSE_REQUIRED / CLOSEOUT_ONLY`, closeout is allowed only after the platform reports paused, and a rereadable handoff changes the old Goal authority to `NONE`. `MATERIAL_PREPARED` and `GENERATED_NOT_DELIVERED` no longer imply that the platform is paused or that the old Goal may continue.
- English: Model-capacity errors now checkpoint the Goal and record `PAUSE_REQUIRED` before any fallback decision; the same unavailable model is not retried. The manual, state rules, handoff template, phase matrix, model strategy, retrospective, and contract checks were updated, and the rule version and manifest were refreshed.

## 未发布：独立 Gen1 Goal 模式与周额度保护

- 已修复：Goal 交接不再只生成文档后继续推进。Gen1 现在把“交接材料生成并回读成功后停止后续业务执行”设为硬停止，并在操作手册中补充 `/goal pause`、`/goal resume`、`/goal clear` 的使用顺序；垃圾桶删除聊天，不作为 Goal 暂停方式。由于工作流文字不能直接证明能够调用客户端暂停 API，平台持久状态仍需操作者用命令或 Goal 进度条 Pause 控制。
- English: Fixed the Goal handoff gap where the task could keep running after producing a handoff document. Gen1 now treats “generate and reread the handoff material, then stop all further business execution” as a hard stop. The operator manual now documents `/goal pause`, `/goal resume`, and `/goal clear`; the trash action deletes the chat and is not a Goal pause mechanism. Because workflow text alone cannot prove that it can call the client pause API, the operator must still control the persistent Goal state with the command or the Goal progress-row Pause control.

- 已修正操作顺序：对于仍在运行的 Goal，必须先由操作者用 `/goal pause` 或 Pause 暂停平台状态，再让 AI 做收口和上下文交接；交接材料回读成功后，如不再继续，再用 `/goal clear`。提示词不能代替客户端暂停正在运行的 Goal。
- English: Corrected the operator order: for an active Goal, the operator must first pause the platform state with `/goal pause` or the Pause control, then ask the AI to close out and prepare handoff material. After the material is reread, use `/goal clear` only if the Goal will not resume. Prompt text cannot replace pausing an active Goal in the client.

- 已调整：Gen1 的“允许操作”方括号现在提供可直接选择的常见权限类别，包括项目材料读取、本地代码/配置/文档修改、普通与高资源验证、本地测试服务和后台任务、无头自动化、Computer Use、已有费用范围内的模型调整、本地依赖更新，以及不 Push 的本地检查点 Commit/分支/worktree。明确保留账号、凭据、远端写入、发布/部署、不可恢复删除、额外费用和专业最终验收的单独授权门禁。最长执行时间默认值改为 8 小时，并同步更新中央默认规则。
- English: Expanded the Gen1 “allowed operations” bracket with selectable common permission categories: project-material reads, local code/config/document edits, ordinary and high-resource validation, local test services and background jobs, headless automation, Computer Use, model adjustments within the existing plan and cost scope, local dependency updates, and local checkpoint commits/branches/worktrees without Push. Account access, credentials, remote writes, publishing/deployment, irreversible deletion, extra costs, and professional final acceptance remain separately gated. The default maximum execution time is now 8 hours, with the central default updated accordingly.

- 已调整：普通或专项任务交接快照现在可以附带自动化任务的完整非秘密重建条件，包括类型、名称、原始提示词、模型、推理设置、周期、时区、绑定对象、通知、状态、最后可靠运行、关联 Goal/任务、授权范围以及暂停/恢复/失效条件。新窗口先只读核验是否仍存在和是否重复；确认缺失且取得本次创建授权后才重建，并在创建后回读配置。任务 ID、凭据、Cookie、API Key 和其他秘密值不随交接继承。
- English: Updated ordinary and specialist handoff snapshots to carry complete non-secret rebuild conditions for active automations: type, name, original prompt, model, reasoning settings, cadence, timezone, binding, notifications, status, last reliable run, Goal/task binding, authorization scope, and pause/resume/expiry conditions. The new window first checks existence and duplicates; it rebuilds only after confirming absence and receiving current creation authorization, then rereads the created configuration. Task IDs, credentials, cookies, API keys, and other secrets are never inherited.

- 已澄清：本轮最终模板把“额度保护”标为可选；未明确启用时不读取或监控额度。并补充了细节描述、素材提供、身份赋予和允许操作字段的留空提示，分别说明由 AI 补齐、在授权范围内查找、按目标选择身份，以及留空时沿用当前项目已有授权但不追加授权。该说明只给操作者看，发送给 AI 前应删除或替换方括号内容。
- English: Clarified that the final template treats quota protection as optional; without explicit enablement, quota is neither read nor monitored. Added operator-only blank-field guidance for details, materials, assigned identity, and allowed operations: AI may fill or search within scope, choose the role, or reuse existing project authorization without adding permissions. These bracketed notes should be removed or replaced before sending the prompt to an AI.

- 已修订：按操作者原模板重新审阅 Gen1，只保留必要修改，不再自动恢复操作者主动删除的“模型容量故障处理”章节。模板的目录层级、字段顺序、编号、分段换行和额度保护的人话表达以操作者版本为基线；补充了方括号填写说明与中央默认值规则，确保删除“③ 最长执行时间”说明文字后仍使用默认 2 小时。
- 已新增规则：模板审阅必须说明每一处改动及原因；操作者删除的章节不得静默加回；每次提示词修改后都要检查关联手册、主规则、额度/授权规则、脚本、manifest、双语说明和质量测试是否受影响。
- English: Re-reviewed Gen1 against the operator’s original template and kept only necessary changes. The operator’s directory level, field order, numbering, line breaks, and plain-language quota wording are the baseline; the intentionally removed model-capacity section was not restored. Bracketed fill-in notes and centralized defaults were added so deleting the “maximum 2 hours” helper text still leaves the 2-hour default in force.
- English: Added a rule that every template edit must explain each change and its reason; intentionally deleted sections must not be silently restored; and every prompt edit must check linked manuals, core rules, quota/authorization rules, scripts, the manifest, bilingual notes, and quality tests.

- 已修订：Gen1 不再作为场景七外的独立目录，而是归入场景七并与 Gen2 同级；模板改为“最终目标—细节描述—素材提供—身份赋予—允许操作—默认规则约束—能力剖面—自动化验证—停止条件—额度保护—模型容量故障—执行要求”。移除“测试规则/测试变量”等容易让操作者误解的字段，并删除示例图像项目专用措辞和场景 2E 的样本分类要求。
- English: Revised: Gen1 is no longer a standalone directory outside Scene Seven. It now sits under Scene Seven beside Gen2. The template uses “final goal, detail description, supplied materials, assigned role, allowed operations, default constraints, capability profile, automated validation, stop conditions, quota protection, model-capacity handling, and execution requirements.” Confusing test-rule/test-variable fields and project-specific ExampleImageProject or Scene 2E wording were removed.

- 已核验：操作者提供的桌面端和网页版截图指向同一个每周共享限额，界面显示剩余百分比；当前 Codex 环境的只读用量接口与截图的剩余方向一致。具体动态数值不写入公开记录。
- 已调整：Goal 额度保护只保留两个操作者可理解的停止条件：剩余额度低于保留下限，或本轮观测到的额度差值达到任务上限。默认保留下限从 2 个百分点调整为 5 个百分点，可选 3 / 5 / 10 / 自定义；默认任务上限为 `min(20%, R0-保留下限)`。触发任一条件后先保存断点、任务记录和下一步再停止；不再要求操作者理解软停止/硬停止或填写复杂采样表。
- 已记录：`Selected model is at capacity. Please try a different model.` 单独归类为模型容量不可用；只有预先授权模型故障切换时才允许切换候选模型，并重新核对配置和小型验收，不把容量错误写成额度耗尽，也不反复重试同一模型。
- 历史草稿（已由本轮后续修订覆盖）：曾把 Gen1 从场景七中独立为“场景 Gen1：长任务 Goal 模式”，并按当时的模板加入无头验证、样本级结果分类、额度采样降级和模型容量处理；当前生效版本已按操作者最新模板回归场景七，并不包含已删除的模型容量字段。尚未在多个客户端/账号上验证接口与页面的长期一致性，也未执行任何产品、外部项目或远端操作。
- English: The operator’s desktop and web screenshots identify the same weekly shared limit and show a remaining percentage; the current Codex read-only usage endpoint matched the UI’s remaining direction. Exact dynamic values are not written to public records.
- English: Simplified Goal quota protection to two operator-facing stop conditions: remaining allowance falls to or below a reserve floor, or the observed shared-allowance difference reaches the task cap. The default reserve changed from 2 to 5 percentage points, with 3 / 5 / 10 / custom choices; the default cap is `min(20%, R0-reserve)`. When either condition triggers, save the checkpoint, task record, and next step before stopping. Operators no longer need to understand soft/hard stops or fill a detailed sampling table.
- English: The error `Selected model is at capacity. Please try a different model.` is classified separately as model capacity unavailability. A fallback model may be selected only when pre-authorized, followed by configuration checks and a small acceptance run; do not treat capacity errors as quota exhaustion or repeatedly retry the same unavailable model.
- English: Historical draft (superseded by the later revision in this batch): Gen1 was temporarily made an independent “Gen1: Long-running Goal Mode” scene with headless validation, sample-level result classes, quota-observation fallback, and model-capacity handling. The currently effective version follows the operator’s latest template, returns Gen1 under Scene Seven, and does not include the deleted model-capacity field. Long-term equivalence across clients/accounts remains unverified; no product, external-project, or remote action was performed.
- 已记录：对 `msitarzewski/agency-agents` 完成只读候选评估。它是面向工程、游戏开发、测试、学术、设计、产品和项目管理的专业 Agent 提示词库，支持转换到 Codex 自定义 Agent；当前只保留原始 GitHub URL、核验日期和证据边界，状态为 `CANDIDATE / NOT_INSTALLED`，未安装、未运行转换脚本、未接入真实项目。
- English: Completed a read-only candidate assessment of `msitarzewski/agency-agents`. It is a library of specialist Agent prompts for engineering, game development, testing, academic, design, product, and project-management work, with conversion support for Codex custom agents. Only the original GitHub URL, review date, and evidence boundaries are recorded; status is `CANDIDATE / NOT_INSTALLED`, with no installation, conversion run, or real-project integration.
- 已登记：为 Agency Agents 建立两个项目类型的只读试用：图像/算法工程角色和通用游戏设计角色。试用不写入用户级 Agent 目录、不改真实项目、不运行远端或发布动作；先比较事实核对、专业增益、输出证据、输入成本、权限边界和失败恢复，再决定是否做项目级精选安装。
- English: Registered two read-only Agency Agents pilots: an image/algorithm engineering role and a general game-design role. The pilot does not write to the user-level Agent directory, modify real projects, or perform remote or publishing actions. It will compare factual grounding, specialist gain, evidence quality, input cost, permission boundaries, and failure recovery before any project-level selective installation.
- 已完成：第一轮只读对照审查发现，两个候选角色与项目既有规则和测试材料有较大重复；AI 工程角色的通用生产指标不能套用，暂不安装。游戏设计角色仅保留一次定向运行候选，需证明能发现现有材料未覆盖的可验证问题。本轮未启动独立 Agent 实例，状态为 `DESK_REVIEW_COMPLETE / NOT_INSTALLED`；未修改两个真实项目、未广播、未执行远端动作。
- English: The first read-only comparison found substantial overlap between both candidate roles and existing project rules and test materials. The AI Engineer role's generic production metrics cannot be transferred, so installation is not recommended. The Game Designer role remains a candidate for one targeted run and must identify a verifiable gap absent from the current materials. No independent Agent instance was run; status is `DESK_REVIEW_COMPLETE / NOT_INSTALLED`. Neither real project was modified, no broadcast was sent, and no remote action was performed.
- 已调整：接受“角色赋予”与“全局安装”分开验证。当前轮次收口后，先保留总指挥原输出作为基线，再对同一材料临时叠加 AI Engineer 或 Game Designer 角色做 A/B 对照；比较新增发现、证据、重复度、成本和越权倾向。状态改为 `ROLE_OVERLAY_AB_TEST_PENDING / NO_GLOBAL_INSTALL`，仍不修改真实项目、不广播、不执行远端动作。
- English: The evaluation now separates temporary role assignment from global installation. After the current round closes, the commander's original output will be kept as a baseline, then the same materials will be reviewed with a temporary AI Engineer or Game Designer overlay. The comparison will cover new findings, evidence, overlap, cost, and scope expansion. Status: `ROLE_OVERLAY_AB_TEST_PENDING / NO_GLOBAL_INSTALL`; real projects, broadcasts, and remote state remain unchanged.
- 已确认：Agency Agents 的 Codex 集成说明把 TOML 安装到用户级 `~/.codex/agents/`，不能据此声称只给某个项目或专项任务安装。当前不做全局安装；示例游戏项目先在总指挥窗口使用一条临时 Game Designer 角色叠加提示词，示例图像项目等 Goal 长任务等形成断点后再试。已补充傻瓜式调用入口和冲突边界，未广播、未改真实项目、未执行远端动作。
- English: The Agency Agents Codex integration installs TOML files in the user-level `~/.codex/agents/`; this does not provide project- or task-only installation. No global install is performed. The ExampleGameProject project will first use a temporary Game Designer overlay in its commander window; long-running Goal work such as ExampleImageProject will wait for a checkpoint. A plain-language invocation and conflict boundary were added; no broadcast, real-project change, or remote action was performed.
- 已验证：首次实际角色叠加已在示例游戏项目总指挥窗口完成。未安装 Agent，而是发送了精简的 Game Designer 工作约束；总指挥确认当前真正缺口是真人无口头提示试玩，不是设计建议，因此没有转交开发专项、修改代码或远端操作。结果为“角色入口可用，但本轮没有新增价值”，尚不能证明安装版有额外收益。
- English: The first real role overlay was completed in the ExampleGameProject commander window. No Agent was installed; a concise Game Designer constraint set was supplied instead. The commander confirmed that the actual gap is an unprompted human playtest, not another design recommendation, so no developer handoff, code change, or remote action occurred. Result: the role entry works, but this round added no value; installed-agent gains remain unproven.

## 2026-09-28：建立外部材料原始证据定位规则

- 已执行：规定外部网页、仓库、附件和第三方报告参与复盘或优化结论时，必须记录原始来源、取得日期、精确范围、支持/不支持的事实、保存状态和失效条件，并把来源与 AI 推断、本项目实测分开。
- 已确认：该规则要求可回源，不要求复制完整网页；无法回源或内容漂移时，受影响结论必须回到“待确认”，不得把旧摘要当作当前事实。
- English: External webpages, repositories, attachments, and third-party reports used in retrospectives or optimization decisions must record the original source, access date, exact scope, supported and unsupported facts, preservation state, and invalidation conditions, while separating source evidence from AI inference and project measurements.
- English: The rule requires a reproducible source pointer, not a full webpage copy. If the source cannot be revisited or has drifted, affected conclusions return to pending confirmation instead of treating an old summary as current fact.

## 2026-09-28：补充外部记忆候选的原始证据定位

- 已执行：在 Hindsight 评估候选中记录原始 GitHub 地址、具体章节锚点、各自支持的事实和证据边界，区分“可回源指针”与“离线快照”。
- 已确认：本轮未保存外部网页全文、视频、截图或仓库副本，未安装或运行 Hindsight；后续总指挥应先回源核对，再把上游声明与本项目实测分开。
- English: The Hindsight evaluation now records the original GitHub URL, section anchors, supported facts, and evidence boundaries, distinguishing a source pointer from an offline snapshot.
- English: No external webpage, video, screenshot, or repository copy was saved, and Hindsight was not installed or run; future commanders must recheck the source and keep upstream claims separate from project evidence.

## 2026-09-28：登记 Hindsight 外部记忆系统评估候选

- 已讨论：把 Hindsight 作为可替换的外部 Agent 记忆层候选，评估长期记忆、证据化观察、项目隔离、隐私防护和 MCP/编码 Agent 接入；不把它视为总指挥控制面替代品。
- 已记录：新增分阶段计划、对抗式风险审查、比较契约、安全验收、停止条件、回滚边界和替换决策门；当前状态为 `CANDIDATE / NOT_DEPLOYED`，未安装、未启动、未接入真实数据。
- 已确认：计划来源为 Hindsight 公开 README（核验日期 2026-09-28）；上游能力和基准不直接构成本项目效果证据。
- English: Hindsight is recorded as a replaceable external Agent-memory candidate for evaluating long-term memory, evidence-backed observations, project isolation, privacy defense, and MCP/coding-agent integration; it is not treated as a replacement for the commander control plane.
- English: The new staged plan includes a comparison contract, adversarial risks, safety acceptance, stop conditions, rollback boundaries, and replacement gates. Status: `CANDIDATE / NOT_DEPLOYED`; no dependency, server, or real data was used.
- English: The plan cites Hindsight's public README checked on 2026-09-28; upstream capabilities and benchmarks are not project-level evidence.

## 2026-09-28：修正交接来源根路径校验

- 已执行：封条验证和交接预处理现在按各来源自身声明的根目录核对控制面 registry，并使用路径关系判断避免符号链接或相邻前缀绕过边界。
- 已验证：HandoffSeal 54/54、Prepare-Handoff 20/20、WorkflowRefreshContract 30/30 通过；本批修复已与 manifest 指纹同步。
- English: Handoff seal verification and preparation now validate the control-plane registry against its declared source root and use path relationships that resist symlink or adjacent-prefix boundary bypasses.
- English: HandoffSeal 54/54, Prepare-Handoff 20/20, and WorkflowRefreshContract 30/30 passed; the manifest fingerprints were refreshed for these fixes.

## 2026-09-28：明确 Windows 工作台版本与远端下载核对

- 已执行：在 Windows 工作台中说明 `0.2.0-dev.10` 已有 GitHub 下载但仍是开发预览，并补充本地包、远端 Release、SHA-256 和预发布状态的核对方法。
- 已执行：中英文 README 同步增加 `Get-FileHash` 示例，避免把同名 ZIP 或本地可运行误解为远端已同步。
- 已验证：本次只修改公开说明和 CHANGELOG，未修改 Homepage、封面图、Topics、Release 状态或其他远端对象。
- English: The Windows desk README now states that `0.2.0-dev.10` is downloadable from GitHub but remains a development preview, and documents how to compare the local package, remote release, SHA-256, and prerelease state.
- English: Both README pages include a `Get-FileHash` example so a same-named ZIP or a locally working build is not mistaken for proof of remote synchronization.
- English: This batch changed public documentation and the changelog only; it did not change the Homepage, cover image, Topics, release status, or any other remote object.

## 2026-09-28：交接与远端同步流程收口

- 已执行：补齐交接预处理、正式候选附件、封条来源回算、工作区内容指纹和远端基线核验；缺少外部控制面根时明确返回 `INPUT_REQUIRED`，不把缺少参数误判为来源损坏。
- 已执行：候选交接回复统一先给四句人话摘要，再按需展开机器字段；远端同步自然语言入口继续经过本地成果盘点、验证和授权门禁。
- 已执行：同步更新根 README 中英文入口，说明当前交接规则、证据边界和远端同步流程。
- 已验证：本地规则指纹、封条链、工作区聚合指纹和远端 `origin/main` 基线已回读；仓库质量、工作流刷新契约、Prepare-Handoff、HandoffSeal 与 `git diff --check` 均通过。
- English: Handoff closeout now covers preflight, formal candidate attachments, live seal-source verification, worktree content fingerprints, and the remote baseline. Missing external control-plane roots are reported as `INPUT_REQUIRED` instead of being treated as source corruption.
- English: Candidate handoff replies start with four plain-language lines and expand machine fields only when needed. Natural-language remote-sync requests still pass through local inventory, verification, and authorization gates.
- English: The root Chinese and English README pages now describe the current handoff evidence boundaries and remote-sync flow together.
- English: Local rule fingerprints, the seal chain, the worktree aggregate, and the `origin/main` baseline were reread. Repository quality, the workflow refresh contract, Prepare-Handoff, HandoffSeal, and `git diff --check` all pass.

## 未发布：交接候选回复改为人话优先

- 已执行：修正交接规则之间的出口冲突。候选回复现在必须先用四行普通中文说明评分、是否建议交接、真正阻断和操作者下一步；机器字段、计数、指纹和内部状态码只在用户要求或真实异常需要定位时补充。`NOT_RUN`、`GENERATED_NOT_DELIVERED`、不可观察状态和旧总指挥未归档，不再被自动写成阻断。
- 已验证：新增人话出口契约检查；规则版本升至 `2026-09-28.12`。本批验证结果以当前回合实际运行结果为准，未执行远端写入。
- English: Handoff candidate replies now start with four plain-language lines: confidence, whether handoff is recommended, the real blocker, and the operator’s next action. Machine fields, counts, hashes, and internal statuses are shown only when requested or needed to locate a real exception. `NOT_RUN`, `GENERATED_NOT_DELIVERED`, unobservable state, and an unarchived old commander are no longer treated as blockers by default. Rule version `2026-09-28.12`; no remote write was performed.

## 未发布：交接预处理、收口与远端差异分级

- 已执行：场景 1B 改为交接预处理与收口判断；它先给出评分、是否建议交接、真实阻断和可执行收口项。不存在场景 EC；历史误写“EC”均按场景 1C 理解。需要先收口时使用 1B，只有收口后达到稳定条件才进入 1C 并生成 `final-*`；仍不适合交接时不生成快照。
- 已执行：本地未 Push 或本地与远端尚未同步的成果不再单独阻断交接，改登记为交接后的待办；只有当前断点依赖远端且远端无法核验或存在未解释冲突时，才阻断受影响动作。规则版本升至 `2026-09-28.11`。
- 已验证：Prepare-Handoff 20/20、HandoffSeal 54/54、WorkflowRefreshContract 29/29、Test-Repository 和 `git diff --check` 均通过；未执行远端写入。
- English: Scenario 1B now performs handoff preflight and closeout triage. There is no Scenario EC; historical “EC” mentions are treated as typos for Scenario 1C. When closeout is needed first, Scenario 1B precedes 1C, and a `final-*` artifact is generated only after closeout reaches a stable handoff condition. Local work that has not been pushed is tracked as a post-handoff item rather than a blocker unless the current breakpoint depends on an unverifiable or conflicting remote fact. Prepare-Handoff 20/20, HandoffSeal 54/54, WorkflowRefreshContract 29/29, repository quality, and diff checks pass locally; no remote write was performed. Rule version `2026-09-28.11`.

## 未发布：交接实时远端核验与无回执候选流程

- 已执行：Prepare-Handoff 在生成正式附件前重新查询已绑定远端 ref，并将通过核验的远端 Head 与事实截点绑定到封条；增加实时远端漂移回归用例。修订正常交接语义：主附件生成后即可由操作者发送，`GENERATED_NOT_DELIVERED` 是内部中间状态，候选以当前消息收到主附件为送达事实，不再要求独立 `DELIVERED` 回执。
- 已执行：交接以磁盘最后一次保存内容为边界；编辑器未保存缓冲只登记为不可观察信息，不降低控制面评分。候选汇报先给评分、是否建议交接、真实阻断和操作者下一步，再附技术字段。规则版本升至 `2026-09-28.9`。
- 已执行：规则 manifest 纳入 HandoffSeal、Prepare-Handoff 和历史交付工具的实际文件指纹；交接工具改动会使候选规则基线失效并要求重生成。
- 已验证：Prepare-Handoff 20/20、HandoffSeal 54/54、工作流刷新契约 28/28、仓库质量检查和差异检查均通过；未执行远端写入。真实空白窗口交接行为仍需后续观察。
- English: Prepare-Handoff now re-queries the bound remote ref before creating a formal attachment and binds the observed remote head to the seal cutoff; a regression probe covers remote drift. Normal handoff now treats `GENERATED_NOT_DELIVERED` as an internal post-generation state: the operator sends the single Markdown attachment, and the candidate uses receipt of that attachment in the current message as delivery evidence without a separate `DELIVERED` callback. Handoff uses the last saved disk state; unobservable editor buffers are informational and do not lower control confidence. Prepare-Handoff 20/20, HandoffSeal 54/54, workflow refresh 28/28, repository quality, and diff checks passed locally; no remote write was performed. Rule version is `2026-09-28.9`.
- English: The rule manifest now includes file digests for HandoffSeal, Prepare-Handoff, and the historical delivery utility, so tool changes invalidate the candidate rule baseline and require regeneration.

## 未发布：交接主附件出口明确化

- 已执行：明确交接生成后的唯一人工转发对象是项目化命名的 `final-*.md` 主附件；操作者按场景 1D 第一步发送该附件和提示词，机器 JSON、封条、manifest 与回执只供 AI 核验。为兼容历史称呼，场景 ED 解释为现行场景 1D。
- 已验证：同步更新 01/04/07 的交接出口说明；规则版本升至 `2026-09-28.8`，manifest 按实际文件重算；本地远端同步仍需另行授权。
- English: Handoff output now has one explicit human-forwardable artifact: the project-named `final-*.md` attachment. The operator sends that file with Scenario 1D Step 1; machine JSON, seals, manifests, and receipts remain verification-only. The historical label “Scenario ED” maps to current Scenario 1D. Rule version `2026-09-28.8` and the manifest were refreshed; remote sync remains separately authorized.

本文件记录 ChatGPT Workflows 的重要变更。

## 未发布：将“当前轮指令优先”提升为全局规则

- 已执行：把“当前提示词决定本轮行动、历史时序约定只作背景、冲突时按当前消息重建任务契约，同时保留系统/团队/安全/权限/验证门禁”写入总览与核心规则；场景 1C 仅保留交接专属动作，不再独占这条原则。
- 已验证：规则版本升至 `2026-09-28.7`，manifest 已按实际文件重新计算；待本批本地检查完成后再决定是否同步远端。
- English: The “current-turn instruction takes precedence” rule is now global: historical timing plans are background only, conflicts rebuild the current task contract, and system, team, safety, permission, and verification gates remain in force. Scenario 1C now contains only handoff-specific actions. Rule version `2026-09-28.7` and the manifest have been refreshed; remote synchronization remains separate.

## 未发布：修复规则 manifest 的跨平台换行指纹

- 已发现：本地四份规则文件仍含 CRLF/混合换行，manifest 绑定了本地字节；GitHub 按 `.gitattributes` 检出 LF 后，远端 `Repository quality` 在提交 `256e2ec` 发现 `00-第二代工作流总览.md` 指纹不一致。
- 已修复：将 `00/02/09/10` 规范化为 LF，并按规范化后的实际文件重新计算 manifest；未改变规则语义。该修复只处理跨平台字节一致性，不放宽规则内容校验。
- English: Four rule files still contained CRLF or mixed line endings while the manifest recorded local bytes. GitHub checked out LF per `.gitattributes`, and the `Repository quality` run for commit `256e2ec` reported a digest mismatch beginning with `00-第二代工作流总览.md`. The files are now normalized to LF and the manifest is recalculated from those canonical bytes; rule semantics are unchanged.

## 未发布：远端同步自然语言入口统一路由到 4K

- 已执行：将“更新一下远端仓库”“把本地的最新成果同步到远端”及同义表达明确路由到场景 4K 的本地成果盘点与候选准备阶段；这些表达不直接授予 Push，也不跳过归属、隐私、验证、团队协作和远端最终确认门禁。
- 已验证：规则总览、操作者手册和总指挥核心规则的路由说明保持一致；`Test-WorkflowRefreshContract.mjs`（28 项）、`Test-Repository.ps1`、`Test-HandoffSeal.mjs`（54 项）、`Test-Prepare-Handoff.mjs`（19 项）和 `git diff --check` 均通过。
- English: The natural-language requests “update the remote repository” and “sync the latest local work to the remote repository,” including equivalent wording, now route to Scenario 4K for local-result inventory and candidate preparation. They do not directly authorize Push or bypass ownership, privacy, verification, team-collaboration, or final remote-confirmation gates. `Test-WorkflowRefreshContract.mjs` (28 cases), `Test-Repository.ps1`, `Test-HandoffSeal.mjs` (54 cases), `Test-Prepare-Handoff.mjs` (19 cases), and `git diff --check` all pass.

## 未发布：交接读取链减负与规范快照收敛

- 已执行：对抗式复核总指挥交接的必要步骤，保留安全收口、独立候选核验、操作者停止确认、原子登记唯一写者和中央回读；将旧总指挥与新候选的提示词改为“一份规范机器记录 + 短摘要”，候选默认只读取聚合状态和必要未提交成果。
- 已执行：规则指纹一致时不全文读取 02/04/07/09/10；中央工作项先读计数、优先级摘要和当前活跃项；远端、运行和专业验收按当前项目及下一步依赖条件展开。规则或工作区漂移时废弃候选并递增重生成，保留独立 `DELIVERED` 回执和规则冻结。
- 已验证：本批只修改工作流文档和规则版本，未执行真实跨窗口交接、产品修改、远端写入或部署；本轮质量脚本、封条、交接准备、契约检查和 `git diff --check` 已复跑并通过。
- English: Adversarial review retained the safety gates for closeout, independent candidate verification, operator stop confirmation, atomic single-writer registration, and central readback. Scenario 1C/1D now use one canonical machine record plus a short summary; candidates read aggregates and necessary uncommitted artifacts by default. Rule drift or workspace drift supersedes the candidate and requires a new generation. Real cross-window handoff and remote operations remain unverified.

## 未发布：交接流程减负与验证器根因修复

- 已执行：根据两份真实交接复盘，拆开“不可变交接证明”“持续变化的中央状态”和“候选规则基线”。候选生成到正式切换期间冻结规则版本与 manifest；普通中央进度更新不再强制追加 `CURRENT_ATTESTATION`，已完成接管不因普通进度变化自动失效。版本更新为 `2026-09-28.4`。
- 已修复：封条验证缺少 external control-plane root 时改报 `INPUT_REQUIRED` 并把 `latest_source_status` 标为 `NOT_CHECKED`；回执加入可直接执行的完整验证命令和预期结果；封条、来源和远端允许记录真实的更早观察时间，只拒绝晚于事实截点的时间。
- 已修复：正式交接准备现在回读 live Git 的 HEAD、tree、分支和工作区计数，不能靠中央状态正文残留的旧 HEAD 通过；封条新增 `rule_baseline`，把规则版本和 manifest 摘要纳入封条摘要，新增 `worktree_fingerprint`，绑定 tracked diff 与未跟踪内容摘要，同计数替换也会被阻断。
- 已验证：封条链、正式附件、时间边界、缺参分类、实时 Git 漂移和工作流契约回归通过；真实跨窗口交接仍需下一次自然任务验证。未执行产品修改、远端写入、部署或正式总指挥切换。
- English: Based on two real handoff postmortems, the workflow now separates immutable handoff evidence, live central state, and the candidate rule baseline. The rule version and manifest are frozen from candidate preparation through takeover; ordinary central progress updates do not require a new `CURRENT_ATTESTATION`, and a completed takeover is not invalidated by ordinary progress. Version `2026-09-28.4`.
- English: The seal verifier now reports `INPUT_REQUIRED` and `latest_source_status=NOT_CHECKED` when the external control-plane root is missing. The seal now binds the rule baseline and a worktree content fingerprint, so same-count replacements are detected. Receipts include a copyable verification command and expected results. Real earlier observation times are accepted, while observations after the fact cutoff are rejected. Formal preparation now compares live Git HEAD, tree, branch, and workspace counts with the draft. Contract tests pass; a real cross-window handoff remains to be observed.

## 未发布：交接快照内容一致性门禁

- 已修复：交接工具此前能验证封条和来源哈希，却不会自动发现快照正文残留旧世代、旧断点、旧工作区计数或过期交付状态。1C/04 现在要求在封存前把快照正文逐项与中央 CURRENT、状态索引、Git/远端和独立交付回执核对；无法核对的字段必须标记待确认。
- 已验证：新增工作流契约检查；该门禁仍不替代候选对实际代码、配置和测试的回读。
- English: Handoff tooling previously verified seals and source hashes without detecting stale generation, breakpoint, workspace counts, or delivery status in the snapshot body. Scenario 1C and rule 04 now require a content reconciliation against CURRENT state, the status index, Git/remote facts, and the independent delivery receipt before sealing; unverifiable fields must remain pending.

## 未发布：交接触发与当前轮指令优先修正

- 已执行：明确每轮以当前操作者消息决定目标、时序和授权；上一轮“下一轮再交接”等内容只作背景，不能自动生成快照或继承权限。自然语言“准备交接/收口后交接”仅路由到场景 1C，必须完整执行预检、结束覆盖核账、成果回读、封条和交付门禁；不存在场景 EC；历史误写“EC”按场景 1C 处理。
- 已执行：定义“收口”为安全停止原子步骤并登记状态、责任、断点、下一行动和恢复/失效条件；普通未完成项可进入快照非终态队列，结果未知的高风险动作或缺少稳定断点时才阻断。新增契约断言并升级规则版本到 `2026-09-28.1`。
- English: Each turn now derives its action, timing, and authorization from the current operator message. Earlier “handoff next turn” wording is background only and cannot generate a snapshot or inherit permissions. Natural-language handoff requests route to scenario 1C but do not bypass its preflight, closeout coverage, readback, seal, and delivery gates. There is no Scenario EC; historical “EC” mentions are typos for Scenario 1C. Closeout means safely stopping at an atomic boundary and recording status, owner, checkpoint, next action, and recovery/expiry conditions; ordinary pending work may remain in the snapshot queue, while unknown high-risk work or missing checkpoints blocks readiness.

## 未发布：跨任务工作流审查与来源业务分流修正

- 已修正：明确请求审查公共工作流的 AI 来信按 `WORKFLOW_FEEDBACK` 处理，按 FIFO 在取得时隙后完成最小只读核对；来源项目的产品、算法、测试、部署、远端动作和业务交接仍需专项授权。混合消息拆分处理，避免把隔离边界扩大成跳过工作流审查。
- 已验证：新增契约检查覆盖公共工作流审查、来源业务阻断和混合消息分流；静态检查不能证明未来宿主一定自动正确路由。
- English: AI messages that explicitly request review of the public workflow now route to `WORKFLOW_FEEDBACK` and receive minimal read-only handling after FIFO scheduling. Source-project product, algorithm, test, deployment, remote, and business-handoff actions still require scoped authorization. Mixed messages are split so isolation cannot suppress workflow review. A regression contract covers the three routes; static checks cannot prove future host behavior.

## 已发布：Windows SessionDesk 0.2.0-dev.10

- 已执行：按当前源码重新制作独立的 10 文件 ZIP，保留旧包；当前候选 SHA-256 为 `3161D998B2F6032ED5F74CA2B6B8BD13E26B3F49273D6665CBE6F114269FE91A`。更新测试清单以绑定这份精确候选。
- 已验证：全新解压后 47/47 项合成回归通过，页面错误为空、外部请求为 0；隔离空 `CODEX_HOME` 的非合成启动返回 `0.2.0-dev.10 / local-readonly`，并受控退出。Tag、Release、ZIP 与校验文件已在 GitHub 回读一致；真实用户会话、其他设备及专业表现未验收。
- 已修复：根目录中英文 README 的推荐入口与模块页统一指向已发布的 `windows-sessiondesk-v0.2.0-dev.10`，不再显示 dev.9。
- English: Rebuilt and published the 10-file Windows SessionDesk 0.2.0-dev.10 candidate. All 47 synthetic checks passed after fresh extraction, with no page errors or external requests. An isolated non-synthetic startup reported the expected version and mode, then exited cleanly. The tag, release, ZIP, and checksum were verified on GitHub; real user sessions, other devices, and professional acceptance remain unverified. Root bilingual README links now match dev.10 instead of dev.9.

## 未发布：跨任务回执硬门禁事故修复

- 已确认：来源 AI 明确要求回执且通信工具可用，但本窗口只输出了说明，没有实际发送回执；原因是旧规则要求回执却没有把“先调用发送工具并读取结果”设为下一动作和最终出口硬门禁。
- 已执行：`02`、`09`、根 `AGENTS.md` 增加回执先行、工具结果核对和缺证据不得收口规则；契约检查新增事故回归；`06` 留存事实、影响和验证边界。静态检查不能替代未来真实宿主行为验证。
- English: An AI explicitly requested a receipt while communication was available, but this window only explained the situation and did not send one. The workflow now makes the actual send call, result readback, and final evidence check a hard gate in `02`, `09`, and root `AGENTS.md`, with a regression contract and an incident record. Static checks cannot prove future host behavior.

## 未发布：场景 2G 有界自动测试入口

- 已执行：把独立自动化负反馈闭环测试提示词的当前用法迁入场景 2G，操作者只填停止条件、质量标准、真实数据与可选真值；2E 保留人工反馈，2C 保留原因不明时的逐节点诊断。旧版“2G 代码精简”按内容和规则版本映射现行 2B，独立提示词原件保留。
- 待验证：真实产品入口、算法效果、硬时限执行和专业验收均未运行；本批仅涉及工作流规则与静态检查，不含产品修改或广播。Commit 与远端状态以 Git 记录为准。
- English: Added scenario 2G for bounded testing with real data, authorized local repair, and retesting. Existing 2E feedback and 2C diagnosis keep their roles; the legacy 2G refactoring alias maps to 2B. The standalone source prompt remains. Live product behavior is unverified, and this change is local only.

## 未发布：自动化负反馈测试入口定位

- 已核验：限轮次或时长的自动测试、局部修复与复测提示词仍在 `其他 Codex 技巧性提示词/`，属于独立提示词；Git 历史显示其新增晚于一次操作手册精简，未发现被该次重排删除。当前编号场景中没有对应的显眼入口；本批只记录定位结论，未改测试流程或执行测试。
- 后续处理：相关手册现已增加场景 2G 入口；真实自动测试与算法效果未验证。Commit 与远端状态以 Git 记录为准。
- English: Confirmed the bounded automated feedback test prompt still exists as a standalone prompt and was added after the operator manual was condensed. This records a possible navigation gap; no test behavior changed or test run was performed.

## 未发布：GitHub 与算法工作流定点修正

- 已执行：`02` 的输出异常入口先读诊断标准 2.1，只有按证据进入完整 2C 才全文加载和逐节点盘查；双边有效成果的当前路由及关联引用改为 `4I`，保留旧编号兼容。规则版本更新为 `2026-09-27.8`，契约检查增加加载、盘查范围和错号路由的反例门禁。
- 已审查：另一 Agent 定点复核确认两处冲突及修法；直接 Push 全文加载 PR 标准、`4J` 干净快进固定确认属于待评估成本，本批保留现有保护。
- 待验证：真实 AI 路由、算法根因定位与修复效果、GitHub 协作耗时和 Token 收益。Commit 与远端状态以 Git 记录为准。
- English: Fixed the 2E/2C loading conflict and routed bilateral Git integration to 4I while retaining the legacy alias. Added regression checks; direct-push reading cost and 4J confirmation remain under evaluation. Local change only; live Agent and algorithm outcomes remain unverified.

## 未发布：2E 反馈到 2C 查因与修复的默认路径

- 已执行：2E 失败反馈先由 AI 做最小定点核对；原因与边界清楚时局部修复，仍不明、证据冲突或涉及跨层链路时才进入完整 2C。2C 内部保留完整节点拆解、逐层观测和因果验证，默认先报告根因证据、具体修复计划、授权内修复及回归。流程图和逐节点讲解改为按需展示，不再作为修复前置交付。
- 已执行：修复缺授权时先完成独立诊断，再一次列出拟改范围、影响和验证请求差额；仅分析、转贴材料、专业效果及远端门禁不变。同步修正诊断标准的分流章节锚点，规则版本更新为 `2026-09-27.6`。
- 已验证：规则来源指纹、全仓质量检查及合成分流案例通过；真实项目中的根因定位质量、修复效果和对话轮次尚无证据。本批未处理来源项目；Commit 与远端状态以 Git 记录为准。
- English: Scenario 2E first triages failed feedback with a focused check. Clear causes get a local fix; unresolved or cross-stage faults enter full 2C diagnosis. Full node-level evidence and causal checks remain, while the default report leads with findings, a fix plan, authorized changes, and regression results. Diagrams remain available when needed. Missing repair permission still requires one scoped request; real-world behavior remains unverified.

## 未发布：4A/4K 的范围与项目规则分流

- 已执行：4A 明确由 AI 根据团队和项目准则、改动依赖、审查责任与验证证据提出 PR 范围，操作者无需预划验收边界；多个功能不自动合成一个 PR。
- 已执行：4K 明确个人项目可在允许直推时建议直接 Push，团队项目遵守团队贡献、保护、Review 和 CI 规则；多功能成果先分组，隐私、验证和远端最终确认仍适用。
- 已验证：规则 manifest 15 项指纹、仓库质量检查和 4A/4K 防回退检查通过；真实任务中的路由表现仍待观察。本批仅本地修改，未 Push、创建 PR、Release 或部署。
- English: Scenario 4A now asks AI to propose a coherent PR scope from project rules, dependencies, ownership, and evidence. Scenario 4K separates optional direct pushes in personal projects from team contribution requirements and groups unrelated features before publication. Local change only; live routing remains unverified.

## 未发布：场景 4K 本地成果同步入口

- 已执行：新增与 4J 方向相反的 4K，操作者不知道文件清单时由 AI 盘点、筛选并准备本地可发布成果；4A 保留为明确需要 PR 的路径。第一代停用目录按精确路径排除，避免被“全部同步”误纳入。
- 已确认：Windows SessionDesk 的 `dev.10` 源码候选已在仓库，Release 列表仍以 `dev.9` 为最新；源码 Push 与 Tag、Release、下载包发布是独立动作。
- 已验证：全仓质量检查、规则 manifest 15 项指纹和第一代目录忽略规则通过；本批 13 个路径已推送到 `origin/main`，GitHub Repository quality 对该批首次提交通过。静态检查不证明未来 AI 行为；`dev.10` 发布候选的完整复测和人工发布决定仍独立处理。
- English: Added scenario 4K for inventorying and preparing publishable local changes without requiring the operator to know file names or choose a PR. Scenario 4A remains the explicit PR route, and historical first-generation files stay local. The dev.10 source candidate is present, but no dev.10 Release has been published; validation and release remain separate.

## 未发布：反馈自动分流与连续算法效果诊断

- 已执行：2E 明确为人工反馈入口，2C 为系统诊断方法；操作手册补入选择示例，由 AI 按证据分流，取消同一授权目标内的重复阶段启动确认。内部步骤保留，总资源上限、关键人工输入及受控操作仍是局部停止边界。
- 已执行：诊断标准补入期望可观察化、错误分组、算法适用假设、节点替换/消融和有依据的行为关系测试；允许结论为方法能力限制或多因素作用，不强迫每次找出单个代码缺陷。第三方方法仅作研究输入，未安装新依赖或调用产品算法。
- 已执行：联动 01、02、06、版本入口及 manifest，版本 `2026-09-27.3`；现有文档回归门禁补入旧阶段审批措辞的防回退检查。旧章节锚点兼容保留。
- 已验证：全仓质量检查、独立审查定点复核与六类分流/停点静态走读通过；复核指出的一处旧阶段边界措辞已统一并回读。静态规则不能证明真实模型遵循率、算法效果或 Token 收益。本批仅本地修改，未 Commit、广播或远端写入。
- English: Clarified 2E as the feedback entry and 2C as the diagnosis method. AI routes by evidence and continues within the same authorized objective without repeated phase approvals, while retaining resource and permission limits. Added task-specific error grouping, algorithm-assumption checks, controlled ablations, and behavioral relations without promising a unique root cause. Version `2026-09-27.3`; repository checks, independent review and six routing/stop-condition walkthroughs passed. One remaining phase-boundary phrase was corrected and reread. Local changes only; no live behavior or product-effect validation and no remote publication.

## 未发布：跨平台规则指纹一致性

- 已确认：`2026-09-27.1` 在本地检查通过、推送成功，但 GitHub Windows 检出将部分规则文件转为 CRLF，导致原始字节 SHA-256 与规则 manifest 不一致，远端 `Repository quality` 失败。
- 已执行：为第二代规则根目录的 Markdown 与规则 manifest 固定 LF 检出换行，并重新生成逐文件指纹；规则版本更新为 `2026-09-27.2`。只约束规则来源文件，不改变其他目录的换行策略。
- 待验证：修订后的本地全仓检查和远端 GitHub Actions；此前远端失败不能写成已通过。
- English: The `2026-09-27.1` push passed locally but failed the Windows CI rule-manifest hash check because checkout changed line endings. The rule source files and manifest now use LF checkout bytes; version `2026-09-27.2` will be validated locally and in GitHub Actions.

## 未发布：GPT-6 Sol/Luna 的场景起步建议

- 已执行（2026-09-27）：逐条审查 01 的 45 条场景模型建议，把每次出现的型号写为 GPT-6 Sol、GPT-6 Luna 或 GPT-6 Astra，避免只看单个场景时将 Sol 误解为 5.6；契约检查新增逐条版本标注门禁。规则版本升至 `2026-09-27.1`。
- 已执行：按 2026-09-26 官方模型与 Codex 定价资料，更新 05 的起步候选和 01 的场景示例；复杂工程优先比较 GPT-6 Sol，边界清楚且可直接验收的重复工作可比较 GPT-6 Luna。现有稳定配置仍可继续，不自动切换当前任务或其他窗口。
- 已执行：06 补入“先独立判断、再核对外部 AI 报告”的交叉审查条件；外部材料只作为候选证据。未把第三方榜单数字或 API 缓存机制写成当前桌面端已实测效果。
- 独立审查后修订：Luna 不固定使用高推理档；场景 5C 的纯反馈归类与实际返工分开，返工按原任务风险和验收选择配置。
- 已验证：规则刷新契约 14 项、manifest 15 项来源指纹和仓库质量检查通过；独立审查复核本批差异。静态检查与文档审查不证明未来模型行为。
- 待验证：当前账号和客户端的实际型号/推理强度可用性、同等验收下每项成功任务的 Token、耗时、返工与信用点消耗。无产品修改、模型切换、广播、Commit 或远端写入。
- English: Updated model starting examples for GPT-6 Sol and Luna using official model and Codex pricing as of 2026-09-26. On 2026-09-27, spelled out GPT-6 in all 45 scenario recommendations and added a contract check against ambiguous model names. Existing working configurations remain valid; model availability and task-level savings need real usage evidence. Added conditional independent-first review of external AI reports. No product, broadcast, commit, or remote changes.

## 未发布：自然语言确认绑定最近唯一方案

- 已执行：操作者对最近唯一、范围明确的执行方案回复“同意、确认、授权你去做、开始执行”等肯定语时，直接视为该方案明示范围内的执行授权，不要求固定口令或逐项重复确认。
- 已执行：多个方案、只同意判断、引用/假设/否定、方案后实质变化和方案外新增动作继续按最小缺口澄清；局部门禁不再暂停其他独立且已授权事项。
- 已执行：一次最终确认型门禁在方案已经列清精确对象、动作和影响时可由该肯定回复满足；分次/双重确认和最终载荷另行确认仍按原门禁执行。
- 已验证：刷新契约 14 项、manifest 15 项逐文件指纹和全仓质量检查通过；真实跨窗口模型行为仍待后续实际任务观察，本轮未执行广播、Commit 或远端写入。

## 未发布：按条件选用 Skill，保留基础流程

- 已执行：操作手册明确操作者只需描述目标；AI 按实际可用性、任务和权限选用 Skill，缺失时继续基础流程，不自动安装。
- 已执行：核心规则为代码诊断、测试先行、接口边界和 AI 规则文档维护设置按需触发条件；场景 2E 不因反馈故障自动升级为实现任务。
- 已执行：重大规则调整增加有限合成案例验证及证据边界，不把静态检查等同于真实模型行为或质量收益。
- 待验证：真实项目中的选用准确率、质量和 Token 净收益；本轮无远端写入或广播。

## 未发布：明确场景 1B 是可选换窗分流入口

- 已执行：将场景 1B 改名为“不确定如何换窗或归档时的通用分流”，并同步目录和场景总表；明确正式更换总指挥时直接使用 1C，无需先执行 1B。
- 已执行：补充误用后的判断规则；若 1B 已自动完成 1C、生成核验通过的正式附件和 1D 第一步提示词，则直接进入 1D，不重复执行 1C。
- 已执行：保留 1B 对普通/专项任务换窗、归档和窗口角色不确定情况的分流职责，没有改变 1C/1D 正式交接协议。
- 已验证：规则版本递增为 `2026-09-26.10`，目录锚点与正文标题一致，15 个 manifest 条目逐文件 SHA-256 回读一致；未执行远端写入。

## 未发布：新增 WORKFLOW_FEEDBACK 事件分流

- 已执行：发现现有跨任务事件类型没有覆盖“经验同步/规则建议/新问题”消息，补充 `WORKFLOW_FEEDBACK` 类型及独立事件契约。
- 已执行：要求主题变化或人工转交的新反馈先保存旧任务断点、实际回读新内容并可见报告状态，避免新问题被上一轮回答吞掉。
- 已执行：明确该类型不授予接收方处理来源项目产品、算法或远端事项的权限；无专项授权时只处理本项目工作流缺陷。
- 已验证：规则版本递增为 `2026-09-26.9`，15 个 manifest 条目逐文件 SHA-256 回读一致；当前项目 `AGENTS.md` 已补入同一事件边界；未执行远端写入。

## 未发布：操作者质疑后的案例回读门

- 已执行：新增纠偏门；操作者质疑未回答原问题时，必须先定位并实际回读被点名的任务、消息或附件，区分已处理、仅抽象分析和未处理部分，不能用相邻案例或上一轮回答替代。
- 已执行：将画像维护结果列为交接输出硬性收口项；画像机制已启用或待核验时，必须报告合并门结果、候选数量和缺口，没有候选也要明确 `NO_UPDATE`。
- 已验证：规则版本递增为 `2026-09-26.8`，15 个 manifest 条目逐文件 SHA-256 回读一致；未执行远端写入。

## 未发布：交接期间的操作者画像单写者合并门

- 已执行：保留“当前唯一总指挥是画像唯一写者”，为普通/专项窗口增加 `PROFILE_CANDIDATE` 脱敏候选与证据指针回传路径，避免因不能直接写共享画像而丢失观察结果。
- 已执行：要求旧总指挥在交接材料登记待合并候选，新总指挥取得唯一调度权后先执行画像合并门，输出 `UPDATED / NO_UPDATE / PENDING_REVIEW / BLOCKED`，再恢复主任务。
- 已执行：交接模板增加合并门状态、候选来源、证据截点、实际写入和缺口字段；画像未启用、暂停、关闭或不可用时不因候选自动改变状态。
- 已验证：规则版本递增为 `2026-09-26.7`，15 个 manifest 条目逐文件 SHA-256 回读一致；未执行远端写入。

## 未发布：GitStateCompass 目录收敛为单文件迁移指针

- 已执行（2026-09-27）：单文件指针迁至 `实用小工具/Git仓库状态罗盘/README.md`；质量脚本的例外同步到新路径，并检查该目录只有这一份 README。暂存后重跑全仓检查，以覆盖实际提交内容。
- English: Moved the single-file repository pointer to `实用小工具/Git仓库状态罗盘/README.md` and updated the quality-check exception to require that directory to contain only this README. The full repository check is rerun against the staged content.
- 已执行：将 `实用小工具/GitStateCompass/` 收敛为唯一的 `README.md`，README 直接指向独立的 Git 仓库状态罗盘仓库。
- 已执行：移除旧 `.project-root` 和 `README.en.md` 指针文件；本仓库不再承载 GitStateCompass 的源码、测试、夹具、网页原型或项目记录。
- 已执行：为单文件跨仓库指针目录增加质量检查例外，要求 README 包含明确目标仓库链接，避免被通用双语 README 门禁误判为项目内容缺失。
- 已执行：统一 5 个规则入口的正文版本为 `2026-09-26.6`，重新计算 15 个 manifest 指纹；同时让路径可移植性检查识别带 `<...>` 的示例占位符，并补齐长期人工规则刷新兜底契约文本。
- 已验证：独立仓库本身未修改；本轮未执行 Push、PR 或其他远端写入。

## 未发布：移除跨项目 Git remote 牵连

- 已执行：删除本仓库中指向独立 GitStateCompass 项目的本地 `origin` 配置，并将 ChatGPT Workflows 原 `legacy-origin` 改名为本仓库唯一的 `origin`。
- 已执行：同步更新项目启用声明；独立项目的 remote、源码、测试和发布不再属于本仓库的 Git 操作范围。
- 已验证：本轮只修改当前仓库本地 Git 配置和边界文档，未执行 Fetch、Push、PR 或其他远端写入。

## 未发布：操作手册改用稳定相对规则路径

- 已执行：将 `01-操作者操作手册.md` 中 5 处“第二代规则目录”输入改为固定相对路径 `总指挥工作流/第二代总指挥的工作模式`，要求从当前项目根目录解析，不再要求操作者填写机器绝对路径。
- 已执行：避免 `A_Rong` 等本机目录名在 Markdown/跨任务传输中被错误转义，同时保持复制整段提示词即可使用。
- 已验证：5 处入口已回读；本轮未修改项目代码、远端或其他项目文件。

## 未发布：绝对规则路径的示例占位符边界

- 已修正：考虑到其他项目无法从自身项目根定位中央规则根，操作手册 5 处入口改为“操作者本机绝对路径占位符 + 克隆者必须替换示例”的写法。
- 未写入：没有把本机用户名、盘符或真实目录写进 Git 跟踪文件；本机路径只能由操作者在发送前替换，避免把单机路径固化为仓库依赖。

## 未发布：跨任务回执的操作者可见标记

- 已执行：在 `09-自动化授权与风险分级.md` 的双通道回执规则中补充：向来源任务发送回执后，接收窗口必须在面向操作者的文本中明确回报来源任务和实际状态；未回执要说明原因，已发送但未获对方确认要标记“已发送待确认”。
- 已执行：该规则只增加可观察性，不增加通信授权，不把工具发送成功或平台完成标记当作对方已收到。
- 待验证：规则刷新 manifest 将在本批最后一步更新并逐文件回读；本轮不执行项目或远端操作。

## 未发布：规则修改与 manifest 的自动收口门禁

- 已执行：明确规则维护者每次修改受管规则文件后都必须检查 manifest；总指挥主动修改工作流时，递增版本、更新全部指纹并逐文件回读是该修改批次的最后写入步骤。
- 已执行：明确广播第一步必须复核 manifest 与当前规则根一致；不一致时先收敛规则版本和指纹，不能广播旧封条或要求接收方在变化中的规则根上刷新。
- 已验证：本轮规则文件修改后将重新计算全部 manifest 条目，并执行逐文件 SHA-256 回读；本轮不涉及产品代码、项目配置或远端写入。

## 未发布：worktree 收口字段补充（场景 5A 复审）

- 已执行：采纳 31 号独立审查的最小建议，在 02 的临时 worktree 收口规则和 10 的现有 `WORKTREE` 记录中补充远端写入后的来源、主工作区、集成状态、下一行动方与恢复条件字段。
- 已执行：明确只读审查、CI 临时修复和未 Push 实验 worktree 可标记 `integration_status=NOT_REQUIRED`，不强制整合；仍须确认删除前没有未保存成果和唯一证据。
- 未执行：未修改示例图像项目项目，未执行 Git 合并、Commit、Push 或远端对象操作。

## 当前暂停记录：2026-09-26

- **任务一：worktree 总指挥工作流优化**：状态 `PAUSED`。已完成最小规则补充，明确隔离 worktree 完成远端写入后必须回读日常主工作区；未完成本轮提交、广播或远端发布。恢复条件：回读本规则、当前 manifest 和工作区状态后继续审查。
- **任务二：远端与本地冲突处理**：状态 `PAUSED`。已确认本地 `main` 落后远端 3 个提交，且本地存在未提交/未跟踪成果；未执行合并、重置、覆盖、提交或清理。恢复条件：逐文件锁定远端来源、本地目标、重叠路径和保护点后再制卡。
- **当前优先事项**：处理规则刷新 manifest 与当前规则文件指纹不一致，完成指纹回读后再评估 31 号规则刷新回执；不处理示例图像项目项目代码、配置、中央状态或远端状态。
- **31号刷新事件**：已将规则版本更新为 `2026-09-26.1`，15 个 manifest 条目逐文件回读无差异；已向 31 号发起一次仅限规则刷新与回执的重试。平台显示回合完成，但当前接口仍未返回可见正文，因此采用 `DELIVERY/UNKNOWN`，不宣称其已采用规则。
- **31号正式刷新回执**：31 号已返回 `COMPLETED + PASS`，确认 15 个 manifest 条目全部匹配，并已采用 `2026-09-26.3` 及新增 worktree 收口字段；它确认本轮未执行示例图像项目项目、产品、部署或远端操作，未提出规则冲突或疑问。

## 未发布：隔离 worktree 远端写入后的主工作区收口

- 已执行：在 `02-总指挥核心规则.md` 的场景 4J 增加最小收口门禁：隔离 worktree 完成 Commit/Push 后，远端写入不再被视为日常主工作区已同步；删除临时载体前必须回读主工作区的分支、HEAD、未提交/未跟踪修改与远端来源。
- 已执行：主工作区干净且目标明确时才可按执行卡完成快进或等价集成；存在未提交或来源不明修改时不得覆盖、强制对齐或把删除 worktree 当成同步完成，必须记录“远端已更新、主工作区未对齐”的状态、恢复条件和下一行动方。
- 已验证：本条由本次远端 3 个提交已推送、主工作区仍落后且保留未提交修改的实际案例触发；未执行本地主工作区合并、提交、推送或清理。
- 未解决：当前主工作区仍需另行完成逐文件安全对齐；31 号审查任务已收到请求但未返回可见正文，未将其隐性运行状态当作审查证据。

## 未发布：修复 GitStateCompass 英文 README 配对门禁

- 已执行：为已迁移的 `实用小工具/GitStateCompass/README.md` 增加对应的 `README.en.md`，保留项目位置指针语义并加入中英文互链，修复远端仓库质量检查对公开目录 README 成对存在的要求。
- 已验证：修复只涉及该目录的英文说明和本变更记录；未修改 GitStateCompass 独立仓库、产品代码或远端对象。待本地提交并推送后由 GitHub Actions 重新运行远端检查。
- English: Added the required paired `README.en.md` for the migrated `实用小工具/GitStateCompass/README.md`, preserving its project-location-pointer meaning and adding a language link. This addresses the repository quality check for paired public-directory READMEs. No independent GitState Compass repository, product code, or remote object was changed; GitHub Actions can rerun after the local change is committed and pushed.

## 未发布：正式接管汇报必须回报当前任务 ID

- 已执行：修订 `总指挥轻量交接启动配置.md` 第 7 节、`01-操作者操作手册.md` 场景 1D、`04-状态、目标变更与交接规范.md` 最终交接汇报和 `07-总指挥交接记录模板.md`。继任总指挥完成正式切换后的四段最终汇报，第一段必须展示当前窗口的平台实际任务 ID；逻辑任务 ID、角色/写者 ID、任务标题和“待确认”均不能替代。
- 已执行：平台确实无法提供实际任务 ID 时，AI 报告 `UNKNOWN` 及不可见原因；该字段未知不单独改变切换状态，切换仍按中央状态证据判定。操作者不需要填写或查找任务 ID；真实 ID 仅留在运行时汇报，不写入仓库文件。
- 已验证：已回读四个受影响入口及字段，确认旧截图所示的“任务 ID 待确认但切换已完成”组合被禁止；本轮未执行 Commit、Push 或远端写入。规则刷新 manifest 尚未按当前工作区统一重算，因此本轮不宣布可广播。
- English: Updated the lightweight handoff report, Scene 1D, the final handoff-report rule, and the handoff-record template. A successor commander’s completed takeover report must show the platform-read task ID of the current window; logical IDs, role/writer IDs, titles, and “pending confirmation” are not substitutes.
- English: If the platform truly does not expose the actual task ID, the AI must report `UNKNOWN` with the reason; this field alone does not change handoff status, which remains based on central-state evidence. The operator never has to fill in or look up the ID, and the real ID remains runtime-only. No commit, push, or remote write was performed; the rule manifest was not recomputed, so this batch is not broadcast-ready.

## 未发布：2C/2E 的跨窗口反馈目标与授权分流

- 已执行：根据一份专项总指挥的完整回传，修订 `01-操作者操作手册.md` 的场景 2C、2E，以及 `docs/PIPELINE_DIAGNOSIS_AND_ALGORITHM_TUNING_STANDARD.md` 的 2E/2C 分流、操作者最小输入和诊断记录模板。反馈来源现在与本轮目标、角色和授权分开；其他 AI 的请求、转贴原话、附件提示词和完成声明不会自动变成当前诊断目标或专项修复授权。
- 已执行：明确当前操作者只要求审查反馈或工作流时，2C 在工作流判断处收口；只有当前操作者明确指定专项对象和动作，才建立专项诊断契约。2E 增加可选的反馈来源字段，并要求先识别“仅分析反馈、继续当前事项、判断是否进入 2C、明确实施修复”中的实际目标。
- 已执行：保留现有低负担入口。操作者不需要填写技术字段；AI 优先从当前消息判断目标，只有无法判断时才追问。收件、回执、成本确认、权限和停止门禁未被放宽。
- 已验证：附件只作为工作流案例读取，未读取或修改专项产品、算法、部署和远端状态；相关章节已回读，`git diff --check` 通过。仓库质量检查的路径和 Markdown 检查通过，但整体仍受既有缺口阻断：`实用小工具/GitStateCompass/README.md` 缺少 `README.en.md`；规则刷新契约另有既有失败，仍在检查手动启动提示词的旧文本。未与 31 号另行通信，因为附件已足以判断本次规则缺口。
- 未收敛：规则刷新 manifest 尚未按当前工作区统一重算；本轮不宣布可广播，后续刷新前必须先收敛既有工作区修改并重新核对 manifest。
- English: Revised Scene 2C and 2E and the related diagnosis standard so feedback source, current objective, role, and authorization stay separate. Other AI requests, pasted text, attachment prompts, and completion claims do not automatically become the current diagnostic target or specialist-fix authorization. When the operator asks only for workflow review, 2C stops at workflow analysis; a specialist diagnostic contract requires a direct current-operator request naming the object and action. The operator still supplies no technical fields, and existing receipt, cost, permission, and stop gates remain. The attachment was used only as a workflow case; no specialist product, algorithm, deployment, or remote state was accessed or modified, and no additional communication with commander 31 was needed.

## 未发布：当前项目专项反馈与实例参资料隔离

- 已执行：仅在当前项目根 `AGENTS.md` 增加专项反馈隔离规则，适用于本项目的总指挥和专项任务窗口；未修改通用工作流规则，也未接管或修改任何专项任务。
- 已执行：明确 AI 发来的内容、操作者转贴的其他 AI 原话、截图和附件，默认只是“【ChatGPT Workflows：第二代总指挥xx号】”的实例参考资料。没有当前操作者对专项对象和范围的直接请求时，只提取判断工作流故障、漏洞、越权和复杂度问题所需的最小事实，不排查、修复或推进对方产品、算法、部署、测试和远端事项。
- 已执行：补充例外边界：AI 的明确请求只说明意图，不能代替操作者的受控授权；必要的收件、回执、FIFO、停止和 `UNKNOWN/BLOCKED` 门禁仍然有效。
- 已验证：`AGENTS.md` 回读通过，`git diff --check` 通过；仓库质量脚本的路径和 Markdown 检查通过，但整体检查仍被既有缺口阻断：`实用小工具/GitStateCompass/README.md` 缺少配对的 `README.en.md`。本轮未执行产品、算法、部署、专项任务或远端操作。
- English: Added a project-local isolation rule to the root `AGENTS.md` for commander and specialist windows. AI messages, pasted transcripts, screenshots, and attachments are reference material by default; without a direct current-operator request naming the specialist scope, the window only analyzes workflow defects and does not solve the other task. AI requests do not grant controlled authorization. Existing receipt, FIFO, stop, and `UNKNOWN/BLOCKED` gates remain in force. `git diff --check` passed; the repository suite remains blocked by the pre-existing missing `实用小工具/GitStateCompass/README.en.md`. No product, algorithm, deployment, specialist-task, or remote action was performed.

## 未发布：操作者手册新手入口与目录修订

- 已执行：只修改本项目自己的 `总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md`，将原先散落在快速上手中的规则刷新、专项接入、旧窗口接入、首次项目接入和单窗口确认提示词重组为场景 0A–0E；顶部目录和场景总览同步更新，原有场景一至七编号和业务含义保持不变，不把入口误加到其他项目的操作手册。
- 已执行：为场景零总入口及 0A–0E 补充与 `05-模型选择与资源策略.md` 一致的起步建议和升级条件；简单只读接入默认低成本，只有多窗口、状态/权限冲突或控制面缺口才建议升档，不能用模型档位替代证据或授权。
- 已执行：补充身份、实际读取范围、后续收件处理、阻断四项合格结果，以及“已发送/已收到”不等于接收或执行完成的错误提示；明确接入确认不开始业务、交接、写入或远端操作。
- 待验证：新手是否能在不进入场景正文的情况下正确选择入口，需后续实际使用观察。本轮未执行 Commit、Push 或远端写入。
- English: Updated only this project's `01-操作者操作手册.md` by grouping reusable rule refresh, specialist onboarding, existing-window onboarding, first project enrollment, and single-window confirmation prompts into Scene 0A–0E. The table of contents and scene registry were updated while existing business scene numbering remains unchanged; the change was not applied to another project's manual.
- English: Added the four required onboarding result fields and clarified that “sent” or “received” does not prove acceptance or execution. New-user behavior remains to be observed; no commit, push, or remote write was performed.
## 未发布：修复 GitStateCompass 英文 README 配对门禁

- 已执行：为已迁移的 `实用小工具/GitStateCompass/README.md` 增加对应的 `README.en.md`，保留项目位置指针语义并加入中英文互链，修复远端仓库质量检查对公开目录 README 成对存在的要求。
- 已执行：同步修正规则刷新 manifest 中全部 14 个规则入口的实际 SHA-256；这是 README 门禁修复后继续暴露的远端基线漂移，否则 GitHub Actions 仍会在后续规则刷新检查失败。
- 已执行：修复 Windows runner 上交接附件测试对 Git 根目录路径大小写/分隔符的脆弱字符串比较；仍要求 Git 返回根目录与声明的 `source_root` 指向同一真实目录，只规范化平台表示差异。
- 已验证：修复只涉及该目录的英文说明和本变更记录；未修改 GitStateCompass 独立仓库、产品代码或远端对象。待本地提交并推送后由 GitHub Actions 重新运行远端检查。
- English: Added the required paired `README.en.md` for the migrated `实用小工具/GitStateCompass/README.md`, preserving its project-location-pointer meaning and adding a language link. Also synchronized all 14 rule-entry digests in the rule-refresh manifest, which was the next remote baseline drift exposed after the README gate. No independent Git State Compass repository, product code, or remote object was changed; GitHub Actions can rerun after the local change is committed and pushed.
- English: Fixed the Windows-runner handoff test’s brittle string comparison between Git’s repository-root output and Node’s real path. The check still requires both values to identify the same real directory; only platform-specific separators and case are normalized.
## 未发布：长期人工规则刷新兜底

- 已执行：操作手册登记一段固定的手动刷新提示词。只要规则路径保持不变且可访问，它可以跨后续工作流版本、总指挥世代以及已接入项目的窗口复用，不要求操作者填写版本、manifest 或接收者身份。
- 已执行：明确该提示词只加载规则，不做项目体检、配置迁移或交接，也不授予总指挥身份和业务写权；自动广播异常时可直接使用，路径改变或未来更高优先级规则明确废止时才需更新。
- 已验证：规则刷新契约 12/12、仓库质量检查和差异格式检查通过；`2026-09-24.5` 最终规则 manifest SHA-256 为 `E4996885A0FCDEDB2ABB73E657EE35C26A0E36F805D7A8AE398DAB553262B9D7`。
- English: Added a stable manual rule-refresh fallback. While the rule path remains unchanged and accessible, the same prompt can be reused across later workflow versions, commander generations, and enrolled project windows without operator-supplied versions, manifest hashes, or recipient identity. It loads rules only and grants no project role or write authority.
- English: Workflow refresh checks passed 12/12, together with the repository quality and diff-format checks. The final `2026-09-24.5` rule-manifest SHA-256 is `E4996885A0FCDEDB2ABB73E657EE35C26A0E36F805D7A8AE398DAB553262B9D7`.

## 未发布：算法成果身份的存档、部署与 PR 绑定

- 已执行：把“最新算法”收敛为当前目标下最后一个身份完整、状态明确的可靠候选；区分本地验收、共享候选测试和正式默认/发布/生产部署，候选部署不再冒充效果已验收。
- 已执行：自然语言保存算法复用现有成果包契约，增加意图消歧、范围恢复、同内容幂等、稳定采集、原子确定、恢复回读和隐私排除；操作者只保留 AI 无法代签的评价、编辑器保存、产品取舍和授权事实。
- 已执行：PR/CI 必须从实际 checkout 或合并候选重算源码/资产身份并核对默认选择，不能只信登记文件中的自报摘要；本地恢复包不入 Git 时，CI 仍须能独立证明干净环境可复现。
- 已执行：算法族/组件版本、界面版本、联合恢复包身份分开维护；项目范围配置决定复制、仅留指纹或排除的实体。跨责任共享文件的归属或影响无法确认时，只阻断受影响的共享部署、PR Ready、合并和正式发布，不全局停工。
- 已验证：规则刷新契约 12/12、仓库质量检查和差异格式检查通过；`2026-09-24.4` 最终规则 manifest SHA-256 为 `EADA8F58B00D41C22B9C100501041501620FC06620FE5BF0645DB8522D1AB706`。本批只验证通用工作流契约，没有在来源产品项目复算组件摘要、执行部署或验证算法效果。
- English: Bound algorithm archives, deployments, and PR/CI checks to a reproducible candidate identity. “Latest” now means the latest reliable candidate for the active goal, not the last edit. Candidate deployments remain possible when clearly marked unaccepted; formal-default claims require evaluation and saved-buffer confirmation bound to the same digests. Natural-language archives are scoped, idempotent, stable, privacy-checked, and recoverable. PR/CI recomputes identity from the actual checkout or merge candidate instead of trusting self-reported registry values.
- English: Algorithm-family or component versions, UI versions, and joint recovery-package identities are maintained separately. Project scope configuration decides whether an entity is copied, fingerprinted only, or excluded. Unresolved ownership or impact of cross-responsibility shared files blocks only the affected shared deployment, Ready transition, merge, or formal release.
- English: Workflow refresh checks passed 12/12, together with the repository quality and diff-format checks. The final `2026-09-24.4` rule-manifest SHA-256 is `EADA8F58B00D41C22B9C100501041501620FC06620FE5BF0645DB8522D1AB706`. This batch validates the generic workflow contract only; it does not recompute product-component digests, deploy a product, or validate algorithm output quality.

## 未发布：工作流复杂度预算

- 已执行：工作流制定与修补默认不得增加复杂度；新增机制前先删除、替换或合并旧机制，只有安全/权限硬边界或可验证净收益才能例外增加。
- 已执行：同类问题连续两次采用相近补丁仍未改善时，停止继续叠加，回到复现条件、根因和最小流程；本规则不新增操作者步骤、表单或状态。
- 已验证：规则版本已统一为 `2026-09-24.3`；刷新契约 12/12 和全仓质量检查通过，最终 manifest 摘要为 `18F6A18701FEE5BFFCFA8F2F7D85E3A8B75CC3E7E0BD8F51C8E58FC6F9462850`。
- English: Workflow design and repair now use a non-increasing complexity budget. Replace, remove, or merge existing mechanisms before adding new ones; additional complexity requires a hard safety/permission need or verified net benefit. Two ineffective similar patches trigger a return to reproduction evidence, root cause, and the minimum process rather than another layer of rules.

## 未发布：首次规则刷新手动启动路径

- 为尚未了解新广播协议的总指挥增加一次性手动启动提示词。
- 明确该启动只要求读取、角色核对、项目配置盘点和结构化回执，不自动授予写入或启用权限。

## 未发布：工作流结论本轮持久化与相关文档定位

- 已执行：建立“相关文档定位索引”，把规则、复盘、变更履历、计划、故障、项目状态和交接材料分别绑定到唯一主记录入口；操作者只需用自然语言说明“相关文档”，总指挥负责按语义定位并回读实际路径。
- 已执行：新增全局持久化门禁：涉及工作流但本轮不立即实施工作流修改时，必须在本轮结束前记录结论、待确认项、阻断、行动方、证据入口和失效条件；本轮立即实施修改时仍需按既有规则记录任务契约、改动和验证。
- 已验证：已同步 AGENTS、00、06、10 和 CHANGELOG 的入口与引用；本轮未执行远端写入、Commit 或项目外状态修改。
- English: Added a stable related-document locator and a global persistence gate. Workflow-related conclusions must be written to a single semantic primary record before the turn ends when no workflow change is implemented immediately; implemented changes still require the existing contract, change, and verification records. AGENTS, the overview, review rules, state index, and changelog now point to the same locator. No remote write or commit was performed.

## 未发布：交接中央规则绑定与交付闭环修补

- 已执行：正式交接准备器现在强制核对中央状态索引 CURRENT 区的 `规则清单摘要`，必须与本轮实际规则 manifest 的 SHA-256 完全一致；中央索引过期时在生成附件前阻断，避免出现“附件看似 READY、登记表仍是旧规则”的假收敛。
- 已执行：新增 `.github/scripts/Mark-Handoff-Delivered.mjs`，把 `GENERATED_NOT_DELIVERED` 与实际交付后的独立 `DELIVERED` 回执分开，并回读附件文件、校验哈希、绑定接收对象和交付事件；新增 3 项交付闭环测试及仓库质量脚本入口。
- 已验证：HandoffSeal 52/52、Prepare-Handoff 16/16、交付闭环 3/3；仓库质量脚本整体 PASS。未执行真实示例图像项目项目交接、Commit 或远端写入。
- English: Formal handoff preparation now requires the canonical status index CURRENT block to carry a `规则清单摘要` SHA-256 matching the current rule manifest; stale indexes are blocked before an apparently READY artifact can be produced. Added `.github/scripts/Mark-Handoff-Delivered.mjs` to separate `GENERATED_NOT_DELIVERED` from an independently verified `DELIVERED` receipt, including artifact hash, recipient and delivery event binding. HandoffSeal passed 52/52, Prepare-Handoff 16/16, delivery closure 3/3, and the repository quality suite passed. No real product-project handoff, commit, or remote write was performed.

## 未发布：规则接入提示词简化与交接审计分流

- 已执行：根据一次真实接入回执，将操作者可复制的规则接入提示词压缩为短版；明确这类消息只核对项目启用、当前角色和接收方门禁，不自动进入 HandoffSeal、外部控制面、产品代码或远端审计。
- 已执行：保留安全阻断语义。项目启用声明、角色、规则入口或状态无法确认时仍必须报告 `UNKNOWN/BLOCKED`，但不得把无关的交接审计缺口混入普通接入确认。
- 已验证：新短提示词已写入操作手册并回读；规则版本同步至 `2026-09-23.7`，未执行远端写入。
- English: Simplified the reusable rule-onboarding prompt after a real receiver report. The short prompt limits onboarding to project enablement, current role, and the receiver-processing gate; it does not automatically enter HandoffSeal, external control-plane, product-code, or remote audits. Safety blocking remains for unverifiable project enablement, role, rule entry, or state, while unrelated handoff-audit gaps must not be mixed into ordinary onboarding. The prompt was written to the operator manual, workflow version synchronized to `2026-09-23.7`, and no remote write was performed.

## 未发布：可复用操作写入操作手册

- 已执行：确认项目接入的两段操作已写入 `01-操作者操作手册.md`，并新增“可复用操作留存原则”：已验证且可能重复使用的接入、广播、刷新、回执、交接和恢复动作不得只留在聊天口头说明中。
- 已执行：将同一原则写入 `06-复盘与优化规则.md`，要求优先并入现有入口，保留适用条件、复制边界、预期结果、异常处理和权限限制，避免生成互相冲突的多个提示词。规则版本同步至 `2026-09-23.6`。
- 已验证：操作手册中的两种项目接入路径和新增留存原则已回读；未执行远端写入。
- English: Confirmed that the two project-onboarding procedures are already present in `01-操作者操作手册.md` and added a retention rule: verified reusable onboarding, broadcast, refresh, receipt, handoff, and recovery actions must not exist only as conversational explanations. The same rule is recorded in `06-复盘与优化规则.md`, requiring reuse of existing entries and preservation of scope, copy boundaries, expected results, failure handling, and permission limits. Workflow version synchronized to `2026-09-23.6`; no remote write was performed.

## 未发布：操作者项目接入简化

- 已执行：在操作者手册增加傻瓜式项目接入入口，将空白项目和已运行项目分别压缩为“先用 1A 建立总指挥”和“要求总指挥自动盘点并刷新现有窗口”两条路径；新专项任务只需在第一条消息使用一段最短接入句。
- 已执行：明确接入结果只由实际读取、角色确认、处理和回执证明；总指挥建立不等于旧窗口自动同步，平台未注入规则时仍需新窗口执行最短接入句。同步版本至 `2026-09-23.5`。
- 已验证：已回读新增操作说明与接收方门禁，确认不新增场景编号、不扩大权限、不要求操作者逐个维护任务清单；完整仓库质量检查待本轮完成后记录。
- English: Added a simplified operator entry for project onboarding. A blank project now follows “establish the commander with 1A first”; an existing project uses one request for the commander to inventory and refresh visible windows; new specialist tasks use one short onboarding sentence. Actual reading, role confirmation, processing, and receipts remain the only evidence of onboarding. Commander creation does not retroactively synchronize old windows, and a short onboarding sentence is still required when the host does not inject project rules automatically. Version synchronized to `2026-09-23.5`.

## 未发布：接收方强制处理门禁

- 已执行：将“收到广播或定向消息后必须实际处理”提升为所有工作流事件的统一接收方门禁。接收方必须识别事件、核对自身角色、完整读取消息及必要引用、执行范围内处理，或返回带具体缺口和恢复条件的 `BLOCKED`；`RECEIVED`、解释性答复、平台完成标记和空输出均不能代替处理完成。
- 已执行：明确已启用工作流的项目中，总指挥、普通任务和专项任务都继承收件、读取、处理、FIFO、回执和停止规则；专项任务不继承总指挥身份、中央调度权、中央写权或额外业务授权。同步更新总览、核心规则、自动化授权与风险分级、状态索引和轻量交接版本至 `2026-09-23.4`。
- 已验证：已回读统一门禁与规则刷新协议，确认角色继承和权限继承分离；尚未进行真实跨窗口广播实测，宿主是否执行空闲回合仍需单独观察。
- English: Added a universal receiver-side processing gate for workflow events. Receivers must identify the event, verify their role, fully read the message and required references, process the in-scope request, or return `BLOCKED` with a concrete gap and recovery condition. `RECEIVED`, explanatory text, platform completion markers, and empty output are not completion evidence. Enabled projects apply receipt, reading, processing, FIFO, receipt, and stop rules to commanders, ordinary tasks, and specialist tasks; specialists do not inherit commander identity, central dispatch/write authority, or extra business authorization. Updated the overview, core rules, automation/risk rules, state index, and lightweight handoff to `2026-09-23.4`. Static consistency was verified; real cross-window behavior remains untested.

## 未发布：规则刷新广播自动续处理

- 已执行：针对目标窗口把 `RECEIVED` 当作广播终点的问题，明确 `RECEIVED` 只是中间态；发送方必须在目标未返回合格 `COMPLETED` 时，自动发送一次绑定同一 `RULE_REFRESH_ID` 的续处理控制消息。
- 已执行：续处理只引用原刷新事件，不重复业务正文、不创建任务、不扩大授权；发送后必须等待并回读目标状态；仍无合格结果时登记 `WARN / FAIL / 不可达` 并停止该通信路线。同步更新总览、操作者入口、核心规则、自动化授权与风险分级、状态索引和轻量交接版本至 `2026-09-23.3`。
- 已验证：已回读六份规则文件，确认 `RECEIVED`、续处理、`COMPLETED` 和停止条件语义一致；未执行真实跨窗口自动续处理，宿主是否能自动触发下一回合仍需在下一次广播中实测。
- English: Clarified that `RECEIVED` is only an intermediate state for cross-project rule refreshes. If a target does not return a valid `COMPLETED`, the sender must automatically issue one continuation control message bound to the same `RULE_REFRESH_ID`; the continuation cannot duplicate business payloads, create tasks, or expand authorization. After one unsuccessful continuation, record `WARN / FAIL / unreachable` and stop that route. Synchronized the overview, operator entry, core rules, automation/risk rules, state index, and lightweight handoff version to `2026-09-23.3`. Static consistency was verified; real cross-window automatic continuation remains untested.

## 未发布：交接可行性预检与外部控制面边界修复

- 已执行：为场景 1C 增加正式交接可行性预检，区分可带限制继续与必须阻断；未提交成果保护摘要不再等同于正式封条来源或 Git 全量盘点。
- 已执行：允许中央控制面位于代码 `source_root` 外，以 `root_ref=external_control_plane` 和受控外部根目录绑定；仍要求路径边界、项目绑定、指纹和事实截点一致，且不授权修改外部项目源码。
- 已执行：`Prepare-Handoff.mjs` 支持 `preflight_only` 只读模式，并同步更新 `HandoffSeal.mjs`、schema、模板和操作手册；旧 v1/v2 只读标记 `LEGACY_UNVERIFIED`，迁移候选绑定旧链最后摘要，不补造历史。
- 已验证：封条 52 项、准备器 15 项、身份 16 项定向测试通过；未执行真实项目交接、Commit 或远端写入。全仓质量脚本是否仍受既有 PowerShell 解析故障影响，需在本轮综合验证中记录。
- English: Added a Scenario 1C handoff feasibility preflight and separated uncommitted-workspace protection summaries from formal seal sources and Git inventory. External control planes may now be bound outside the code `source_root` through `root_ref=external_control_plane` and a controlled root, while path, project, digest, and fact-cutoff checks remain mandatory and external source code remains out of scope. `Prepare-Handoff.mjs` supports read-only `preflight_only`; `HandoffSeal.mjs`, the schema, templates, and operator guidance are aligned. v1/v2 history stays `LEGACY_UNVERIFIED`, with migration candidates bound to the last legacy summary and no fabricated history. Targeted tests pass; no real project handoff, commit, or remote write was performed.

## 未发布：实战反馈触发工作流案例双轨反思

- 已执行：将“外部 AI、专项任务或场景五配对反馈触发公共工作流案例反思”确立为总指挥工作流的全局规则，不把它做成 2E/2C 的业务入口或额外填写项。
- 已执行：新增案例双轨要求，分别记录触发事实、提示词/分流/观测/授权/回执缺口、保留/删除/增加/改写建议、通用性证据、阻断和下一行动方；案例反馈不自动取得规则、代码、任务或远端写入授权。
- 已执行：将该门禁写入 2E 操作者入口、02 核心规则、2C 链路诊断标准和 09 跨任务回执规则。当前改动仅为本地规则与履历更新，尚未 Commit 或远端发布。
- English: Added a dual-track review requirement for Scenario 2E/2C feedback from specialist tasks, external AIs, or Scenario 5 pairings: close the current project issue and assess whether the real-world case exposes a reusable workflow defect. The case track records evidence, prompt/routing/observation/authorization/receipt gaps, keep/delete/add/rewrite proposals, generality evidence, blockers and owners. Case feedback grants no rule, code, task or remote-write authority. Local documentation only; not committed or published.

## 未发布：GitStateCompass 迁移后的项目边界

- 已执行：确认 GitStateCompass 已迁移到本仓库之外的独立项目；本仓库旧路径仅保留 README 和远端仓库指针，不再承载其代码、测试、夹具、网页原型或项目记录。
- 已执行：更新总指挥工作流边界规则：ChatGPT Workflows 继续只使用 `legacy-origin`；允许提交明确属于本仓库的两个迁移指针文件，`origin` 及独立项目源码、测试和输出不得进入本项目的暂存、Commit、Push、PR 或合并。独立项目的发布另行核对授权。
- English: Recorded that GitStateCompass has moved to an independent project outside this repository. The old path now keeps only a README and remote-repository pointer; it no longer carries product code, tests, fixtures, web prototypes, or project records.
- English: ChatGPT Workflows continues to use only `legacy-origin`. The two migration pointer files that belong to this repository may be committed here; `origin` and the independent project's source, tests, and outputs must not enter this repository's staging, commits, pushes, pull requests, or merges.

## 未发布：红队复核与任务化交接命名

- 已执行：明确红队复核是对抗式审查的一种反例驱动方法，不新增场景编号；公共规则、核心代码、权限、交接和不可逆动作优先使用执行者之外的独立 AI 复核，低风险任务不强制增加回合。
- 已执行：正式交接快照统一要求稳定项目/任务 slug、日期、材料形态和递增编号；禁止使用孤立的 `handoff.md`、`snapshot.md`、`final.md` 等无法区分归属的默认名称，同时保留机器可验证封条的固定命名合同。
- English: Clarified that red-team review is a counterexample-driven method within adversarial review, not a new scenario. Public rules, core code, permissions, handoff, and irreversible actions should prefer an independent AI reviewer outside the executor; low-risk tasks do not gain a mandatory extra round.
- English: Formal handoff snapshots now require a stable project/task slug, date, material type, and incrementing number. Generic names such as `handoff.md`, `snapshot.md`, and `final.md` are forbidden, while machine-verifiable seal filenames keep their fixed contract.

## 未发布：人工反馈分流与链路诊断成本确认

- 已执行：2E 由 AI 核对根因证据，完整 2C 启动前确认范围、成本与阶段停止点；明确未知反馈、累计尝试、额度中断和恢复边界，并纠正运行展示入口的旧编号。
- 已执行：补充偶发故障证据和按风险选择回归覆盖；文档改动不证明实际算法已修复，也不保证平台额度可观测或精确截断。本批为本地未提交修改，验证与独立审查结果见本轮交付。
- English: Added evidence-based routing from manual feedback to pipeline diagnosis, with scope, cost and stage confirmation before full diagnosis. Clarified unknown feedback, cumulative attempts, interruption recovery, intermittent failures and risk-based regression coverage, and corrected the run-preview scene reference. These local, uncommitted documentation changes do not establish algorithm correctness or guarantee quota visibility or exact enforcement; validation and independent review results are reported with this delivery.

## 未发布：公共 worktree 规则边界补充

- 已执行：明确 worktree 数量只能触发盘点，不能单独触发删除、归档、迁移或合并；活跃 worktree 数量仅作为可调整软目标。
- 已执行：明确默认复用已登记主工作区或短期分支，创建新 worktree 必须有并行、隔离、未提交成果保护、并排运行/比较、长时间运行或操作者指定理由。
- 已执行：将 Git 对象库垃圾对象、缺失索引/包文件警告与 worktree 生命周期分为独立事项，要求分别取证、制卡和授权。
- English: Clarified that worktree counts trigger inventory only; they do not by themselves authorize deletion, archival, migration, or merging. Any active-worktree target is a tunable soft goal.
- English: The default is to reuse the registered main workspace or a short-lived branch. A new worktree needs an explicit reason such as parallel work, isolation, protecting uncommitted results, side-by-side comparison, long-running execution, or user instruction.
- English: Git object-database issues such as garbage objects or missing index/pack files are separate from worktree lifecycle and require separate evidence, work items, and authorization.

## 未发布：场景五审阅回执闭环

- 已执行：明确标注“场景五”“场景 5A”或等价执行者—独立审查者请求时，接收窗口必须按场景五逐项审阅并发送正式回执；后续确认、质疑和补充证据继续归入同一事件轮次，直到明确收口或记录真实阻断，不能把工具完成标记或一次初始回执当作闭环。
- 已执行：补充唯一事件标识、状态回执、未决项、禁止动作和下一行动方要求；未指明场景的普通自检或只读解释仍不会自动触发场景五。
- English: Explicit “Scenario 5”, “Scenario 5A”, or equivalent executor–independent-reviewer requests now require the receiving window to perform the requested review and send a formal receipt. Follow-up confirmations, objections, and evidence remain in the same event until closure or a recorded real block; a tool completion marker or one initial receipt is not closure.
- English: Added requirements for a unique event identifier, status receipt, open items, prohibitions, and next action owner. Ordinary self-checks or read-only explanations without an explicit Scenario 5 signal do not enter this workflow.

## 未发布：场景模型建议的目录显示优化

- 已执行：将操作手册各场景标题后的模型建议改为标题下方的加粗正文，避免右侧目录重复显示推荐模型，同时保留场景内的可见提示。
- English: Moved each scenario's model recommendation from the heading into a bold line below it, keeping the navigation outline clean while preserving visibility in the scenario body.

## 未发布：操作手册场景模型起步建议

- 已执行：为 1A–1J、2–2F、3A–3D、4A–4J、5A–5D、6A–6B、Gen1–Gen2 增加模型与推理强度的起步建议。
- 已执行：采用“固定起步值 + 复杂度升级范围”：稳定的交接和常规场景给 Terra/Sol 的默认档位；链路排查、无上下文恢复、远端汇合和规则修复等变化场景写明升级条件，避免简单任务被强行交给高成本模型，也避免复杂任务被低档位误接。
- 已执行：明确模型建议不是强制路由；实际任务必须记录所用模型、推理强度、升级原因和未验证项。未修改远端、未 Commit、未生成新的正式交接附件。
- 未验证：不同模型在本项目真实交接中的效果仍需后续候选独立核验；本次只完成手册规则和记录更新。
- English: Added model/reasoning starting recommendations to every current operator-manual scenario. Stable handoff and routine scenarios use fixed Terra/Sol starting points; variable diagnosis, recovery, remote convergence, and workflow-repair scenarios specify escalation conditions.
- English: These are starting recommendations rather than mandatory routing. The actual model, reasoning level, escalation reason, and unverified items must be recorded. This update changes local documentation and handoff evidence only; it does not grant remote-write permission.

## 未发布：交接有效期与规则升级复杂度门禁

- 已执行：明确交接材料不按固定小时数自动过期；隔夜等待或不改变项目事实的文字聊天不会单独使材料失效，规则、中央状态、工作区、远端、授权、目标、断点或必要证据变化才会触发刷新。
- 已执行：要求候选以当前实际来源优先于附件摘要，发现附件、封条、状态索引、当前视图或中央工作项冲突时直接 `BLOCKED`。
- 已执行：增加规则升级门禁：只解决已复现问题，说明净收益和删减项，补最小验证，先验证旧流程兼容性再更新指纹，禁止半套新规则与旧封条混用。

## 未发布：交接控制面双入口与封条误判修复

- 已执行：为正式交接增加项目键精确绑定、显式 `handoff_ready` 门禁和历史控制面登记；未登记的第二个 `CURRENT`、登记内容漂移或项目键不匹配仍会阻断，不删除旧证据。
- 已执行：补齐交接候选失效门禁：候选在正式切换前被归档、取消、替换或失联时，旧评分、封条和附件只能保留为历史，不能继续复用；交接状态同时展示 `chain_status`、`control_status` 与 `handoff_ready`，避免把结构链 PASS 误当作可切换。
- 已执行：将 00/02/09/10 与轻量启动配置统一升版至 `2026-09-22.1`，让候选能区分本轮交接规则正文变化与旧指纹。
- English: Added an invalidation gate for pre-takeover candidate archival, cancellation, replacement, or loss of verifiability. Old scores, seals, and attachments remain historical and cannot be reused; handoff reports must show `chain_status`, `control_status`, and `handoff_ready` together.
- 已执行：允许同世代/同写者用 `CURRENT_ATTESTATION` 追加 `BLOCKED` 当前证明，保留低置信度事实截点并避免改写旧封条；`control_status=BLOCKED` 不会因结构链 `status=PASS` 被误判为可切换。
- 已验证：准备器 12 项、封条 51 项定向测试通过；当前链最新来源回算通过，但 `handoff_ready=false`、`switch_status=BLOCKED`，未生成或发送正式候选附件；未 Commit、Push 或切换调度权。
- 未验证：全仓库质量脚本当前退出 1，错误集中在既有故障案例 `Repair-CodexThreadArchive.ps1` 的 PowerShell 解析；本轮未修改该文件，也不把它写成交接控制面已修复。
- English: Added exact project binding, an explicit `handoff_ready` gate, and a hashed registry for historical control planes. Unregistered duplicate `CURRENT` records, registry drift, and project-key mismatches remain blocking. Same-writer `CURRENT_ATTESTATION` may now preserve a blocked fact cutoff without rewriting old seals. Targeted preparation and seal tests pass; the current handoff remains blocked and no remote or authority-changing action was performed.
- 已执行：准备器支持同一事件的失败重试；若封条已追加但外部附件尚未完整落盘，重试会校验并复用原封条，不重复推进序号或生成第二事件。
- 已验证：新增“附件重试复用封条”回归测试通过；准备器 14 项、封条 51 项定向测试通过。

## 未发布：长任务批次化与低打断执行规则

- 已执行：在 `02` 增加 `AUTO_BATCH / CHECKPOINT / HUMAN_GATE` 的最小判定和局部失败策略；同一契约、基线、授权和可机械验证链内连续执行，不因命令或微步骤逐次汇报。
- 已执行：在 `09` 复用该判定，并明确新增授权、事实漂移、远端/不可逆动作和人工语义验收才触发停顿；未改变远端授权或专项任务门禁。
- 已验证：`git diff --check` 与 `.github/scripts/Test-Repository.ps1` 均通过，规则版本和链接一致；未执行远端写入。

## 未发布：明确 ChatGPT Workflows 与 GitStateCompass 的远端边界

- 已执行：登记本项目只使用 `legacy-origin` 作为 ChatGPT Workflows 的远端候选；`origin` 和 GitStateCompass 独立项目内容明确排除在本项目提交和远端发布范围外，本仓库自己的迁移指针文件除外。
- 已验证：边界声明只允许迁移指针，不授权读取、修改或提交 GitStateCompass 独立源码；当时未执行远端写入。

## 未发布：经验库索引闭环与按需加载收敛

- 已执行：把跨项目经验索引加入项目启用声明和新项目初始化清单，明确它是可选共享来源；新项目记录相对路径、版本、修订和 SHA-256，缺失时只标记 `EXPERIENCE_INDEX_UNAVAILABLE`。
- 已执行：在 10 中定义经验索引四态（未加载/无匹配/已加载条目/索引不可用）、单任务单修订复用和写入前乐观校验；经验索引变化默认不触发完整规则刷新。
- 已执行：在轻量交接配置中明确经验库不属于固定全文来源；补充 `候选/` 目录占位文件，避免文档入口与实际目录不一致。
- 已验证：`git diff --check` 与 `.github/scripts/Test-Repository.ps1` 均通过；第二轮场景五交叉审查确认文档逻辑与引用链无阻断问题；未执行远端写入。

## 未发布：跨项目经验库的分层沉淀与并发门禁

- 已执行：新增 `总指挥工作流/跨项目经验库/`，包含经验索引、候选模板和中英双语说明；项目特有经验、脱敏候选和已采纳公共条目分层保存。
- 已执行：更新 00/06/09/10 与轻量交接配置，定义交接、重复失败、规则变更、稳定截点和自然语言明确要求的待审触发；关键词只产生候选事件，不自动公共化。
- 已执行：补充候选多写者追加、公共索引动态单写者、租约/乐观版本校验、冲突停止、按索引按需加载，以及本地 Commit、审核和远端 Push/PR 分层授权。
- 已验证：本批未写入任何真实项目经验、绝对路径、任务 ID或聊天原文；公共索引当前无已采纳条目，未执行远端写入。

## 未发布：修复精确路径被截图/文本误读的问题

- 已确认：本次故障不是文件系统或用户路径错误，而是 AI 把正确的下划线目录名误读成了额外的目录分隔符，并将未经原样核验的猜测写成结论。
- 已执行：在根 `AGENTS.md` 增加精确标识逐字保留、原样只读核验、截图与明确文本优先级及歧义阻断规则；在复盘规则中记录根因、预防动作和最小验收。
- 已验证：将使用带下划线目录名的真实现有路径与人为插入分隔符的错误候选进行只读对照；未修改用户路径、项目代码或远端状态。

## 未发布：空白任务的总指挥工作流自动发现与动态身份门禁

- 已执行：增加项目级 `总指挥工作流/工作流启用声明.md` 与 `新项目初始化清单.md`。总指挥工作流不再因目录存在、任务标题或任务 ID 被推断启用；未启用项目只使用全局省 Token 规则。
- 已执行：更新 `AGENTS.md`、第二代总览、核心规则和状态索引规范。空白专项任务先读取短入口、定位动态状态并完成握手；状态缺失/过期、身份不可定位或通信失败时只返回 `UNKNOWN/BLOCKED`，不猜测身份、不取得写入权。
- 已执行：将项目实例状态入口登记为被 `.gitignore` 排除的本地路径 `.codex-manual-cache/commander/AI状态索引.md`，初始状态明确为 `UNKNOWN/BLOCKED`，不伪造当前总指挥或授权。
- 已验证：完成启用、未启用、状态缺失和握手失败四类最小自动化启动测试；仓库质量检查与差异检查通过。现有未提交的 handoff.mjs 未被修改、暂存或提交。

## 未发布：跨窗口最小充分 Token 控制

- 已执行：在全局 Codex 指令中加入最小充分输出、按需读取、工具结果摘要和质量门禁规则；规则保持短小，不引入常驻压缩器。
- 已执行：在总指挥 Token 控制章节补充成功/失败输出的证据下限、复杂度路由和“减少重复与返工优先于盲目降档”原则。
- 已验证：仅修改规则与履历文件；未安装第三方 Skill 或代理，未宣称已获得实际 Token 节省率。既有未提交工具改动未纳入本次变更。
- 已执行：核对现有会话评估工具已支持本地输入、缓存、输出和推理 Token 快照；尝试通过 Windows `winget` 安装 RTK，但软件源更新失败，未启用 RTK。Headroom 等代理型工具仍按门禁保持未接入。
- English: Added a compact global baseline and commander-specific rules for minimal-sufficient output, scoped reads, summarized tool results, and evidence-preserving verification. No third-party compressor was installed and no measured token saving is claimed.

## 未发布：本地成果先整理到远端可执行状态

- 已执行：发布流程改为先在现有授权范围内连续核对、修复、验证并分组提交本地成果，不再要求操作者先批准 Git 技术方案；来源不明、删除意图不明、损坏、敏感或验证失败的对象只做局部暂停。
- 已执行：只有候选内成果已进入明确 Commit、待上传历史和精确引用已核对、验证与隐私检查有结果、远端基线有效时，才生成一次最终远端执行卡；Push、PR、Merge、Tag 和 Release 仍须按实际动作确认。
- 已验证：发布就绪契约定向检查、Markdown 链接、双语 README、路径可移植性与 PowerShell 语法通过；完整仓库检查被一份既有损坏的核心规则文件阻断，本条不能代签全库通过或远端发布就绪。
- English: Local release preparation now proceeds continuously within existing authorization: inspect, fix clear issues, verify, and create scoped commits without asking the operator to choose Git mechanics. Ambiguous, damaged, sensitive, or failing groups are isolated. A single remote execution card is produced only after the candidate is stable; remote writes still require action-specific approval.

## 未发布：故障库改为按人话现象命名

- 已执行：公开故障分类、案例文件夹和用户需要打开的记录文件改为按可见现象命名，例如 `TRB-005-转移旧对话后报错`、`TRB-006-发消息给AI任务却没回应` 和 `TRB-007-任务太长或网络报错`。
- 已执行：保留 `TRB`、`HTTP`、`SYS` 稳定编号与原有案例层级；同步更新公开链接、双语索引、展示页和故障库质量检查路径。
- 已执行：补齐历史记录和 8 个 HTTP 分流页遗漏的改名后总索引链接，避免读者从具体错误页返回旧文件名。
- 已验证：Markdown 链接和双语 README 检查通过。全库检查被一项独立的未提交总指挥规则改动阻断，不能据此声称全库通过。
- English: Renamed public troubleshooting categories, case folders, and user-facing record files around visible symptoms while retaining stable `TRB`, `HTTP`, and `SYS` identifiers. Links and bilingual README checks passed; an unrelated uncommitted commander-rule change blocks the full repository check.

## 未发布：一键交接工具的完成状态回读

- 已执行：等待接续任务完成时，除监听完成事件外，定时回读任务状态，降低事件未送达导致误判超时的风险。
- 已执行：隔离集成测试的恢复提示只允许读取临时测试文件，不再引用当前工作目录。
- 已执行：桌面项目 ID 与官方外部接口项目 ID 无法唯一对应时失败关闭；项目内任务不再尝试生成可能落到错误位置的接续任务，未归属项目任务仍可按原流程处理。
- 已执行：使用说明明确区分当前可用的扫描/未归属任务交接与暂不可用的项目内自动交接，并提示只有工具明确成功后才进入新任务。
- 已执行：新增 `--export-source` 只读导出入口，复用项目归属、活动状态和重复标题保护后输出可审计的交接导出信息；未创建接续任务或修改原任务。
- 已执行：增加 `--catalog-json` 只读目录输出；正式接管和隔离集成测试统一要求 `HANDOFF_QUALITY` 与 `HANDOFF_RECOVERY_STATUS`，并在离线自测中覆盖质量评级解析。
- 已验证：JavaScript 语法检查、离线 `--self-test`、差异检查和仓库质量检查通过；集成测试需启动 app-server 并创建隔离任务，本批未获得成功回执，不能代签集成通过。
- English: The handoff tool now polls continuation status, offers a read-only `--catalog-json` catalog, and requires both `HANDOFF_QUALITY` and `HANDOFF_RECOVERY_STATUS` for normal and isolated recovery prompts. Syntax, offline self-tests, diff checks, and repository quality checks passed; live integration was not confirmed because it requires an app-server and a temporary task.

## 未发布：Git 仓库状态罗盘产品方案

- 已执行：记录面向 Git 新手的本地优先、只读桌面工具产品方案，明确区分工作区、本地提交、远端跟踪引用和 GitHub PR。
- 已执行：定义 v0 技术验证门禁、v1 功能边界、隐私与只读契约、测试夹具及已接受风险；该方案不包含代码实现、创建远端仓库或任何远端写操作。
- 已审查：方案结论为 `PASS_WITH_ACCEPTED_RISKS`；旧建议必须在本地状态变化、监听丢事件或窗口恢复焦点后失效。Wails/WebView2 兼容性、构建体积、安装与签名仍须在后续样机中验证。
- English: Added the Git State Compass product proposal for a local-first, read-only desktop assistant for Git beginners. It defines v0/v1 gates, safety boundaries, fixtures, and accepted risks; no implementation or remote operation was performed.

## 未发布：一键交接工具的批量选择与重复保护

- 已执行：一键交接工具可对列表中的单个已确认密文故障任务交接；只有人工输入 `Y` 才会批量处理该列表。批量项彼此独立，活动任务和同项目同名接续任务会跳过。
- 已执行：接续标题按字符数截断并保留后缀；离线自测补充密文故障识别、标题长度和恢复状态解析检查。
- 已验证：`--self-test` 与 JavaScript 语法检查通过。未执行扫描真实任务、批量交接、创建接续任务或集成测试；`--help` 尚未实现。
- English: The handoff tool supports one selected confirmed encrypted-content case, or an explicit `Y` batch choice. It skips active tasks and duplicate continuation titles in the same project. Offline self-tests passed; real scans, handoffs, and integration tests were not run, and `--help` is not implemented yet.

## 未发布：Markdown 阅读器拖拽位置提示

- 已执行：文档条目拖到目标上半区时插入前方，下半区时插入后方；对应边缘显示实线，避免原先只能猜测插入位置。
- 已验证：Windows 无头浏览器回归通过，覆盖前插、后插、桌面和移动视图、深色模式、链接与外部请求边界。
- English: Markdown Reader drag-and-drop now inserts before or after the target based on pointer position and shows the matching edge. The Windows headless-browser regression passed.

## 未发布：故障资料入口改名与暂停工具标识

- 已执行：故障库一级分类和案例资料夹改为按用户实际看到的现象命名，保留 `TRB-xxx`、`HTTP-xxx`、`SYS-` 等稳定索引；根目录症状表、跨模块引用、双语 README 和质量脚本同步更新。
- 已执行：`TRB-005` 的旧迁移研究、当前不可用的修复工具和会新建接续任务的交接工具均改为明确状态名；删除两个已暂停的真实操作入口，并保留纯虚构自测与安全边界。
- 已验证：Markdown 链接、双语 README、路径可移植性、隐私边界和故障库 10 个案例的仓库检查通过；交接工具离线 `--self-test`、旧迁移研究的安全与分页谱系测试通过。未执行真实迁移、真实回滚或创建接续任务。
- English: The troubleshooting library now names categories and cases by visible symptoms while retaining stable `TRB`, `HTTP`, and `SYS` identifiers. TRB-005 clearly separates legacy research, an unavailable repair tool, and a handoff tool that creates a continuation task. Repository checks, synthetic tests, and the offline handoff self-test passed; no real migration, rollback, or continuation-task creation was run.

## 未发布：交接封条 v3 与正式附件原子门禁

- 已执行：封条新写入升级为 schema v3，拒绝跨序号时间倒退、`sealed_at < fact_cutoff`、事件 ID 复用、轮换准备时间越界和无变化 `CURRENT_ATTESTATION`；旧 v1/v2 链只读保留并明确标为 `LEGACY_UNVERIFIED`。
- 已执行：新增正式附件生成器，依次核对受跟踪工具、规则 manifest、真实来源根、唯一 CURRENT/HISTORY 结构、Unicode 路径、封条和二次漂移，再通过临时文件与不可覆盖链接原子生成 `final-*`；失败不留下正式附件，交付回执明确为 `GENERATED_NOT_DELIVERED`。
- 已执行：正式交接状态收敛为 `READY / READY_WITH_RESTRICTIONS / BLOCKED / COMPLETED`，未注册颜色码或近似拼写不得进入封条、交接结论和完成回执。
- 已验证：封条定向测试通过 49 项，正式附件测试通过 7 项，覆盖原事故的时间回退、事件复用、无变化重复证明、CURRENT/HISTORY 越界、中文/空格/组合字符及长路径、NFC/NFD 冲突、`core.quotePath` 两种设置、私有封条目录和仓库外交付边界。真实项目下一次交接仍需生成实例封条并回读，工具无法阻止绕过它的宿主写入。
- English: New handoff writes use schema v3 and reject timestamp rollback, invalid transition timing, reused event IDs, and no-change attestations. Legacy v1/v2 chains remain readable as `LEGACY_UNVERIFIED`. A new atomic artifact builder verifies the tracked tool, rule manifest, live sources, CURRENT/HISTORY structure, and Unicode paths before creating a non-overwriting `final-*` file; unregistered status aliases are not accepted.

## 未发布：正式交接材料提交顺序

- 已执行：正式候选附件改为先收敛唯一 CURRENT、登记封条元数据、保存来源并实时验证 `MATERIAL_PREPARED` 封条，再生成和回读 `final-*`；阻断期间只允许 `draft-*` 诊断材料，不得送候选评分。
- 已执行：明确封条工具路径与项目实例 `source-root` 分开定位，附件 SHA-256 保存在封条来源之外，避免回写中央来源造成自引用；CURRENT 只保留唯一当前视图，历史迁入 HISTORY 并保留回查指针。
- 待验证：规则和静态检查通过后仍需由真实项目在下一次交接中验证该顺序；规则不能阻止绕过工具的宿主级写入。
- English: Formal handoff attachments are now created only after the single CURRENT view is converged and a live `MATERIAL_PREPARED` seal passes. Blocked diagnostics use `draft-*` and cannot be submitted for candidate scoring. Tool lookup, project source-root resolution, attachment hashing, and CURRENT/HISTORY ownership are now explicit to prevent source drift and self-reference.

## 未发布：非空答复提前结束故障防护

- 已执行：新增 `TRB-010`，将“任务未闭环即进入非空最终答复”与 TRB-006 的跨任务空回合分开记录；同一事故中的目标载体未消歧作为独立故障面，不伪造共同根因。
- 已执行：多部分请求和本轮执行承诺在最终出口按“请求项—实际动作—证据—状态”核账；跨任务发送先确认目标是 Codex 任务、用户还是群聊。质量脚本同步增加 TRB-010 结构检查和关键规则短语。
- 未验证：仓库没有宿主 pre-final 拦截入口，也尚未实现会话级事后告警；本批静态验证不能证明真实回合不会再次提前结束。
- 遗留风险：故障知识库结构检查仍未覆盖既有 TRB-008/009；本批没有借新增案例改写这两个旧记录。
- English: Added TRB-010 for non-empty responses that end before the task is closed, distinct from TRB-006 cross-task empty turns. Multi-part requests and in-turn action commitments now require a request/action/evidence/status check before completion, while outbound messaging must resolve the target channel and entity type first. No host-level pre-final interceptor or session-level detector has been implemented yet.

## 未发布：事故证据优先回归验证

- 已执行：自动化验证现在先将操作者上一轮提供且相关的故障证据整理为最小回归清单，在可获得且获准的等价条件下逐项复现和验收，再运行常规回归。
- 已执行：结果单列“已复现且已修复、已复现但仍失败、未能复现、证据或环境缺失、常规验证、未覆盖或待确认”。常规测试通过不能替代对原事故的验收；敏感来源、受控环境、前台控制和远端动作仍须另获授权。
- English: Automation now prioritizes relevant incident evidence supplied in the prior operator round. It recreates and verifies each incident under available, authorized equivalent conditions before routine regression. Routine passing tests cannot substitute for incident acceptance, and missing evidence or environments remain explicitly uncovered.

## 未发布：2E 人工验收数据来源

- 已执行：场景 2E 的人工反馈模板新增“测试的数据来源（可选）”，可填无、附件、路径或链接；反馈匹配范围扩展到数据来源，状态索引的人工验收记录同步保留该字段。
- 已验证：仓库质量检查与 Markdown 差异检查通过；数据来源只是证据定位信息，不自动证明测试覆盖、数据有效或验收通过。
- English: Scenario 2E now includes an optional test-data-source field. It can point to none, an attachment, a path, or a link; the field supports evidence traceability but does not itself prove coverage, data validity, or acceptance.

## 未发布：本地检查点与 Tag 策略

- 已执行：将“以可独立核验阶段建立本地 Commit、远端同步按实际协作或发布需要另行决定”写入总览、操作手册和核心规则。普通 Commit 默认不打 Tag；仅在已验证发布、明确回滚锚点或操作者指定稳定里程碑时建立中文本地 Tag，且不会自动推送。
- 已验证：本批工作流规则与封条校验通过现有仓库质量检查；本次为规则迭代检查点，不建立 Tag，也不执行远端写入。
- English: Local commits are now the default durable checkpoints for independently verifiable stages, while remote synchronization remains separately authorized and need-based. Tags are Chinese local markers only for verified releases, explicit rollback anchors, or operator-designated milestones; ordinary commits are not tagged or pushed automatically.

## 未发布：跨项目规则刷新接纳协议

- 已执行：操作者可用自然语言指定规则刷新目标与排除对象；发送方生成唯一 `RULE_REFRESH_ID`，把已发送、`RECEIVED`、实际重新加载、项目内耐久登记和合格 `COMPLETED` 分层核账。版本号与 SHA-256 只证明内容身份，不能代替语义接纳。

## 未发布：首次手动刷新事件封套修正

- 已执行：修正首次手动规则刷新提示词，要求发送前填写真实 `RULE_REFRESH_ID`、规则根、旧/新版本、manifest 摘要、变化范围、读取深度、允许写入范围、排除项和失效条件；仅读取测试可明确使用“允许写入范围：无”。
- 已执行：明确静态广播包不能单独充当刷新事件；占位符未替换或来源无法核验时，接收方只能返回 `WARN/BLOCKED`，不得猜测或伪造登记。
- 已验证：工作流刷新契约测试覆盖手动启动模板，避免说明包与可复制提示词再次脱节；未执行 Commit、Push 或其他远端写入。

## 未发布：规则刷新 manifest 来源与人话回执

- 已执行：新增可回读的 `规则刷新manifest.json`，事件封套同时携带 manifest 摘要和来源路径；接收方找不到 manifest 原文时必须返回 `WARN`，不能只凭哈希宣称一致。
- 已执行：规则刷新回执改为“操作者摘要 + 机器核验详情”两层结构，先说明是否接纳、真实阻断和下一行动方，再保留审计字段。
- 已验证：刷新契约测试 `9/9 PASS`，manifest 逐条规则摘要核验通过；未执行 Commit、Push 或远端写入。

## 未发布：规则刷新状态与结果正交化

- 已执行：明确 `RECEIVED/COMPLETED` 只描述处理进度，`PASS/WARN/FAIL` 描述处理结果；只读处理已结束但无耐久写入授权时必须返回 `COMPLETED + WARN`，不得退回 `RECEIVED`。
- 已执行：机器核验详情默认不超过 12 条，正常文件只报告 manifest 匹配和数量，异常项才展开；操作者摘要同时区分“本次处理”和“耐久接纳”。
- 已验证：刷新契约测试 `10/10 PASS`，新 manifest 逐条摘要核验通过；未执行 Commit、Push 或远端写入。

## 未发布：规则版本与 manifest 同步门禁

- 已执行：将规则版本提升为 `2026-09-24.1`，并在 `规则刷新manifest.json` 中登记同一 `rule_version`；内容变化后不再沿用旧版本号。
- 已执行：版本一致性检查新增 `09`，刷新契约同时核对 00/02/09/10/轻量配置与 manifest 的版本一致性。
- 已验证：规则版本、manifest 十项来源和总摘要一致；仓库质量检查通过。旧刷新事件及旧 manifest 摘要自动失效。

## 未发布：规则广播简化为纯加载

- 已执行：规则广播与项目接入、身份、CURRENT、唯一写者、配置迁移、耐久登记、交接和封条完全拆分。操作者只发送“规则更新指令 + 第二代规则路径”；项目历史问题不得让加载结果变成 `WARN/BLOCKED`。
- 已执行：规则加载只返回 `PASS/FAIL`。规则根自洽即回复“已更新到 <版本>”；只有路径不可访问、必需文件缺失/哈希不一致、读取期间漂移或更高优先级冲突才失败。
- 已执行：增加广播前冻结门禁；维护者完成修改、版本、manifest 和质量检查后才允许广播，广播期间不得继续修改来源。项目迁移清单改为另行授权后使用。
- 已执行：刷新 manifest 与交接 manifest 解耦，覆盖 00—11、轻量配置、广播包和回执模板共 15 项核心工作流文件。
- 已验证：规则刷新契约 `11/11 PASS`，完整刷新 manifest 逐项匹配；未执行 Commit、Push、远端写入或实际广播。
- 已执行：目标总指挥按影响范围读取受影响标题，范围无法可靠限定时才全文回退；完成回执必须列出实际读取范围、项目化行为变化、冲突/缺口、受限动作、本地记录回读和失效条件。一次完成回执不产生业务恢复、远端授权、运行验收或未来必然遵从的保证。
- 已验证：规则版本统一为 `2026-09-19.3`；仓库质量检查、40 项封条测试、Markdown/路径/隐私契约和 `git diff --check` 通过。本批未重新广播、未修改其他项目、未 Commit、未 Push。
- English: Cross-project rule refreshes now separate delivery, receipt, actual reload, durable project-local recording, and accepted completion under one `RULE_REFRESH_ID`. Hashes prove content identity only. A valid completion must report what was read, project-specific behavioral impact, conflicts, restrictions, record readback, and invalidation conditions; it does not restore business work, grant remote authority, or guarantee future compliance.

## 未发布：四阶段总指挥换任与封条轮换

- 已执行：把正常换任固定为“旧总指挥准备并冻结材料 → 新候选只读核验 → 操作者停止或归档旧总指挥 → 第二段确认后正式登记”。候选阶段旧任务仍存在及 `active → idle` 不再单独造成置信度降级。
- 已执行：封条 schema 升级为 v2，区分候选核验、`MATERIAL_PREPARED` 和 `TAKEOVER_COMPLETED`；正式跨世代写入必须消费在旧来源仍可回算时生成的不可变轮换意图。
- 已执行：链校验区分历史结构链与最新实时来源，拒绝缺失、篡改、重复、错误前序及过期未消费的轮换意图；`--history-only` 明示最新来源未检查，不能作为 READY/COMPLETED 凭证。旧格式首次迁移用 `CURRENT_MIGRATION` 建立当前序号 1；同一写者更新 current 后用 `CURRENT_ATTESTATION` 追加证明，不伪装换任。
- 已验证：封条合成测试通过 40 个案例，覆盖四阶段换任、pending intent、首次迁移、同世代重新证明、历史来源分层、CAS 与来源漂移。真实平台换任与跨任务确认在本轮广播后另按实际回执报告；未执行 Commit、Push 或远端写入。
- English: Formal commander rotation now follows four stages: the old commander freezes and seals the handoff, the candidate performs read-only verification, the operator stops or archives the old commander, and the candidate completes registration only after the second confirmation. Schema v2 requires a pre-update immutable transition intent for generation changes and uses `CURRENT_ATTESTATION` when the same writer re-attests updated current sources. The 40-case synthetic suite passed; no commit, push, or remote write was performed.

## 未发布：项目配置引用未注册模型提供商故障记录

- 已执行：新增 `TRB-009` 中英文脱敏记录，说明任务保存的 provider ID 与用户配置注册键不一致时，桌面端可能无法加载任务并反复显示 `Model provider 'OpenAI' not found`。
- 已验证：保留原 provider 配置并增加匹配别名后，目标任务由 `notLoaded` 恢复为 `idle`；公开记录未保留真实任务名称、配置原文、凭据或本机路径。
- 未验证：尚未发送新消息做业务回归，未取得网络请求日志或桌面端精确版本；本案例不能证明闪烁期间存在高频远端请求，也不能自动推广到其他任务。
- English: Added a sanitized bilingual `TRB-009` record for a task whose saved provider ID did not match the registered user-configuration key. Preserving the existing provider and adding a matching alias restored the task from `notLoaded` to `idle`. A fresh-message regression, network-request evidence, and the exact desktop version remain unverified; the record excludes the real task name, raw configuration, credentials, and machine-specific paths.

## 未发布：跨任务成果运输、授权请求与写入租约分流

- 已执行：把跨任务写入协作分为 `WRITE_HANDOFF`、`AUTH_REQUEST`、`LEASE_TRANSFER`；没有项目目录写入租约不再被表述为缺少用户业务授权。
- 已执行：非写者通过结构化成果交接把已核验内容、目标落点、证据、禁止项和回执要求交给现任写者；正常路径压缩为一次入口核对、一次交接、一次写入回执。
- 已执行：租约只保存在现有权威入口，中央索引仅保存指针和聚合字段；恢复时区分 `active/inProgress`、`idle`、`archived/notFound`，确认旧写者停止且无在途或结果未知写入后才转移租约。
- 边界：三类事件不产生彼此的权限；租约不扩大读取、Git、远端、发布、费用或自动化授权。规则版本和指纹变化会使旧交接快照按既有条件失效。
- English: Cross-task write coordination now separates `WRITE_HANDOFF`, `AUTH_REQUEST`, and `LEASE_TRANSFER`. Missing a directory lease is no longer reported as missing user authorization. Verified results move to the current writer through one structured handoff; lease state remains in the existing authoritative entry, while the central index stores only a pointer and aggregate fields. Lease recovery distinguishes active, idle, archived, and unavailable task states and requires the old writer to be stopped with no in-flight or unknown writes. None of the three event types grants the permissions represented by another type.

## 未发布：Markdown 阅读器远端相对链接回退

- 已执行：普通文件重新载入保留远端地址；不再凭安全新窗口的返回值误报弹窗被阻止。此批仅本地收口，远端发布待确认；真实远端页面与操作者体验未代签验收。
- English: Reloading a session file retains its remote URL. Secure window opening no longer misreports popup blocking based on its return value. This batch is finalized locally; remote publication awaits approval, and live remote content and user acceptance remain unverified.

- 已执行：为本地 Markdown 阅读器增加当前文档远端页面地址设置；已载入目标仍优先在阅读器内跳转，未载入的相对链接可按 `URL` 规则解析后在新标签页打开。
- 已执行：远端地址按文档保存，不硬编码仓库、账号或分支；只在用户点击后打开，不自动下载远端内容；未配置时保留原有离线行为。
- 已验证：阅读器语法与资源检查通过；Windows 无头浏览器回归通过，覆盖远端相对路径、中文路径/锚点编码、本地候选与远端候选共存、页面异常和外部请求检查。
- 边界：浏览器是否允许新标签页、远端仓库权限、远端页面当前内容和 GitHub 锚点实际显示效果仍由浏览器/远端服务决定；本批未执行 Commit 或远端写入。
- English: Added a per-document remote page URL for the local Markdown reader. Loaded targets still navigate locally; unloaded relative links resolve with standard URL rules and open in a new tab. The URL is stored per document, never hardcodes a repository or branch, and is used only after an explicit click; unset configuration preserves offline behavior. Syntax/resource checks and the Windows headless browser regression passed, including remote relative paths, encoded Chinese paths/fragments, local/remote candidate coexistence, page errors, and external-request checks. Browser popup policy, repository permissions, remote content, and GitHub anchor rendering remain environment-dependent; no commit or remote write was performed.

## 未发布：总指挥交接控制面封条与分层验收

- 已执行：把交接结果拆为 `control_handoff_confidence`、`switch_status`、`runtime_acceptance_status` 和 `professional_acceptance_status`；运行或专业验收未知时，只限制依赖它们的动作，不把未知代签为通过。
- 已执行：新增版本化 `HANDOFF_STATE.schema.json`、私有不可变封条链工具和交接合成测试。封条绑定世代、写者、单调序号、前序摘要、事件 ID、同截点来源摘要、`source_digest_status`、工作区/Git/远端基线和失效条件；写入使用独占锁、临时文件、flush/fsync、改名与 expected-previous CAS。
- 已执行：校验拒绝未知字段、危险路径、序号/摘要链断裂（包括首条序号不从 1 开始）、文件名与正文不一致、同世代换写者、同写者伪造新世代、残留锁或临时文件、不一致事实截点、远端失败、未回算来源、来源未验证或旧写者未停止；旧格式没有新封条时只能作为 `CONTROL_UNKNOWN` 迁移候选。
- 已验证：`node .github/scripts/Test-HandoffSeal.mjs` 通过 25 个合成案例，包含独立来源根目录的真实 SHA-256 回算、两个 Node 进程的锁/CAS 竞争、来源变更阻断、损坏 JSON、残留 `.tmp` 与残留锁；`node .github/scripts/Test-HandoffIdentity.mjs` 通过 16 个案例；仓库质量检查、Markdown 链接检查、双语 README、PowerShell 语法和 `git diff --check` 均通过。Markdown 检查同时修复了 Windows PowerShell 对无 BOM UTF-8 中文链接的误读。
- 未验证：同步盘/网络文件系统的真实占用时序、冲突副本策略、断电或崩溃恢复、宿主级写入拦截、真实任务切换或运行/专业验收；这些结果不能由本地合成测试代签。
- 验证边界：Windows PowerShell 5.1 已通过路径、Markdown 和双语 README 阶段，但随后在既有 `Repair-CodexThreadArchive.ps1` 的现代 PowerShell/JavaScript 语法处失败；因此没有把 5.1 全量仓库检查标为通过。PowerShell 7 等价检查已通过。
- 边界：本批仅修改本地工作流规则、模板、校验脚本和履历，未 Commit、Push、创建或修改远端对象，也未修改产品代码。
- English: Handoff results are now separated into control confidence, switch status, runtime acceptance, and professional acceptance. A versioned schema and private immutable seal chain bind generation, writer, sequence, predecessor digest, event, same-cutoff source digests, workspace/Git/remote baselines, and invalidation conditions. Deterministic tests cover 25 seal cases, including rejection of a chain that starts after sequence 1, SHA-256 recomputation from a separate source root, a two-process lock/CAS race, source drift, malformed JSON, leftover temporary artifacts, and stale locks. Real synced/network-storage contention and crash recovery, host-level fencing, real task switching, and runtime/professional acceptance remain unverified. This batch changed only local workflow rules, templates, validators, and the changelog; no commit or remote write was performed.

## 未发布：高资源验证分型

- 已执行：高资源、浏览器或模型验证在任务卡中先声明“流程／生成效果／两者”。流程只覆盖入口、交互和运行状态；生成效果必须单列素材清单、原图哈希、模型/资产身份与参考或人工判据。
- 已执行：缺少生成效果所需素材、样本或判定标准时，自动降级为流程、运行身份或接口验证，不能把 Playwright、截图、CI 全绿或页面点击成功写成算法效果验收。
- 已验证：测试手册将代码/资源到位、运行恢复、实际生成效果和人工验收分层报告；仓库检查锁定上述关键表述。
- English: High-resource validation now declares whether it covers workflow behavior, generated output quality, or both. Missing material, sample, or acceptance evidence restricts conclusions to workflow, runtime identity, or interface checks; browser automation and green CI cannot stand in for output-quality acceptance.

## 未发布：可复用故障的外部资料与本地收口

- 已执行：涉及外部产品/版本、证据不足、连续失败或可复用规则时，才触发一次有边界的公开资料检索；来源、版本、日期、支持事实和未证实部分分开记录，网友猜测不直接升级为结论。
- 已执行：达到故障库收口门槛后优先增量更新已有案例；只有新且可复用的问题才按命名规则新建记录，一次性小问题留在任务记录或变更日志。
- 边界：检索前脱敏；发帖、评论、Issue、上传和其他远端写入仍需单独授权。本地故障库收口不产生远端发布授权。
- English: Public research is triggered only for reusable, externally dependent, under-evidenced, or repeatedly failing problems. Existing incident records are updated before creating new cases; unverified discussions remain references, and any public posting still requires separate authorization.

## 未发布：发布候选的存储环境基线

- 已执行：自动化测试最小契约新增操作系统、运行时或 shell、普通本地/同步/网络文件系统、实际路径长度和已知平台限制；未知环境只限制依赖它的结论，不自动判定产品失败。
- 已执行：发布候选验证绑定精确包 SHA-256 与文件清单，先从全新短路径非同步目录建立基准；源码目录、旧解压副本和同名旧包不能代签。声明支持同步目录或网络文件系统时，再用同一候选做单变量兼容性对照。
- 已执行：同一测试装置错误连续两次后转既有链路诊断标准，区分路径限制、文件系统竞争、测试装置和产品行为，找到第一处可靠偏差后再修；不得把未经同包、同输入对照的换目录后通过、延长超时或重复全量测试当作故障已解决。
- English: The testing contract now records the operating system, runtime or shell, storage type and effective path length. Release validation binds the exact package hash and manifest, establishes a baseline from a fresh short non-synced extraction, and uses the same package for any claimed sync or network-storage compatibility check. Two repeated harness failures must enter the existing causal diagnosis flow before further fixes.

## 未发布：Windows SessionDesk dev.10 同步盘兼容修复

- 已确认：旧清单迁移后的页面超时来自同步盘短暂占用 `tasks.json`，接口返回共享冲突并留下 `tasks.json.pending`；服务快速重启时，`server.lock` 也可能被同步程序短暂占用。过深解压路径触发的 Windows PowerShell 5.1 路径限制是另一项独立环境问题。
- 已修复：原子写入把临时文件写入和正式替换分成有限 `IOException` 重试；服务锁获取也采用有限重试。持续失败仍抛出错误，快照保存失败仍对页面可见，`FileShare.None` 单写者约束保持不变。
- 已验证：同步盘最小迁移流程修复后连续 10 次返回 HTTP 200；精确的 10 文件 clean ZIP 在非同步短路径完整通过 47 项自动化模拟测试，`errors=[]`、`external=0`，未包含 `.local`、任务清单或连接文件。候选 SHA-256 为 `8C4D2E1C68A68C7B37A0F3977431704D99BA86A7A65AF5A018117D8EFC8BE0CC`。
- 边界：完整回归仍是合成数据，不能代表所有电脑、同步软件和真实会话。同步盘内的完整测试还可能因测试脚本直接写入夹具时被占用而失败，因此发布验收使用从精确 ZIP 解压出的非同步短路径副本。
- English: Added bounded retries for transient sync-folder sharing violations during atomic state writes and single-writer lock acquisition. Persistent failures remain visible. The exact ten-file clean ZIP passed all 47 synthetic checks from a non-synced short path with no page errors or external requests; its SHA-256 is `8C4D2E1C68A68C7B37A0F3977431704D99BA86A7A65AF5A018117D8EFC8BE0CC`. Coverage does not extend to every machine, sync client, or real session.

## 未发布：工作流规则统一写入门禁

- 已执行：规则、模板、检查脚本和根 `AGENTS.md` 的写入、暂存与 Commit 收归当前唯一总指挥；其他任务窗口只能回传带问题、事实、精确建议位置、影响、验证、风险和证据指针的建议包。
- 已执行：只有操作者完成正式总指挥换任，新的登记总指挥才能取得该写入权；同账号、专项委派、独立审查、通信回执和一般维护授权均不能例外。
- 已验证：仓库质量检查将核对这条职责边界的关键文字。该检查证明规则未被删改，不保证宿主平台强制阻止其他窗口写文件。
- English: Centralized writes, staging, and commits for workflow rules, templates, checks, and the root `AGENTS.md` under the currently registered sole commander. Other task windows may only return an evidence-backed proposal. The authority transfers only through a formal commander handoff; the repository check detects missing contract text but cannot enforce host-level file permissions.

## 未发布：事件触发的规则刷新回执

- 已执行：把“重新温习规则”实现为事件触发的 `RULE-REFRESH` 短回执。新任务/角色、上下文压缩或恢复、契约/场景/范围/风险/授权变化、长任务批次切换、高影响动作和最终汇报前，重新核对短状态、规则路径、指纹及当前动作的关键标题。
- 已执行：刷新结果记录触发原因、实际回读范围、`PASS / WARN / FAIL`、冲突缺口、受影响动作和下一失效条件。未实际回读、输出截断、路径不可访问或写入失败不能登记通过。
- 边界：采用稳定事件节点，不按固定分钟、消息数或工具调用后台轮询。该机制能留下重新加载证据并发现旧规则，不能直接控制模型注意力，也不能证明后续动作必然遵从。
- English: Added an event-triggered `RULE-REFRESH` receipt for task/role start, context recovery, scope or authorization changes, long-task batch transitions, high-impact actions, and final reporting. It records fingerprints, actual reread scope, outcome, gaps and expiry conditions; it is auditable evidence of reloading, not a guarantee of model attention or compliance.

## 未发布：Windows SessionDesk dev.10 发布前证据清单

- 已执行：新增唯一的 47 项命名自动化模拟测试清单，明确排序、刷新和角色分组属于该清单内的覆盖内容，不再与其他统计口径重复相加。
- 已验证：对 SHA-256 为 `8C4D2E1C68A68C7B37A0F3977431704D99BA86A7A65AF5A018117D8EFC8BE0CC` 的 10 文件候选 ZIP，在全新短路径非同步目录运行候选基线的测试脚本，结果为 47/47、`errors=[]`、`external=0`；非合成启动返回 `0.2.0-dev.10` 和 `local-readonly`，受控退出成功。现有公开截图的版本、布局和主要控件与该副本一致，但截图本身不证明构建哈希。
- 边界：运行时、ZIP、测试脚本或存储位置变化都会使这份结果失效；自动化模拟不代表所有设备、同步客户端或真实会话。
- English: Added a single manifest of 47 named automated simulation checks, with sorting, refresh, and role grouping counted only within that set. The exact ten-file ZIP with SHA-256 `8C4D2E1C68A68C7B37A0F3977431704D99BA86A7A65AF5A018117D8EFC8BE0CC` passed 47/47 checks from a fresh short non-synced extraction, with `errors=[]` and `external=0`. A non-synthetic startup reported `0.2.0-dev.10` and `local-readonly`, then stopped cleanly. The public screenshot matches its version, layout, and primary controls, but does not prove the build hash.

## 未发布：Windows SessionDesk dev.10 本地发布候选

- 已执行：将工具中英文 README 的测试数量从 45 项改为实际记录的 47 项自动化模拟测试，并明确这些测试不代表覆盖所有电脑、系统环境或真实会话。
- 已执行：旧 dev.10 ZIP 以原 SHA-256 保留为历史测试产物；从当前源码重新生成 10 文件候选包。新包 SHA-256 为 `D3F8C0A3B82EB8E13902FA08A2A336059A1C91D0ABFDCE678CD24042E2357B55`，不含 `.local`、任务清单、连接文件或已检出的机器专属路径。
- 已验证：新 ZIP 在短路径解压后通过服务启动、版本显示、任务保存、虚构查询、详细报告、零页面错误/外部请求和界面退出等 8 项冒烟检查。现有公开截图与当前 dev.10 的版本、控件和布局一致，但截图不含构建哈希，不能证明来自这个精确 ZIP。
- 未验证：本轮完整 47 项重跑在“旧版任务迁移后等待页面”处发生不稳定超时，没有形成新的全通过凭证；此前的 47 项通过记录继续作为历史证据，不能替代本轮结果。过深解压路径还会触发 Windows PowerShell 5.1 路径长度限制，继续要求解压到较短路径。
- English: Updated both tool READMEs from 45 to 47 automated simulation checks and stated their coverage limits. Rebuilt the ten-file dev.10 ZIP from current source, preserved the old candidate by its original hash, and passed an eight-step smoke test after extracting to a short path. A fresh full 47-check run remains unverified because the harness timed out after legacy-task migration; the screenshot matches the current dev.10 interface but cannot prove exact ZIP provenance.

## 未发布：下一步建议改为可直接执行的交棒

- 已执行：日常汇报出口现在必须区分三种情况：AI 在授权内直接继续、操作者按明确步骤手动操作、操作者复制完整提示词发给 AI。只列项目待办不再算合格的下一步建议。
- 已执行：手动操作必须说明位置、步骤或命令、目的、成功表现和异常反馈；需要另发消息时，必须提供标题为“可直接发送”的独立文本块，并预填对象、范围、禁止项和验收标准。
- 已验证：`git diff --check` 与仓库质量脚本通过。本批只修改本地工作流规则、耐久检查和履历，不涉及远端写入。
- English: The daily reporting exit must now distinguish work the AI should continue within existing authorization, explicit manual steps for the operator, and a complete prompt the operator can send to an AI. A bare project to-do list is no longer an acceptable next action.

## 未发布：压缩恢复后的重复创建防护

- 已执行：登记一次总指挥在上下文压缩后恢复已完成教学目标、再次调用 `create_thread` 并生成第二个独立任务的现场；两个任务各执行一次，不是原教学窗口自行重跑。
- 已执行：每次创建前按来源请求、规范化目标和交付类型核对近期相关任务；复用初始化中/进行中任务，回读未交付的既有结果，已交付任务只有在操作者本轮明确要求重跑时才能重建。
- 已执行：发生上下文压缩或恢复后，旧创建计划失效；必须重新核对最新有效请求、完成回执和任务映射。第二次实际运行使用 Sol，现有证据不支持把 Terra 作为根因。
- 已验证：`git diff --check` 与仓库质量脚本通过；本批没有重放真实创建流程，也没有修改 Codex 宿主调度器，行为级防护的真实运行效果仍待验证。
- English: After context compaction, the coordinator restored a completed teaching request and called `create_thread` again, producing a second independent task. Task creation now checks the source request, normalized objective, delivery type, existing task state, and completion receipt; any pre-compaction creation plan must be revalidated before execution.

## 未发布：授权说明、连续执行与本地等价 CI 验证

- 已执行：授权确认在精确字段前先用人话说明拟做动作、原因、预期改变、风险/资源/耗时、成功结果与异常停止或所需反馈；该概览不替代精确授权卡，也不把进度更新伪装成授权请求。
- 已执行：明确普通进度告知不要求操作者逐阶段回复或暂停。只有新授权、人工决策、明确停止条件或无法限定影响的异常才等待反馈。
- 已执行：项目提供可本地复现的受影响 CI Job 时，优先执行等价 Job；无法等价时，说明浏览器、服务、权限或环境差异的限制。规则不要求全量 CI 或特定项目参数。
- 已验证：同步更新模板、授权规则、测试手册和静态耐久契约；来源项目的 PR、提交、浏览器、DOM、测试文件与 CI 结论均未写入本仓库。
- English: Authorization requests now start with a plain-language summary of the action, rationale, expected change, risk/resources/time, successful result, and stop or feedback path. Routine progress updates do not pause authorized work. When a project provides a reproducible local command for an affected CI job, run that equivalent job first or disclose the environment gap.

## 未发布：场景 2C 的可选诊断证据

- 已执行：场景 2C 增加可选诊断证据字段和“行车记录仪”说明，明确日志、trace、请求标识、阶段产物或后台观测不是入场券；AI 能自行取得时不要求操作者重复提供。
- 已执行：有限记录先冻结版本、输入和现象，再做少量受控尝试；刷新、换输入、改参数或切模式前按覆盖边界及时导出。日志缺失只暂停依赖它的归因，日志存在也不能代替原始输入、运行身份、人工观察、可信真值或可证伪根因验证。
- 已执行：补充页面内存记录的刷新提示：普通刷新、关闭或离开页面前先保存；硬刷新只用于怀疑前端资源缓存或 AI 明确要求取新资源，不作为日常复现或日志保存步骤。
- 已验证：规则只补充 2C 操作者入口与既有链路诊断手册，没有复制 09 连续执行或 10 规则复用；差异检查与仓库质量检查通过。来源项目的端口、路径、容量和产品字段未进入通用规则。
- English: Scene 2C now treats logs, traces, request identifiers, stage artifacts, and backend observations as optional evidence rather than an entry requirement. The AI acquires accessible evidence first, requests minimal operator steps only when necessary, preserves bounded records before state changes, and never treats a log as ground truth or causal proof.

## 未发布：功能删减的影响面与测试契约门禁

- 已执行：自动化测试手册要求在删除、隐藏、改名或迁移功能前，沿实际引用核对共享组件、公共接口、运行时契约和测试消费者，不把单一页面通过当作影响面完整。
- 已执行：CI 失败区分真实产品回归、合法需求变化后的过期测试契约、测试装置或环境错误及有证据的时序波动；修正测试不得只为变绿削弱断言。受影响测试文件或等价测试单元须完整运行，但不机械扩大为整库或高资源测试。
- 已执行：删除类需求使用“目标不存在或不可达 + 保留的关键业务行为仍正确”的组合证据；项目组件名、DOM 和具体测试写法不进入通用规则。
- 已验证：差异检查与仓库质量检查通过；本次只更新工作流文档和静态耐久契约，未在来源项目重跑产品测试。
- English: The testing guide now requires dependency-aware impact checks before removing or hiding behavior, classifies CI failures before changing assertions, runs the affected test file or equivalent unit without forcing a full-suite run, and pairs absence checks with evidence that retained behavior still works.

## 未发布：PR 最终事实与本地 amend 的披露边界

- 已执行：PR 标准明确区分从未对外可见的本地 amend、已 Push/进入 PR、CI、审阅、其他远端引用或被协作者取得的旧 Head，以及未外发但涉及安全、隐私、数据处置的旧 Head。前者的 PR 正文只描述最终 Head；已对外可见者必须如实说明相对上次可见 Head 的实质增量并重新核验；未外发的敏感处置事实保留在本地受控审计记录，PR 只写最终 Head 必需的脱敏影响、修复和剩余风险。
- 已执行：不要求逐次记录纯本地排版或措辞试错；既有本地任务状态或受控审计记录保留最终 Head、验证证据，以及会影响安全、隐私、数据、范围或验证有效性的事实，避免把本地日志当作远端协作记录的替代品。
- 已验证：本次仅合并进现有“精确 Head”条款，没有新增平行流程或规则文件；仓库质量检查与差异检查通过。
- English: The PR standard now distinguishes a purely local, never-visible amend; a prior head that was pushed, entered PR/CI/review or another remote reference, or reached collaborators; and a never-visible head involving security, privacy, or data handling. Only the final head belongs in the first PR narrative. A previously visible head requires a truthful incremental update and renewed checks; a never-visible sensitive case stays in controlled local audit records, while the PR contains only the necessary redacted impact, fix, and residual risk.

## 未发布：跨任务回执按回合排队并隔离契约

- 已执行：把不可抢占边界从整个长期任务缩小到正在运行的当前回合。回合执行中收到的跨任务消息进入 FIFO 队列；本回合完整输出后优先处理队列，再恢复原任务断点。窗口已处于回合间空闲点时，即使原任务仍有后续步骤，也不能阻塞回执。
- 已执行：每条跨任务消息使用独立事件契约，不得与接收窗口原任务合并目标、范围、授权、事实或验证结论。规则与故障记录已补充截图所示的“长期任务阻塞回执”和“外部审查混入本地画像任务”两类现场现象。
- 待验证：本批只修正文档行为契约与静态质量检查，未修改 Codex 宿主调度器，也未进行真实跨窗口消息试验；空回合等底层故障仍保持未解决。
- English: Cross-task messages now queue only behind the currently running turn, not behind an unfinished multi-turn task. Each message uses an isolated event contract, is handled before the previous long-running task resumes, and cannot inherit or merge that task's scope, authorization, facts, or conclusions. Runtime behavior remains unverified because this change does not modify the Codex host scheduler.

## 未发布：操作者画像跨项目接管与三个场景入口

- 已执行：将原 Pe1 拆分为 Pe1-(a) 开启或接管、Pe1-(b) 持久关闭、Pe1-(c) 从粘贴文本/精确路径/直接链接生成候选；新项目定位同一规则根后继承已核验的画像选择和修订号。场景 1A 现支持无文件、Git 或远端的本地空白项目，不会为启动总指挥擅自初始化 Git 或创建远端。
- 已执行：所有已启用窗口在指定断点检查新证据，由当前总指挥默认统一写入；姓名、年龄、职业等身份资料经逐字段确认后只能进入独立本地档案，不进入跨项目画像、索引、交接或自动接管。硬禁止载荷继续拒绝写入。
- 已验证：仓库质量脚本、Markdown 差异检查和本地画像 Git 隐私边界通过。本批只本地维护，未 Commit 或发布；未在另一个真实空白项目中启动新总指挥做跨窗口现场演练。
- English: Split operator profiles into enable/takeover, disable, and external-source entry points. A new project can inherit a verified rule-root-level choice, while one profile writer merges checkpoint candidates. Identity details such as name, age, and occupation require field-level confirmation and remain in a separate local-only record; they do not enter the cross-project profile, index, handoff, or automatic takeover flow.

## 未发布：统一计划、进度与存档入口

- 已执行：把“写进计划、记录成果、保存进度、存档、留档”等自然语言纳入通用语义路由；详细材料按用途保存，同时把仍影响执行、验收、阻断、暂缓或恢复的事项同步到项目中央工作项清单。
- 已执行：明确中央清单、当前进度视图、会议/专项证据、CHANGELOG 与工程 TODO/Issue 的职责，并要求交接快照投影全部非终态事项、优先级、断点、恢复/失效条件和证据指针。
- 已验证：规则入口版本统一为 `2026-09-16.1`；规则契约、Markdown 链接、双语 README、PowerShell 语法、差异检查和仓库质量检查通过。本批仅本地维护，未 Commit 或发布。
- English: Added a shared semantic route for plan, progress, result, and archive requests. Projects keep one central work-item register for resumable state, a concise current-progress view, detailed evidence in its original records, and portable handoff snapshots that remain projections rather than new sources of truth.

## 未发布：补充社区交流说明

- 已执行：在中英文 README 的许可证章节前补充 LINUX DO 社区链接和交流说明；英文采用中性表述，避免暗示官方背书、合作关系或发布资格。
- 已验证：同步刷新英文 README 的中文源 SHA-256 标记，并完成仓库质量检查与差异检查。本次文档修改已提交并推送到远端默认分支。
- English: Added a LINUX DO community link and a neutral community statement before the license sections in both README files. Refreshed the English page's Chinese-source SHA-256 marker. The documentation update has been committed and pushed to the remote default branch.

## 未发布：历史分支审计与安全清理

- 已执行：场景 4E 扩展为 Issue、PR 与历史分支的统一只读收口入口。分支审计必须区分祖先关系、补丁/树等价、PR 最终 Head、PR 后追加提交、未结责任和恢复用途，并单独盘点 stash；本地分支、远端分支、stash、worktree 分别制卡和授权。
- 已验证：仓库质量脚本覆盖上述耐久契约。该规则不预设单人或团队协作方式，也不把“已合并 PR”直接等同于“当前分支可删除”。真实分支删除效果未在本批验证；删除仍需针对精确对象另行确认。
- English: Scene 4E now audits stale issues, pull requests, and branches through one read-only convergence entry. Branch cleanup distinguishes ancestry, patch/tree equivalence, the PR's final head, later commits, unresolved responsibilities, and recovery use. Local branches, remote branches, and worktrees require separate action cards and authorization; no branch deletion was performed in this batch.

## 未发布：唯一日常主工作区与隔离载体可见性

- 已执行：为单人维护项目增加唯一日常主工作区规则；自然语言“修改本地项目/工作流”默认指已登记入口的当前权威默认分支，不能静默创建、切换或把后续工作转移到其他分支/worktree。
- 创建或切换隔离载体前须说明路径、起点、必要性、用途、禁止项、回归主线方式和保留条件，并取得本次明确确认；任务结束须报告实际修改位置、成果层级、遗留载体和日常入口对齐状态。该默认不外推到其他项目或多人团队。
- English: Added a single daily workspace policy for explicitly registered solo-maintained projects. Natural-language requests to modify the local project target that workspace's authoritative default branch. Moving work to another branch or worktree requires an explicit, informed confirmation and an end-of-task location and convergence report; this policy does not apply automatically to other repositories or team workflows.

## 未发布：发布前本地资源与推送引用核验

- 已执行：4A 和 PR 标准补充沿运行/验收依赖定点发现相关忽略或受限资源、原位保留、实际待上传历史核账和接收方复现限制；09 明确单分支授权不包含附带标签或其他引用。
- 不新增按文件类型划分的子场景；沿用其他发布入口对 PR 标准的引用。未验证：真实外部项目的资源状态和远端推送效果。本批仅本地文档维护。
- 已验证：`git diff --check` 和 `.github/scripts/Test-Repository.ps1` 通过；检查对象为当前混合工作区，不代表其他未提交任务已完成审阅。补充区分 LFS、推送钩子、Release 附件和制品上传的载荷与授权。
- Verification: Diff whitespace and repository quality checks passed against the mixed working tree, not a review of unrelated pending work. LFS, push hooks, release attachments and artifact uploads require separate payload and authorization checks.
- English: Publishing guidance now checks relevant ignored or restricted resources through runtime and acceptance dependencies, preserves local resources, audits the actual push history and references, and records recipient reproducibility limits. Branch authorization does not include extra tags or refs. No file-type-specific scenarios were added; external project state and live push behavior remain unverified. This is a local documentation update.

## 未发布：按风险分层的对抗式审查

- 所有指令执行前均做一次相称检查：简单任务静默快速检查，复杂或高影响任务才展开结构化对抗式审查；审查问题必须有事实或明确推理依据。
- 第二次对抗式复审改为条件触发，只针对实际产物、新证据、范围变化和受影响回归，不机械重复第一次审查。验证和汇报前事实核对继续保留，但不各自计为审查轮次。
- 操作者主动要求审查时，与当前阶段原定审查合并，不额外叠加；只有新证据、范围变化或产物形成后的独立风险才触发定向复审。本批只更新本地文档，尚未 Commit 或发布。

### English summary

- Require one risk-proportionate preflight check for every instruction: simple work gets a silent quick check, while complex or high-impact work receives structured adversarial review supported by evidence or explicit reasoning.
- Make a second adversarial review conditional and targeted to actual artifacts, new evidence, scope changes, and affected regressions. Verification and pre-report fact checks remain mandatory but do not each count as review rounds.
- An operator-requested review is merged with the review already required for that stage rather than added mechanically. A targeted follow-up occurs only for new evidence, scope changes, or artifact-specific risk. This batch updates local documentation only and has not been committed or published.

## 未发布：Worktree 人话别名与可追溯登记

- 新增项目内唯一且不复用的 worktree 稳定别名；别名用于交流定位，规范路径、分支和 HEAD 仍作为 Git 事实回读，不能把别名误当 Git tag。
- `WORKTREE` 记录补充用途、特色、禁止及受限操作、责任方、状态、替代映射和清理/保留条件；限制必须独立登记，不能只写在名称里。
- 登记缺失、别名重复或映射冲突时，只允许必要的只读归属核验；修复前不得自动开发、汇合、迁移、发布或清理该 worktree。本批只更新本地文档，尚未 Commit 或发布。

### English summary

- Add a project-unique, non-reusable human-readable alias for each worktree. The alias is a conversational locator, while canonical path, branch, and HEAD remain the Git facts; it is not a Git tag.
- Extend `WORKTREE` records with purpose, distinguishing traits, prohibited or restricted actions, ownership, lifecycle state, alias replacement mapping, and retention/removal conditions. Restrictions must be stored separately rather than only encoded in a name.
- Missing, duplicate, or conflicting mappings permit only the minimum read-only attribution checks until repaired. This batch changes local documentation only and has not been committed or published.

## 未发布：更新 Markdown 阅读器真实运行截图

- 已执行：用操作者提供的最新 1920×919 PNG 运行截图替换 `实用小工具/Markdown阅读器/assets/workflow-reader-preview.png`；已回读目标文件并确认与附件 SHA-256 一致。该截图仅作可选展示材料，不作为运行依赖。

### English summary

- Executed: replaced `实用小工具/Markdown阅读器/assets/workflow-reader-preview.png` with the operator-provided latest 1920×919 PNG runtime screenshot and verified the target SHA-256 matches the attachment. The screenshot remains optional showcase material, not a runtime dependency.

## 未发布：交接失败的分层诊断与一致性交付

- 已执行：补充 04 的通信、材料与身份分层核验；要求先验证候选收到的附件版本，再判断旧副本、漏更新或后续漂移；交付前逐字段回读 current 与实际成果。
- 已执行：区分更早前任与当前移交方，明确草稿身份冲突和认证切换仅作待核验线索；这些文档约定不是宿主自动拦截。未验证：第三方认证切换故障根因与正式接管。本批尚未提交或发布。
- English: Added layered handoff diagnosis, received-attachment version checks, field-by-field current-state verification, and distinct predecessor/transferor roles. Provider-switch causality and formal takeover remain unverified; these are workflow rules, not host-enforced controls. Not committed or published.

## 未发布：交接失败回退场景与证据修复

- 新增场景 1I“交接失败时如何处理”，明确提示词发送给移交方 AI，并要求填写当前恢复置信度（中/低）及依据来源（复制对话窗口原文、口述总结或其他）。
- 固化交接失败的回退链：候选正文不可读、断点缺失、事实冲突或完成声明无法回溯时，先由移交方修订证据和快照，再由候选重新执行场景 1D 的独立只读核验；不以新建空白对话、重复发送或平台“已完成”标记替代核验。
- 交接快照继续区分已提交树、当前工作树、中央状态和逐对象证据；场景 1I 不授予中央调度权、远端写入权，也不覆盖未提交成果。

### English summary

- Add Scene 1I, “What to do when handoff fails,” with a prompt addressed to the transferring AI. It requires the current recovery confidence (medium/low) and evidence source (copied conversation text, verbal summary, or other).
- Fix the fallback chain: when the candidate cannot read the response, the checkpoint is missing, facts conflict, or completion claims cannot be traced, the transferring AI must repair the evidence and snapshot before the candidate repeats Scene 1D read-only verification. A blank chat, repeated submission, or a platform “completed” flag is not a substitute for verification.
- Handoff snapshots continue to separate the committed tree, working tree, central state, and per-object evidence. Scene 1I grants neither central dispatch authority nor remote-write permission and never overwrites uncommitted work.

## 未发布：跨任务经验吸收与交接回执边界强化

- 修正交接快照的基线表述：明确区分“已提交树与远端目标一致”和“当前工作树含未提交差异”，并把中央状态冲突列为交接阻断；补充快照生成后的失效复核要求。
- 为专项任务增加开始/结束 `git status` 回报和默认不自行 Commit/Push/合并的边界；为 PR 合并、远端更新和本地 `main` 切换增加按需只读 Fetch 与差异核对前置。
- 统一 Markdown 阅读器 README 哈希校验的换行规范，并增加目录层级的浏览器断言。
- 将跨任务交流中可复用的经验纳入研发侧工作流：回执先区分可复用规则、项目特定约定和未证实建议，只有完成适用性、冲突和隐私核验后，才能写入规范源或质量契约。
- 强化自动化交接快照：存在已登记、待恢复、暂停或替代中的自动化时，逐项记录用途、逻辑任务、世代、频率/时区、配置或提示词指纹、通知设置、授权范围、最后可靠成功截点、平台核验、来源、核验时间和失效条件；不复制完整提示词、凭据或私有目标。
- 明确平台任务 ID 只是运行时定位线索；回执、成果、授权和平台完成标记分开登记，“已发送”不等于“已确认”，接口不可见不等于目标未收到。
- 本批同时记录了对操作者操作手册整体重排、场景迁移和提示词格式统一的维护背景；上述手册及联动规则已完成本地提交，远端分支与 PR 状态以发布后的实际回读为准。

### English summary

- Incorporate reusable cross-task experience into the development workflow: classify incoming findings as reusable rules, project-specific conventions, or unverified suggestions, and update canonical rules or quality contracts only after applicability, conflict, and privacy checks.
- Strengthen automation handoff snapshots. When an automation is registered, pending recovery, paused, or replaced, record its purpose, logical task, generation, cadence/time zone, configuration or prompt fingerprint, notification settings, authorization scope, last reliable success checkpoint, platform verification, source, verification time, and invalidation conditions—without copying full prompts, credentials, or private targets.
- Treat platform task IDs as runtime locators only. Track acknowledgements, artifacts, authorization, and platform completion separately: “sent” is not “confirmed,” and an invisible read result is not proof of non-delivery.
- This batch also records the maintenance context of the broader operator-manual reorganization, scene migration, and prompt-format normalization. It also corrects handoff snapshot baseline wording, adds central-state conflict blockers and post-snapshot invalidation checks, adds scoped-task `git status` reporting and Fetch prerequisites, and aligns Markdown Reader README hash verification on normalized line endings.

## 未发布：重排操作者手册场景编号与入口

- 重新建立“场景一至六”和可选场景的注册表，补充普通任务交接、无上下文故障接管、项目初步分析、队友工作接手、独立模块规划、PR/Issue 操作及资料查询的初版提示词。
- 删除旧的“本地连续开发”独立编号：本地开发、验收和交付准备归入普通场景 2；旧 2D 的安全汇合改为场景 4I，并明确不等于开发、人工验收或 GitHub Merge。
- 将执行—独立审查协作从旧 2F 简化为场景五四个子场景；画像改为“可选场景一：个性化定制”的可开关子场景。
- 旧编号保留兼容映射，不产生新授权；本条记录的本地文档改动已随本地提交保存，远端状态以发布后的实际回读为准。

### English summary

- Rebuilt the operator-manual registry for Scenes 1–6 and optional scenes, adding initial prompts for ordinary task handoff, context-free recovery, project analysis, teammate takeover, independent module planning, PR/Issue work, and reference research.
- Removed the standalone local-development number: local development, acceptance, and delivery preparation now belong to Scene 2; the former 2D safe-convergence flow is Scene 4I and does not imply development, human acceptance, or GitHub Merge.
- Simplified execution plus independent review from legacy 2F into four sub-scenes under Scene 5; moved the profile feature under optional “Personalization.”
- Legacy numbers remain compatibility aliases and grant no authorization; this entry records the local documentation changes and is included in the current local follow-up commit.

## 未发布：移除任务卡片上的单轮上下文交接提示

- 删除任务卡片中仅由单轮上下文占比触发的 85%/95% 交接提示，避免把不参与累计评分的指标误读为交接等级。
- 终端和报告继续保留上下文占比，用于诊断自动压缩原因；评分仍只使用文件体积和自动压缩次数。

### English summary

- Remove task-card handoff reminders triggered only by single-turn context usage, so a non-scored metric is not mistaken for the cumulative handoff level.
- Keep context usage in terminal and report output for diagnosing automatic compaction; scoring still uses only file size and compaction count.

## 研发历程与后续计划 / Development history and roadmap

本节把分散在历史提交、工具文档和工作记录中的信息汇总为可维护索引；逐条变更的细节仍以本文件后续条目和实际产物为准。

### 已确认的演进 / Confirmed evolution

- **会话交接评估工具**：从本地任务查询与保存，逐步扩展到 Windows 工作台、历史结果与报告、交接评分和分级提醒；评分算法、页面视觉样式及兼容旧数据的显示逻辑均有研发记录。
- **故障解除与恢复能力**：增加归档路径异常修复工具，并持续沉淀跨窗口交接、自动化结果关联、会话过长和客户端异常等排查案例。
- **工作流与展示入口**：补充离线 Markdown 阅读、脱敏展示图、中文规范源与英文入口，逐步把规则、操作手册和公开展示材料分层维护。

以上是根据当前可见的历史提交、变更日志和仓库文件交叉核对出的事实；“未发布”条目仍表示研发记录，不自动表示已合并或已验证通过。

### 当前状态 / Current status

- 已发布的文档与展示入口继续以仓库现状为准；本轮脚本、工具文档和工作流规则修改已形成本地提交，是否进入远端发布以分支和 PR 回读结果为准。
- 仓库质量检查仍存在既有的编码、链接和 Markdown 结构告警；这些问题与本节路线图相关，但尚未在本次变更中解决。

### 候选路线图 / Candidate roadmap

以下是暂存的研发想法，不是承诺、排期或已授权执行项：

1. 修正质量检查器对 UTF-8 路径、Markdown 代码围栏和跨平台路径的误报，并补充可复现测试。
2. 为展示入口增加轻量的中英内容同步检查；页面已有翻译按钮时继续以中文为源，避免维护重复静态译文。
3. 补齐 Windows 以外环境的运行验证和关键界面人工验收，明确哪些能力仍是平台特定实现。
4. 将当前工作区的混合修改按功能拆分、逐项验证后再形成独立提交，避免把未验证实验混入发布。
5. **演示形式。** 如果读者看过静态示例后仍反复卡在同一操作，先试该步骤的短演示。仅在有明确加载问题时再做轻量封面。文案足以解决时不追加媒体。
6. **独立站与社区配置。** 仅在目录与搜索仍无法解决跨页查找，或重复反馈表明需要分类时，再比较独立站、改导航和细分模板的维护成本。优先保留单一内容源。
7. **独立包。** 结合下载需求、旧包差异及兼容性证据评估候选版本。正式发布另核源码提交、包摘要、运行验收与授权。不能从本地构建推断已经发布。

These are observation criteria only, with no deadline, commitment or approval. Consider a short demonstration for repeated confusion at one step and a lighter cover for measured loading issues. Revisit a separate site or more templates only for persistent navigation or triage problems. Assess package demand, compatibility and version differences before a separately authorized release.

### 维护规则 / Maintenance rule

- 每次 commit 前，先梳理并更新本文件：记录变更范围、证据、验证结果和未验证限制，并按现有语言规则提供中英说明；纯内部 commit 至少记录其范围或明确标注无用户可见变化。
- “已讨论”“计划执行”“已执行”“已验证”必须分开写；候选想法不得写成完成事实。远端状态、提交和发布状态以实际回读结果为准。

### English overview

This section indexes the evolution reconstructed from visible commits, tool documentation, and repository records. Detailed entries below and the current files remain authoritative. The handoff evaluator grew from local task lookup and saving into a Windows desk with history, reports, scoring, tiered reminders, algorithm changes, visual redesign, and legacy-data compatibility. Recovery work added archive-path repair and troubleshooting records for cross-window handoff, automation-result association, long sessions, and client failures. Offline Markdown reading, redacted showcases, a Chinese source of truth, and an English entry were added to keep rules and public material maintainable.

The roadmap items above are candidates only. Before every commit, update this changelog with scope, evidence, verification, and limits; for internal-only commits, at least record the scope or state that there is no user-visible change. Clearly separate discussed, planned, executed, and verified work.

## 未发布：明确更新介绍的双语输出规则

- 默认要求每次更新介绍、变更摘要或发布说明同时提供中文和英文。
- 已集成翻译按钮或语言切换的页面默认只维护中文源；英文由读者点击翻译查看，除非翻译功能失效或验收明确要求静态英文文本。

### English summary

- Require Chinese and English for every update description, change summary, or release note by default.
- On pages with a working translation or language-switch button, maintain only the Chinese source by default; readers can click to view English, unless the feature is unavailable or static English is explicitly required.

## 未发布：强化“无需回传”消息的双通道反馈门禁

- 将“无需向来源回传”和“必须向操作者可见反馈”拆成收到消息后的强制双通道分流步骤。
- 明确要求立即输出已收到、实际状态和下一步；把空输出、仅工具卡片或平台完成标记列为反馈缺失，避免新任总指挥将“无需回执”误解为“无需任何输出”。

### English summary

- Turn the distinction between “no reply to the source” and “visible feedback to the operator is still required” into a mandatory two-channel routing step.
- Require an immediate received/status/next-step message and classify empty output, tool cards alone, or a platform completion flag as missing feedback, preventing new commanders from interpreting “no ACK” as “no output”.

## 未发布：会话交接评分第二道警戒线与十格滑条

- 将交接参考分扩展为 0～10 分：文件体积与自动压缩次数各贡献 0～5 分，3 分进入“建议交接”，8 分（含 8）进入“必须交接”。
- 任务卡片新增 10 格静态滑条、3/8 细刻度、悬停与键盘聚焦提示，并保留旧快照无评分字段时的兼容显示。
- 上下文占用不混入会倒退的总分，85% 和 95% 改为独立提醒；这些档位是本地经验规则，不是官方限制。

### English summary

- Extend the handoff reference score to 0–10: file size and automatic compaction each contribute 0–5 points, with 3 entering **Handoff recommended** and 8 (inclusive) entering **Handoff required**.
- Add a static 10-segment task-card slider with subtle 3/8 ticks and hover/focus text, while keeping legacy snapshots without score fields compatible.
- Keep sawtooth context usage out of the cumulative score and show separate 85% and 95% reminders. These bands are local heuristics, not official limits.

## 未发布：heartbeat工具结果关联失败400的证据分流

- 在TRB-007补充heartbeat后持续工具结果关联失败的来源样本、匿名错误及快速处置分流，与会话过长400和自动化实例更新失败分别判断。
- 区分来源方日志复核、本窗口报告指纹核验及官方API契约；保留请求转换与实际运行版本缺口，不把新分支可用、社区方案或曝光目标当作修复通过。
- 反馈优先检索已有同类报告，仅在最终授权后补充最小证据；本轮未发布、修改代理、重放业务或重建自动化。

### English summary

- Add a source-reported case of persistent tool-output association errors after a heartbeat to TRB-007, with an anonymized signature and a separate HTTP 400 routing entry.
- Distinguish source-side log inspection, report fingerprint verification, and the public API contract. Runtime versions and request transformations remain unverified; a working branch or community workaround does not establish a fix.
- Prefer relevant existing reports and require final authorization before sharing minimal evidence. No publishing, proxy changes, business replay, or automation recreation was performed.

## 未发布：明确总指挥交接附件与标准模板

- 场景6交付明确默认主附件、补充材料条件、接收窗口及场景6A完整标准模板位置，避免操作者在多个材料入口间猜测。
- 自动创建受阻时提供同一标准流程的人工路径；保留候选只读、停止旧写者、最终确认和必要成果可访问的门禁，不将一个快照当作跨位置源码包。

### English summary

- Identify the primary handoff attachment, when additional materials are required, the recipient, and the full Scene 6A template instead of leaving users to choose among multiple links.
- Provide the same standard manual path when automated task creation is unavailable. Preserve read-only candidate verification, stopping the previous writer, final confirmation, and access to required artifacts; a snapshot is not a source transfer package.

## 未发布：补齐长会话长度400的路线对照边界

- 补充同一旧任务在操作者报告切换官方账号后短回复成功、切回中转后再次长度拒绝的观察；区分平台可见结果、操作者说明和未核验的实际出站路线。
- 不再把新建任务作为唯一恢复方式；保留停止故障路线重复投递、保护未提交成果及有限验收边界，不将短回复成功当作完整业务恢复。

### English summary

- Record a successful short reply in the same existing task after a user-reported switch to direct account sign-in, followed by another length rejection after switching back to a relay. Separate observed outcomes, user reports, and unverified outbound routing.
- Keep recovery options open while stopping repeated submissions on the failing route. Preserve uncommitted work and require scoped validation; a short reply does not establish full workflow recovery.

## 未发布：PR审阅修复与合并后本地接续

- PR标准第8节补充审阅、CI与冲突修复的影响分析和定向复验，核对隔离发布分支与未提交开发成果的包含关系，不因提交号不同就认定内容分叉。
- 第10.1节明确按实际合并结果选择本地接续方式，不默认反向合并或覆盖工作区；补充回归留证、定位、修复与回退边界，并分开报告合并、接续和运行验收状态。
- 沿用既有成果契约和发布/同步路由，不新增场景、提示词或长表，不扩大本地、远端和部署授权。

### English summary

- Add impact analysis and targeted revalidation for review, CI, and conflict fixes, including content mapping between release branches and uncommitted development work.
- Clarify local continuation after the actual merge result, without automatic reverse integration or overwriting working trees. Preserve regression evidence and distinguish code, deployment, and data recovery.
- Reuse existing artifact and synchronization contracts without adding prompt entry points or granting new permissions.

## 未发布：合并操作手册重复提示词

- 2B 与 4A 共用人工反馈模板，允许如实填写未执行或不确定，并保留对象匹配、验收证据和返工权限边界。
- 2F 的补充反馈与收口后返工共用一个入口，由 AI 核对批次及有限返工条件；3A/3B 共用协作队列模板，保留全量、增量及不可靠截点升级规则。旧编号和定位链接继续可用。
- 精简 2B/2D 选择说明、2C 预期结果和 6B 恢复说明；交接准备、候选核验、正式切换及其他不同权限入口仍分开，不以合并模板扩大授权。

### English summary

- Share one manual feedback prompt between 2B and 4A, preserving unperformed and uncertain results, evidence matching, and rework permissions.
- Consolidate ongoing and post-completion feedback in 2F, and share one queue prompt between 3A and 3B. Keep bounded rework, full and incremental scans, checkpoint validation, and legacy navigation.
- Shorten repeated explanations while keeping handoff preparation, candidate verification, formal switching, and distinct permission boundaries separate.

## 未发布：场景 6 默认接续未提交成果

- 合并重复的交接补充提示词，场景 6 单一入口明确覆盖未提交修改、必要新文件与详细证据；场景 6A 要求候选回读实际成果，不以摘要或提交号代替。
- 区分同工作区保留、跨位置恢复和编辑器未保存内容。交接快照不等于代码传输，不新增创建任务、通信、打包、覆盖或远端权限；无法取得的必要内容继续标为缺口。

### English summary

- Consolidate the duplicate handoff prompt. Scene 6 includes uncommitted changes, required new files and evidence by default; Scene 6A requires reading the actual artifacts rather than relying on a summary or commit identifier.
- Distinguish keeping files in the same worktree, restoring them elsewhere and unsaved editor buffers. A handoff snapshot does not transfer code or grant task creation, messaging, packaging, overwrite or remote permissions. Required content that cannot be obtained remains an explicit gap.

## 2026-09-10：离线 Markdown 阅读器与工作流展示

- 新增离线阅读入口，支持选择原始文档、多文档切换、目录定位、正文搜索、代码复制、明暗主题和打印；首次无已记住的文件时显示空列表，不内置操作手册快照。
- 已选择的原文件可在切换文档、返回窗口或主动刷新时尝试重读；记忆取决于浏览器接口和权限。普通文件选择需重新选择，没有后台监听或目录扫描。所有条目均可移除，只清除列表和保存的文件引用，不修改或删除原文件。
- 展示页新增阅读器打开总指挥操作手册的真实截图；图片归入阅读器资产目录，仅作可选说明，不成为工具运行依赖。根规则明确小工具对工作流文件默认只读，限定放行不替代其他权限门禁。
- 将 Markdown 解析器锁定为 14.2.0 并同步离线资源，修复依赖公告 [GHSA-38c4-r59v-3vqw](https://github.com/advisories/GHSA-38c4-r59v-3vqw) 和 [GHSA-6v5v-wf23-fmfq](https://github.com/advisories/GHSA-6v5v-wf23-fmfq) 涉及的特制文本解析耗时问题。
- 解析器、图标和许可证随工具分发，不上传正文、不加载外部图片。暂不渲染公式、Mermaid和图片；真实系统剪贴板、文件选择器授权记忆及其他操作系统仍待验证。Windows无头浏览器检查不代替这些人工验收。

### English summary

- Add an offline Markdown reader with user-selected documents, outline navigation, text search, code copying, printing and light/dark themes. Start with an empty list when no files are remembered; no manual snapshot is bundled.
- Selected original files can be reread on selection, return or refresh when browser permissions allow. Session imports require reselection. There is no background watcher or directory scan. Removing any entry only clears its list record and saved reference; source files are never modified or deleted.
- Add an approved screenshot of the reader displaying the commander manual to the showcase, stored with reader assets as an optional visual reference. Root rules make workflow files read-only to tools by default; scoped exceptions do not replace other permission requirements.
- Pin the Markdown parser to 14.2.0 and rebuild offline assets to address crafted-input parsing slowdowns described in GHSA-38c4-r59v-3vqw and GHSA-6v5v-wf23-fmfq.
- Parser, icons and licenses ship locally. Documents are not uploaded and external images are not loaded. Formulas, Mermaid and images are not rendered; native clipboard, picker permission persistence and other operating systems remain unverified.

## 2026-09-09：统一2B发布准备与2D按需汇合

- 保留2B/2D编号与旧锚点：2B承载本地实现、验收和发布准备，2D是可由2B调用、也可独立使用的安全汇合子流程，不按长期未同步自动触发。
- 共用只读路由区分单侧、双侧、已包含、未提交增量及未知归属；远端单侧更新不自动发布，查询不可靠不预设Merge。只读查询、Fetch和工作区变更分别核权限。
- 汇合沿原工作项和执行卡推进，变化后只重验受影响证据并更新同一有效发布卡；旧基线授权不自动沿用。验证采用十类静态场景、旧入口兼容与仓库质量检查，未运行真实同步或验证所有AI的自然语言路由。

### English summary

- Preserve scene numbers and legacy anchors. Scene 2B covers development and release preparation; 2D provides on-demand integration for 2B or a standalone synchronization goal.
- A shared read-only routing guide distinguishes one-sided changes, uncommitted work and uncertain ownership. Fetch and working-tree changes require their applicable permissions; remote-only changes do not imply publication.
- Reuse the work item and execution cards, revalidate affected evidence and renew invalidated authorization. Validation is documentary and does not establish live synchronization or model routing behavior.

## 2026-09-09：按用途筛选发布内容

- PR手册统一核对项目事实、仓库规则、本轮排除和文件用途；个人/团队项目、代码扩展名或AI合成都不自动决定能否提交。展示素材与获准测试数据可为交付物，秘密及明确排除项仍受原门禁约束。
- 区分产品、测试、展示与临时取证依赖，检查源码内嵌数据和诊断工具副作用；检查最终树及全部待上传历史，不靠后续删除或忽略规则掩盖历史内容，不自动削测试、改架构或清理原成果。
- 验证为十类反例静态走读及仓库质量检查；新增脚本约束只检查文档条文存在，不是自动内容审核器，也不证明真实项目发布或跨机复现已通过。

### English summary

- Select release content by its purpose, repository rules and explicit exclusions. Project type, file extension or AI generation does not establish permission; approved presentation assets and test data can be deliverables.
- Distinguish runtime, test, presentation and temporary diagnostic dependencies. Inspect embedded data, tool side effects, the final tree and all history to be uploaded without silently weakening tests or changing project structure.
- Validation covers ten documentary counterexamples and repository checks. Added assertions check policy text, not actual content approval or cross-machine reproducibility.

## 2026-09-09：下一步明确由谁执行

- 现有规则已要求行动方、预填授权和人工操作包；本次将03汇报出口按AI执行、人工操作、交替、等待/停止及剩余任务澄清，避免只给抽象建议。
- 02重型步骤摘要区分缺少授权与已有有效授权；06增加行动方表达核验。保留原授权、资源、跨窗口收口和失败停止门禁，不增加每轮确认或必填表。
- 验证采用七类文档静态场景和仓库质量检查；规则文本不保证所有窗口已加载或今后必然正确执行。

### English summary

- Clarify who performs the next action, what the user must confirm or do, and when to wait. Existing reporting requirements remain the basis.
- Distinguish missing authorization from valid existing authorization for resource-intensive steps. Preserve permission, resource, coordination and failure-stop boundaries without repeated confirmation forms.
- Validation uses seven documentary scenarios and repository checks; it does not establish that every task has loaded or will correctly apply the rules.

## 2026-09-09：分层汇报与正式履职加载

- 澄清阶段汇报：当前任务展开剩余子项，其他关联任务概括状态；跳转不丢暂停主线，父任务完成取决于验收，不按子项实现或取消自动判完成。
- 技术结论先解释对象职责、实际发现和证据边界；不看内部编号和日志也应知道结论及下一动作。
- 轻量候选与正式履职分开：首次实质汇报加载03/06出口，复用既有加载记录；指纹一致不等于全文已读或理解正确，不增加每轮全文阅读。
- 验证范围：三个虚构用户例及17个边界场景静态走读、仓库质量检查；实际跨任务效果和长期收益仍未验证。来源项目、真实服务、产品与远端操作不在本批范围。

### English summary

- Reports expand remaining steps for the current task and summarize other related tasks. Switching topics preserves paused work; parent completion requires acceptance evidence.
- Explain the object's purpose, findings and evidence limits before internal identifiers or logs. First substantive reporting after handoff loads the relevant reporting rules; matching fingerprints do not prove reading or understanding.
- Validation covers documentary scenarios and repository checks, not live cross-task reliability or long-term benefits.

## 2026-09-08：成果连续性、协作收口与故障知识库

- 将交接成果身份拆为 Git、工作区增量、依赖构建、实际运行、输入验收五层；明确同机同 worktree、新 worktree、跨机及 PR 合并后的不同核验路径。保留未提交成果，不承诺远端自动传递；文本规范化与二进制精确校验分开，未知和未验证不记为通过。
- 场景 2F 泛化为跨窗口执行与独立审查；执行与审查角色不改变原有调度身份，面向操作者的下一步由收口方统一。补齐换窗、归档续接与消息状态证据，减少重复执行及互相冲突的操作建议。
- 故障材料整理为 7 个稳定编号案例及中英文导航/模板，区分上游请求失败与本地分页谱系损坏。迁移工具真实安装和回滚均已暂停，保留虚构回归和研究材料；本次不恢复真实迁移能力。
- 验证：仓库质量检查通过，成果身份新增 13 项（7 项虚构 Git/文件实验、6 项文档边界检查）。独立审查核对最终规则及指纹。未进行真实补丁恢复、跨操作系统或真机模型/性能验收。

### English summary

- Handoff identity now separates five layers: Git, working-tree changes, dependencies/builds, actual runtime, and inputs/acceptance. Same-worktree, new-worktree, cross-machine, and post-merge checks have explicit boundaries. Uncommitted results require verified continuity or restoration; remote repositories do not transfer them automatically.
- Scenario 2F supports cross-window execution and independent review without changing existing authority. A coordinating role consolidates user-facing next actions; continuation material and explicit messaging states help prevent duplicate work and conflicting instructions.
- Troubleshooting is organized into seven stable cases with bilingual navigation and templates. Upstream request failures and local paginated-history damage are distinct. Real migration installation and rollback remain suspended; only research materials and synthetic regression tests are retained.
- Repository checks pass, including 13 new identity checks: 7 synthetic Git/file experiments and 6 documentary boundaries. Final rules and fingerprints received independent review. Actual patch restoration, cross-platform operation, and real model/performance acceptance remain untested.

## 2026-09-07：代码精简与可复现交付

本轮重点是让精简和交付有可核对的依据，同时减少操作者查找模板和重复填写参数的步骤。

- **代码精简：**独立入口改为场景 2G，旧 2B-1 保留兼容定位。先建立可删除或合并的证据、原有效果基线和分批恢复方案；同时验证实际收益与不退化条件。统计包含抽取模块和新增依赖，不以行数下降或平均分提高代替验收。
- **PR 表达：**写清问题、修改范围、前后行为、具体输入、操作步骤、预期结果和实际证据。通用测试命令保留基础回归价值，但不能作为本次改动的全部验证；未验证项明确保留。
- **交付与跨机复现：**检查接收者能否取得依赖、配置、模型和样例，核对实际运行入口与合并结果。效果与耗时分开定位，不将同一提交、作者本地成功或硬件不同视为充分结论。
- **日常使用：**2B 管本地开发与验收，2G 管代码精简，2F 管执行与独立审查。自然语言入口按目的、状态、对象和权限选取已有场景；发布意图主动加载交付标准，无需 PR 时不强制创建。可核实参数由 AI 补齐，沿用已确认角色及有效授权。
- **验证边界：**规则经过仓库检查及虚构情境静态走读，不代表任意机器、模型或真实项目都已实测通过。此次介绍更新不修改工具程序，也不创建新的工具安装包。

## [Unreleased]

- 将故障资料重构为按故障层分类、使用稳定 `TRB-xxx` 编号的知识库；首页提供按症状导航，并新增中英文故障记录模板。统一标明解决状态、工具状态、最后核验和证据边界；拆分跨供应商密文错误与迁移后分页谱系损坏，清理空白/重复入口和公开别名。迁移工具的真实安装与真实回滚均改为失败关闭，只保留源码和虚构测试供审查。
- 新增“换窗与归档前连续性门禁”：总指挥换任继续使用正式快照；主线分支和普通任务归档至少生成可直接发送的新窗口续接提示词。材料区分已完成不可重复、执行中、结果未知和未开始事项，保留旧授权不继承与失效条件；直接点击客户端侧栏归档属于 AI 不可观察动作，操作手册明确提示先在对话中整理材料。
- 场景 2F 更名为“跨窗口执行与独立审查协作”，把执行者和独立审查者改为不覆盖原身份的逻辑角色。当前窗口可以执行时只补一个独立审查窗口；总指挥、普通任务和专项任务均可参与，但项目中央调度与单写权保持唯一。自然语言路由会先核对本地画像修订，普通同窗口自检或只讨论场景不会误建配对。
- 跨任务通信新增 `ACK_REQUIRED` 强制状态协议：唯一消息编号、最小回传授权、`RECEIVED / BLOCKED / COMPLETED / FAILED` 状态和重复消息去重。业务权限不足也返回 `BLOCKED`；空字符串、纯空白或只有平台完成标记不算回执。
- 故障记录补充三次“消息正文已进入目标任务，但模型返回空字符串且平台标记完成”的复发现象。诊断时分开核对发送、读取接口可见性、目标页面、本地回复和反向 ACK；不再用 `items: []` 单独证明消息丢失，也不据此断定模型被替换。
- 双向通信实验进一步区分前台任务占用、模型不受线路支持和可用模型空回合。排除前两项干扰后，空闲目标仍出现“平台完成但没有规则读取、状态输出或回传工具调用”；强制回执规则能阻止误报和重复执行，但不能修复底层线路。

- 正式场景新增一次性可见路由回执：命中时说明场景与关键依据，连续反馈不重复；该提示不替代规则加载、授权、验证或完成凭证。专项任务沿用母任务场景，不重新裁定全局路由。
- 可选本地协作画像新增有限的自然语言路由别名与修订失效机制：稳定表达可减少重复填参，候选表达不自动决定场景，高风险动作仍须独立确认；任务间只同步修订号，不传播私有正文或建立后台轮询。
- 多项请求新增“活跃请求清单—确认卡覆盖—执行后回表”闭环：最小下一步只表示当前顺序，不能隐藏或结束其他未完成事项；AI 漏写的事项不得事后归因于操作者未授权。
- 项目规则允许明确任务所需的仓库外文件默认只读，其他 AI 可提供读取指针；仓库外写入仍须操作者明确授权，禁止自动扫描扩围或把材料当执行授权。
- 自然语言入口增加多项请求逐项覆盖、按实际复杂度分流、未完成项留存与下一步提示词核验；沿用既有复杂工作链，不新增场景、审批或后台任务。

- 会话工作台在工具根目录提供 `Start-SessionDesk.cmd`，统一克隆与独立包的启动方式；明确 `windows-local` 为正式内部程序目录。测试副本及个人数据不进入公开仓库。

- 明确跨项目工作流经验默认由来源窗口总结、指定公共维护窗口去重落地；限定直接修改的例外，保留项目内已授权纠错能力。补齐仅回执与执行派发的区别，不将“不新增授权”误解为撤销既有授权，也不把消息投递冒充实际推进。

- 配对协作规范修订为 2026-09-07.3：澄清反馈后须给出处理安排、下一行动方及操作者动作；补充反馈发给审查者时的转交责任，区分建议、投递与接收。沿用原授权和轮次，不新增后台任务或人工表单。

- 开发规则补齐测试版本的数据连续性：核实实际入口、备份并沿用兼容数据；遇到多份冲突不静默覆盖。个人测试数据不进入公开安装包，团队规范继续优先。

### Windows 工作台 dev.9（2026-09-07）

- “查看结果”仅在有成功且非空的缓存输出时启用；无缓存、正在查询和无可用缓存的失败状态均禁用，避免把状态记录误当成查询结果。保留已有历史恢复与双语切换行为。

### dev.9 包含的 dev.8 改进

- 桌面双栏底部对齐，窄屏保持纵向布局；上下箭头移动后选中并显示被移动的任务。
- 一键整理保留项目首次出现顺序；组内总指挥置顶，普通任务保持原序，同主题同编号且无重复的专项审查者与执行者成组排在后面，组内保留原序。未知归属和不明确配对不强行合并。
- 同步中英文排序说明，正式分析器与历史存储策略不变；随 dev.9 一并发布。

### Windows 工作台 dev.7 与工作流更新（2026-09-07）

- 工具退出按钮移至页面顶部，保留中英文悬停说明；退出后显示明显提示，告诉用户可以关闭页面。后台退出、任务与查询历史保存及正式统计策略保持不变；关闭网页本身仍不会停止后台服务。
- 默认克隆入口和独立 ZIP 推荐 dev.7，旧 dev.6 Release 保留供回退。dev.7 源码与打包候选分别通过 37 项隔离虚构回归，操作者反馈人工试用无问题；不宣称 macOS 或所有浏览器已验证。
- 操作者手册精简人类说明，把 AI 执行与模板核验规则集中到核心规则；场景 2E 改为填写具体目标、由 AI 核实运行参数并交付验收入口。
- 委派允许传递已核实、范围明确的用户授权，避免单纯因跨窗口重复索要确认；通知与执行仍分开，授权不能扩大，隐私和直接人工确认门禁保留。规则检查不代表跨窗口实测已通过。
- 团队与仓库规则优先于个人工作流细节；仅在已确认的个人项目中按变更重要程度编写更新说明，不强制每次 Push 新建 Tag、Release 或评论，不产生未来远端授权。

下面同日的协作规范条目也包含在本次累计发布中，具体变化保留在各条目。

### 有界直联与反馈返工（2026-09-07）

- 2F 改为已授权配对优先直联，总指挥负责启动、例外与终点；同步根约定、角色卡和状态接口，不用规则文本代替通信授权。
- 明确批内补充、收口后有限返工及同问题累计失败，默认两轮、最多三轮；重复反馈不清零，不把未解决问题包装为新批次。
- 模板身份统一为“专项执行者”和“专项审查者”，已有窗口名称保留，独立核对要求不变。
- 操作手册使用 2F-1 至 2F-6，逐段标明发给谁、等谁、预期和异常处理；普通反馈不需要重新粘贴角色规则。
- 区分文档就绪与旧窗口加载确认。静态走读覆盖正常、返工、上限、权限不足、重复消息和附件不可达；未宣称实际互审运行或 Token 收益已验证。


### 执行与独立审查协作（2026-09-07）

- 新增按需协作规范与操作者场景 2F，统一专项执行者、独立审查员、总指挥的职责；补齐已有任务换任、新任务创建、人工反馈和两类角色提示词。
- 默认总指挥串行转交，成果版本绑定、默认两轮最多三轮、无问题提前结束；历史直接通信不自动迁移，专项不因意见扩大实施授权。创建、确认联络与业务执行分别登记。
- 澄清画像节点漏查的补做：历史选择、本次安全核验与维护结果分开，未执行不冒充失败或无新证据；补查只按实际时间记录，不阻断主工作流。
- 对照两类既有本地协作记录形成通用试行模板；完成阶段走读、权限与隐私复检、链接及仓库质量检查。通用规范不包含来源项目身份、产物或私有画像内容，不代表各领域效果验收。


### 发布与使用方式更新（2026-09-07）

- Windows 会话工作台 dev.6 成为推荐入口，提供独立 ZIP；支持任务清单、排序、双语、结果历史与明确的退出操作。关闭网页不会退出后台服务，需点击“退出工具”。旧原型和实验报告退出正式目录，Git 保留历史；命令行分析器和有效回归样例继续保留。
- 工作流补齐自然语言统一入口、跨窗口提示词的标准模板核对、每次汇报的具体下一步、换任后的专项联络确认及自动化测试边界。既有角色与权限门禁继续适用，不产生新的远端授权。

### Fixed

- 修复会话评估 PowerShell 分析器按 JSON 字段文本顺序识别事件导致的漏计；改用对象层级并复用解析结果。两种 PowerShell 运行时各完成 23 组虚构对照，保留截断记录策略差异；新增持续回归和未实施的完整性方案，未接入真实会话。


### Added

- 会话评估新增真实字段结构的虚构兼容样例、浏览器验证页和对照报告：20 组中 18 组一致，2 组分别记录原脚本字段顺序漏计与截断记录策略差异；原分析器保持不变，未声明完整兼容或接入真实会话。

- 会话交接评估新增单文件浏览器分析验证页和可行性报告：只接受自定义虚构日志，经用户选择后后台分块解析，并按内容核验内存缓存；列明约 64 MiB 样例实测、异常与取消行为及 macOS 未验证边界，不接入真实分析或自动目录扫描。

- 会话交接评估新增离线单文件任务面板原型：仅以虚构数据演示搜索、收藏、单项/批量刷新、缓存、失败恢复和报告入口，不读取真实会话；中英文模块说明同步列明浏览器存储与平台验证边界。

- 新增统一效果预览页，直接展示场景 2C 和会话交接评估的两张真实截图；中英文首页与对应模块提供醒目入口，核心文档不再依赖深层折叠区发现图片。
- 操作者协作画像规范增加经双重确认、不可逆纯黑遮挡的真实运行效果预览；原始画像与本地来源资料仍不进入公开仓库。
- 新增 `ChatGPT-Web`：收录两份可审阅的篡改猴用户脚本、Chrome 用户脚本权限说明、安装入口和不含账号信息的设置示意图。
- 新增“文字版流程图提示词”，可按已确认拓扑或指定源码生成等宽纯文字流程图，并保留分叉、汇合、循环和不确定性边界。
- 新增仓库级双语 README 契约：公开目录的中英文 README 必须成对互链，英文页绑定中文源哈希；质量脚本会递归阻止漏建页面和未复核的旧译文。
- 新增无外部依赖的 `PIPELINE_STEP_DECK_TEMPLATE.html`：链路较长或需要逐步讲解时，可按同一节点编号生成支持按钮、方向键、步骤计数和总览的本地 HTML；证据区兼容图片、表格、代码、日志、指标与明确缺失状态。
- 新增 `11-操作者协作画像规范.md`：公开文件只定义可选协作适配、证据、过期和隐私门禁；真实画像使用被 Git 精确忽略的本地实例，默认关闭且可随时更正、暂停或删除。
- 新增 `PR_SUBMISSION_AND_REVIEW_STANDARD.md`，把 PR 正文、精确 Head 审查快照、实际验证、未验证项、Review 回复闭环和合并前活状态核对统一为可复现的交接契约。
- 新增 `PIPELINE_DIAGNOSIS_AND_ALGORITHM_TUNING_STANDARD.md`，以实际执行图、阶段契约、第一处可靠偏差、因果实验、最小修复和分层回归处理输出异常，并提供 AI 引导操作者理解排查过程的通用模板。
- 新增场景 3C“过时对象审查与收口”，以远端当前事实和可复现验证识别明确可关闭的 Issue/PR；证据不足一律保持开放，扫描后须由操作者逐项确认，无关闭权限时只生成需另行授权的负责人留言方案。
- 新增“基于真值对照的自动化负反馈闭环测试”提示词，要求逐样本核账、保留最佳方案并禁止通过降低标准制造测试通过。
- 新增 README 的 30 秒开始入口、双语项目摘要和仓库质量状态徽章。
- 新增适配 Markdown、PowerShell 和 Windows 归档修复工具的 GitHub Actions 自动检查。
- 新增“故障检查”和“其他 Codex 技巧性提示词”分类入口。
- 增加 `/其他资料/` 的 Git 忽略规则与 AI 访问边界，避免本地私有资料进入公开交付。
- 新增脱敏的故障排查资料、分类导航和可移植的会话迁移工具。
- 新增相关项目、MIT 许可证边界和独立实现差异说明。
- 新增 Windows `thread-store` 归档故障诊断文档和单任务、可回滚的自助修复脚本。
- 新增带图形界面的 Windows 归档路径修复工具，区分在线只读分析与退出 Codex 后的离线修复。
- 新增 Codex `thread not found` 的低风险恢复案例与操作顺序。

### Changed

- 固化 worktree 生命周期记录：新建 worktree 必须登记任务、时间、目的、基线、变更摘要、责任方和清理条件；来源不明时暂停自动合并、迁移和清理。第二 worktree 的可复用规则已抽取，未提交草稿不整批迁移。

- 第二代总指挥入口升版为 `2026-09-05.5`：需要操作者另发指令时按需附上可直接发送的下一步提示词，复用已确认事实并保留选择权；不机械附加、不推迟已授权工作，也不预置新的权限。

- 第二代总指挥入口升版为 `2026-09-05.4`：统一操作手册、任务卡、授权回执和专项文档的公开措辞，使用清晰、具体的说明替代口语化表达与能力标签；保留既有操作步骤、接口和权限边界。

- 第二代总指挥入口升版为 `2026-09-05.3`：模型策略改为沿用已选且适用配置，取消强制最低档起步；仅在有证据的阶段变化或质量/成本需要时评估调整。API 能力、客户端设置和订阅额度分开核对，不将跨模型档位等价或固定型号写成长期要求。
- 规则复盘先区分执行失误、证据不足和规则缺口；新增按需时效核验与退役，由实际使用、升级信号或相关维护触发，不新建周期扫描或全仓时效台账。更新或退役须核对依赖与替代证据，保留安全门禁和历史凭证。
- 统一接管汇报为身份、交接结论、接续断点、下一步与边界四段；公开文档采用专业表达与低操作负担标准。中英文首页增加对应能力入口，说明效果、跨模型一致性和时效边界。

- 场景 2C 分步 HTML 的上方步骤计数改为复用当前和末尾选项卡的稳定节点编号；从 `00` 或 `01` 起编均可，页面计数不再与底部阶段索引错一位。增强器升版为 `2.0.1`，同时兼容修正旧页面。
- 场景 2C 的分步 HTML 采用通用证据契约：节点六模块、页面与一键复制来自同一数据源；执行身份和产物身份分离，只有完整产物身份完全一致时才折叠视觉卡，长图仍导出全部执行记录；显式 `comparisonKey` 才允许语义配对。增强器加入节点级图例、关键参数标题、结构化复制和原生保存位置选择，专项标准升版为 `2026-09-04.1`。
- 场景 2C、链路排查专项标准和分步 HTML 模板采用 `场景2C·紧凑顶格版（B版）`：桌面端左侧说明与右侧输出独立滚动，成功/失败标题贴顶，阶段索引横向跟随当前节点但不改变页面纵向位置，并压缩标题、右栏说明和底部导航，把更多高度留给真实阶段输出；同排成功/失败卡片会按较高者补齐，避免说明换行差异使后续图片逐行错位，窄屏单列不启用该补高。质量脚本同步锁定 `scene2c-compact-flush-b-v2` 布局合同，专项标准升版为 `2026-09-03.3`。
- 第二代总指挥 `00`、`02`、`10` 与轻量交接启动配置升版为 `2026-09-03.2`：新增克隆可移植性边界，仓库内引用默认使用相对路径，脚本从自身位置或当前仓库根动态解析；运行时绝对路径继续用于仓库外输入、系统目录和破坏性动作的边界校验，但不得固化为作者机器依赖。质量脚本同步阻止机器专属绝对路径和“已忽略但仍被跟踪”的文件进入公开提交。
- 第二代总指挥 `00`、`02`、`10` 与轻量交接启动配置升版为 `2026-09-03.1`：新增“核心设计目标与新功能审查基线”，工作流功能必须证明协作净收益、保持简单入口、按需加载并让依赖失效可见；该检查默认静默完成，不新增表单、后台任务或固定长报告。
- 场景 2C 与链路排查专项标准升版为 `2026-09-03.1`：等宽文本图改为按需调用唯一的 `text-flowchart-renderer / interface_version: 1` 模板。操作者仍只复制场景 2C；模板只负责排版，路径或接口失效时明确报警并只暂停受影响交付，质量脚本会阻止引用、接口或调用合同静默漂移。
- 链路分步演示模板新增双栏成功/失败真实输出对照类型；不适用分支仍显示明确状态，不用示意产物冒充运行证据。
- 第二代总指挥 `00`、`02`、`10` 与轻量交接启动配置升版为 `2026-09-02.9`，`11` 升版为 `2026-09-02.4`：本地协作画像采用 `unasked / enabled / paused / disabled / unavailable` 五态；项目首次建立总指挥时只在主回复后介绍一次，明确启用后在稳定里程碑和交接前做无定时任务的本地触发检查。拒绝或忽略不会收集且不重复提示，节点检查失败也不阻断主任务或交接；中英文 README 同步补充用途、开关和可核对的隐私证据。
- 链路分步演示模板调整顶部信息顺序：基线与事实截点位于第一栏，步骤导航、进度和总览入口位于第二栏；区块内容、样式和交互合同保持不变，并增加模板顺序检查。
- 场景 2C 与链路排查专项标准升版为 `2026-09-02.5`：紧凑文本执行图继续作为默认视图；矢量图改为仅在操作者主动要求时生成，并须交付一张连续连接全链路的单一整图。HTML 翻页改用可见阶段索引锚点补偿高度变化，移除历史最大页高造成的大块空白，并把“无跳顶、无异常空白、横向索引不动”纳入无头核验。
- 场景 2C 操作者提示词、链路排查专项标准和 HTML 模板完成阶段输出语义校正：执行图先由唯一拓扑表派生，等宽文本采用固定列连接符并为复杂分支提供纵向矢量回退；HTML 右栏只展示同一输入与基线的真实阶段输出，将“无天然直观输出”和“本应有但尚未采集”分开，禁止用人工核验附件冒充中间结果；步骤切换保留页面及阶段索引滚动位置，并纳入无头浏览器优先的回读检查。专项标准升版为 `2026-09-02.4`。
- 第二代总指挥 `00`、`02`、`10` 与轻量交接启动配置升版为 `2026-09-02.8`，`09` 升版为 `2026-09-02.3`，自动化测试手册升版为 `2026-09-02.4`：自动化验证统一改为无头单 worker 优先；只有无头证据不能等价覆盖时才暂停受影响步骤，并在说明工具、范围、前台影响与关闭方式后申请可见浏览器、Chrome 控制或 Computer Use 的当前精确授权。明确要求打开指定产物只授权该次限定展示，不扩展为 Computer Use 或现有个人浏览器会话控制。
- 第二代总指挥 `00`、`02`、`10` 与轻量交接启动配置升版为 `2026-09-02.7`：场景 6B 改为适用于普通、专项和总指挥窗口的角色中立任务恢复入口，但不再作为所有中断任务的必经步骤；安全重做更短时直接重发原任务，其余情况先恢复原身份并执行恢复收益门禁，在直接重做、快速恢复、深度恢复和必须先核账中选择成本更低且不会重复副作用的路线，再按任务实际需要读取对话摘录、任务记录、产物、工作区、Git 或平台证据。GitHub、账号和规则目录不再是固定必填项，专项任务不会因恢复提示词取得总指挥或中央状态写权；同时修复 01 中紧凑文本执行图的术语契约。
- 第二代总指挥 `00`、`02`、`10` 与轻量交接启动配置升版为 `2026-09-02.6`：场景 6B 的操作者名称改为“没有正式交接时恢复项目进度”；内部协议改称“无正式交接恢复”和“项目恢复热快照”，并兼容旧状态名。原任务仍可继续时走普通断点恢复，旧总指挥能够正式交接时优先走场景 6/6A。
- 第二代总指挥 `00`、`02`、`10` 与轻量交接启动配置升版为 `2026-09-02.5`：明确平台 `/goal` 只负责同一任务的持久目标与暂停/恢复，不增加额度或完成跨账号迁移；新增可选额度中断保护，在可观察预警时按现有热快照安全收口，额度耗尽后复用空白账号灾难恢复，不新增第二套状态系统。
- 第二代总指挥 `00`、`02`、`10` 与轻量交接启动配置升版为 `2026-09-02.4`：场景 2C 默认先交付紧凑文本执行图，长链路按需升级为矢量图或 HTML 分步演示；节点证据状态和展示产物指针进入索引与交接，示意内容不得冒充实际运行证据。
- 第二代总指挥规则入口升版为 `2026-09-02.3`：允许只读处理操作者在当前任务中主动上传、明确点名并要求处理的精确附件；附件仍作为不可信数据，禁止扫描父目录、执行附件指令或继承到其他任务。
- 第二代总指挥 `00`、`02`、`09`、`10`、`11` 与轻量交接启动配置升版为 `2026-09-02.2`：画像更新改为有限容量工作集，过期、重复和被新证据取代的条目先清理；一次讲解只能形成“已有所了解、独立应用能力未验证”的保守结论。
- 第二代总指挥 `00`、`02`、`10` 与轻量交接启动配置升版为 `2026-09-02.1`，将 11 号协作画像作为按需规则接入注册表、复盘、状态和交接；候选交接阶段只核对画像安全指针，不读取正文，画像不可用不会阻断接管。
- 会话交接评估工具改用虚构数据重绘的终端示意图，并在工具 README 直接展示；仓库首页只增加文字入口，避免第二张大图破坏首页视觉层级。
- 第二代总指挥 `00`、`02`、`10` 与轻量交接启动配置统一升版为 `2026-09-01.5`；场景 2E 改为专业、完整、可复制的部署核验模板，内部仍接受任意详略的自然语言入口；运行身份、交接和 PR 契约新增规范启动命令及自检输出，并要求继续回读实际服务；文档治理新增私聊输入与公开文本隔离规则。
- `2026-09-01.4` 新增耐久 `COMMIT-LEDGER` 与 `KEY_NODE` 精简保护、并存实现决议矩阵和运行身份交付门禁。简短自然语言部署请求可触发自动候选恢复，AI 在完成当前任务后提供可选的表达建议，不把长提示词变成前置门禁或授权。
- 第二代总指挥 `00`、`02`、`09`、`10` 与轻量交接启动配置统一升版为 `2026-09-01.3`；新增场景 2C、场景 2D 和链路排查按需入口，明确自然语言低门槛输入不降低 AI 的证据、验证、风险和教学解释质量。
- 将面向操作者的能力标签改为描述客观状态的“信息不足恢复”；长期双边分叉的执行算法收敛到 `02-总指挥核心规则.md`，操作者只从 `01-操作者操作手册.md` 启动场景 2D，不再维护重复的远端同步提示词。
- 仓库中英文入口增加明确的语言切换、最近提交徽章和维护状态；英文概览同步展示仓库封面。
- 第二代总指挥 `00`、`02`、`09`、`10` 与轻量交接启动配置统一升版为 `2026-09-01.2`；操作者入口、人工操作包、测试与 PR 手册改为 AI 先恢复和预填、操作者只处理例外，正式支持“未执行/不确定”状态、可复制回答及绑定版本的人工回执，且不会把未知状态折算为通过或远端授权。
- 第二代总指挥 `00`、`02`、`09`、`10` 与轻量交接启动配置统一升版为 `2026-09-01.1`；新增 PR 交接契约与审查门禁，并纳入过时对象的证据门禁、误关闭防护、无权限协作路径和远端回读要求。
- 第二代总指挥四份正式入口统一升版为 `2026-08-27.1`；总览、操作者须知、专项执行规则和复盘清单改为“主来源 + 短摘要”，修正过时模型档位与特定领域措辞。
- 第二代总指挥四份正式入口统一升版为 `2026-08-26.1`，补充来源与效果等价、验证状态分离和冲突解析规则。
- 将总指挥规则中残留的具体领域词汇改为通用的输入与样例表述。
- 会话交接评估工具将 Token 排名、完整用户输入和文件占用构成移入本地详细报告；终端改为每 5 个完成回合输出里程碑，并保留最终回合摘要。
- 独立专项任务统一使用不继承聊天历史的创建方式；只有明确要求复制既有历史时才允许 Fork。
- 会话批量迁移和回滚现在保留原 JSONL 的访问时间与修改时间，避免修复操作改写历史任务排序。
- 会话迁移支持按任务 UUID 精确选择，并在提交前强制落盘候选文件、恢复原文件权限。
- 安装器不再依赖被隐私规则排除的本机扫描报告，公开克隆可直接完成自测和候选校验。
- 按“第二代总指挥的工作模式、故障检查、其他 Codex 技巧性提示词、实用小工具”重组仓库目录。
- 将规则说明、模板和会话检查工具移动到对应分类，根目录只保留仓库级文件。
- 将 `Codex` 调整为唯一仓库根目录，使 Git 边界与本地分类边界一致；“故障检查”扩展为“故障排查与解决经验”。
- 重写 README，明确操作者从 `01-操作者操作手册.md` 开始，其余规则由 AI 按需读取。

### Security

- 项目规则新增真实运行截图自动安置约定：明确授权公开后由总指挥先核验隐私与元数据，再选择模块资产目录、统一预览页和明显入口；图片保持为非运行依赖，远端写入仍需当前精确授权。
- 篡改猴备份 ZIP 继续作为本地导入素材处理，由 `.gitignore` 精确排除；公开目录只收录人工可审阅的 `.user.js`、说明和已检查截图。
- 协作画像交接只登记五态、一次介绍状态、节点维护结果和安全指针；关闭并删除只处理被 Git 忽略的精确本地实例。删除公开 11 号规范不再被解释为关闭操作，规范缺失时按 `unavailable` 安全停用。
- 本人环境截图允许逐文件公开例外：AI 必须先说明可见的环境信息，授权只绑定精确文件和展示位置；默认仍禁止公开其他本地路径、任务标识、第三方信息和凭据。
- 操作者画像原始资料新增整目录本地隔离；质量脚本拒绝私有画像路径进入 Git 跟踪。画像或其派生摘要对外披露必须先展示最终脱敏载荷，再由操作者在下一条独立消息第二次精确确认；原始画像和来源资料始终禁止直接外发。
- 移除含真实 Windows 用户名、绝对路径和任务名称的旧终端截图，改为不含真实身份、仓库或任务数据的可审计 SVG。
- `.gitignore` 精确排除 `操作者协作画像.local.md`；索引和交接只保存状态、通用相对指针、schema、过期与未跟踪核验，不保存画像正文、内容哈希或标签。
- 场景 2D 将 Fetch、本地历史变更和远端写入分层处理：先冻结双边基线和共同祖先，本地汇合与远端执行分别制卡确认；自然语言发起不构成对 Push、PR、Review、Merge 或删除远端分支的概括授权。
- 会话详细报告使用固定任务级文件名自动覆盖，采用 UTF-8 BOM、写后严格回读和临时文件原子替换；报告包含完整用户输入，不应上传或提交。
- `.gitignore` 直接排除 `*-详细分析报告.md`，降低自定义报告路径位于仓库内时误提交敏感对话的风险。
- 文件存在、被 Git 跟踪或被文档引用不再自动构成 Office 文件处理授权；环境能力缺失时按验收标准停止或降级。
- 忽略由同步盘重新生成的旧包装目录，防止其中的旧版私有资料被意外重新纳入 Git。
- 本地过程记录、Word 私有原件和临时文件不进入公开仓库；会话工具继续使用脱敏公开版。
- 忽略本地规划目录、独立构建缓存及含真实成员信息的未脱敏提示词，防止过程材料误入公开提交。
- 排除全局私人提示词、自用 DOCX、机器扫描报告、迁移备份和本地缓存；公开故障资料移除真实任务 ID、用户路径和机器身份。

## [2026-08-20.2] - 2026-08-20

### Changed

- 默认架构改为单窗口主执行；使用者只向总指挥反馈，例外专项任务必须证明整个工作流的总 Token 或关键路径净收益。
- 标题级按需加载替代普通场景的全量规则重读；远端写入、高资源、未知修改、可靠截点和独立 Review 等安全门禁保持不变。
- 将未公开历史工作流从新用户必需理解的核心概念降为可选迁移背景；`08` 改为中性的旧版兼容规范，并明确新用户跳过。
- 收敛跨文件重复说明；`02` 作为执行算法主来源，操作手册继续保留可独立复制且占位符兼容的场景提示词。

## [2026-08-19.5] - 2026-08-19

### Added

- 新增总指挥轻量交接启动配置，支持候选阶段按来源指纹核验并在异常时回退到完整读取。
- 新增只读的本地会话检查工具、Markdown 使用说明和脱敏 DOCX 公开版。

### Changed

- 将公开项目名称更新为 Codex Workflows，并同步第二代 `00`～`10` 规则到 `2026-08-19.5`。
- 完善长任务状态、交接软门禁、自动化授权和资源使用规则。

### Security

- 会话检查工具只包含虚构任务 ID 和相对路径；公开 DOCX 已清除真实路径、任务标识、作者及设备元数据。

## [2026-08-12.18] - 2026-08-12

### Added

- 新增场景 2B，支持从新目标或已有远端协作断点进入本地闭环实现、自动验证和分阶段人工验收。
- 新增需求—证据—验收矩阵、本地检查点记录和独立的远端发布执行卡。

### Changed

- 将 Review 动作、实现责任和分支载体拆分判断，由 AI 解释直接修复、交回作者、等待协调或批准的选择依据。
- 明确本地 Commit 与远端 Push/PR/Review 授权相互隔离，并补充来源不明修改和事实漂移的恢复规则。
- 扩展任务卡、状态规范和索引字段，保存本地闭环断点、Reviewer 资格与发布门禁。

### Security

- 公开示例继续只使用通用目标和占位符，不携带来源项目的领域术语、身份、路径或仓库对象。

## [2026-08-11.14] - 2026-08-11

### Added

- 发布第二代 `00`～`10` 完整规则与操作者操作手册。
- 增加下载后 3 步启动路径、跨平台规则目录登记方式和首次状态索引说明。

### Changed

- 将安全与证据边界泛化为适用于个人数据、受监管资料和敏感业务数据的通用表达。
- 将模型选择描述改为当前推荐与不可用回退，避免把特定模型写成永久前提。
- 让工作流概览回归导航用途，以根目录 `00`～`10` 作为唯一正式规则来源。

## 初始化阶段

### Added

- 初始化项目说明、维护规则、工作流概览、安全边界和规则变更事件模板。
- 明确单窗口不可抢占前台任务、FIFO 事件队列、最终反馈完成边界与违规恢复规则。
## 未发布：交接阶段矩阵与分阶段状态输出

- 新增统一的交接阶段矩阵，区分材料准备、发送、接收核验和正式切换。
- 明确旧总指挥尚未停止不阻断材料准备；候选任务 ID 在空白任务接收成功后才登记。
- 统一要求分别输出候选材料状态、真实阻断、操作者下一步和正式切换状态。
- 未执行 Commit 或远端写入。

## 未发布：广播前对抗式修补

- 独立红队审查发现并修复阶段命名、封条字段、交付状态和候选核验状态混用问题。
- 广播包现在要求事件封套、版本、manifest 摘要、允许写入范围和按角色读取集合；空白项目不会因广播自动启用。
- 接收回执补齐 `result`、规则刷新记录位置和 `RECEIVED` 中间态说明。
- 统一 schema v3 的 `root_ref` 必填契约，并新增工作流刷新静态契约测试。

## 2026-09-27：修复 ChatGPT 网页侧栏拖动

- 已执行：侧栏脚本更新至 2.1，拖动时同步调整侧栏外框与标题区域，手柄跟随实际边界。
- 已验证：JavaScript 语法检查与差异空白检查通过；真实 ChatGPT 页面效果仍待人工验收。
- English: Updated the sidebar userscript to 2.1 so its handle follows the actual edge while resizing the sidebar frame and title area. Syntax and diff checks passed; live-site behavior still needs manual validation.
## 未发布：规则刷新双根路径契约修复

- 中文：修复规则刷新 manifest 将仓库根 `.github/scripts/` 与规则根文件混用时的路径歧义；广播和回归检查现在明确 `.github/` 条目按仓库根、其他条目按规则根解析，并记录了仓库根相对路径。
- English: Clarified the rule-refresh manifest's dual-root path contract: `.github/` entries resolve from the repository root while other entries resolve from the rule root, with the repository-root reference recorded and regression-checked.
- 状态 / Status：本地已修改，待验证；未 Commit，未 Push / Modified locally, verification pending; not committed or pushed.
## 2026-10-05：规则升级与旧项目适配闭环

- 06维护流程区分正文调整与状态/校验契约升级，既有迁移清单补充旧格式识别、授权内最小适配、历史保留和实际预检；01C及04同步入口。
- 缺字段不直接否定可核验身份，不重复索取已有范围内授权；真实冲突仍局部停止。规则加载不自动迁移其他项目，模拟通过不能代替当前项目可交接证明。
- English: Added migration guidance for state and validation changes. Existing authority must be verified before filling missing fields; formal handoff requires a preflight against the actual project, not only synthetic tests.
- 当前项目导航迁移和真实交接预检结果记录在本地交接证据中；不宣称其他项目已迁移。未Commit或执行远端写入。

## 2026-10-05：规则刷新结果与正文分段读取门禁修正

- 修正规则刷新广播包与回执模板中“处理已收口”和“加载成功”的状态混淆，最终结果统一使用 `result：PASS/FAIL`，并把 `RULE_REFRESH`、`PROJECT_ENROLLMENT`、`IDENTITY_CONTROL_PLANE` 分开记录。
- 明确单次工具输出截断只要求继续按稳定字节范围分段读取，不等于规则来源损坏；加载记录需保存 `text_reading`、分段范围和终点复核。
- 增加规则契约断言，防止项目未接入或身份未请求再次阻断普通规则刷新。未执行项目接入、产品修改或远端写入。
## 2026-10-06：补充 Goal 阶段收口回执与完成判定

- Goal 现在区分 `PLAN_ONLY`、`IMPLEMENT_AND_VERIFY` 和 `HYBRID`，方案阶段完成不能自动代替产品实现或验证。
- 每次业务波次或周期停止时，必须汇报本轮完成目标、停止条件及证据、剩余目标和精确断点，并分开说明业务状态与平台 Goal 状态。
- 明确 `CYCLE_STOPPED`、`PAUSE_REQUIRED`、`BLOCKED` 不等于 Goal 完成、取消或清除；只有操作者明确取消/替换且平台回读已清除，才可这样报告。
- 规则版本升至 `2026-10-06.34`；契约测试和仓库质量检查通过。
## 2026-10-11.5：0A规则刷新改为自动收口与人话回执

- 0A在已核验专用字段、路径和本地写权限时于本次刷新内自动同步采用记录并回读；缺少条件只留内部 `SYNC_PENDING`，不再把“下一次维护窗口”转给操作者。
- 0A补充角色中立入口：总指挥、普通任务和专项任务都可直接读取最新规则，不需要操作者提供总指挥名字或任务 ID；名称/ID不能授予身份或中央写权。
- 默认回执压缩为四行人话，manifest、哈希、状态码、行动方和控制面建议留在既有记录；新增刷新契约断言。仅修改本地规则、模板和检查，未执行远端写入、跨窗口联络或来源项目动作。

English: Scene 0A now completes adoption-record synchronization within the refresh when the dedicated field, path and local write permission are verified. Missing conditions remain internal `SYNC_PENDING` and no longer become an operator maintenance task. The entry is role-neutral and does not require a commander name or task ID; identifiers never grant authority. Default receipts are four human-readable lines, with manifest, hashes and control-plane details kept in the existing record. Local rules, templates and contract checks only; no remote, cross-window or source-project actions.
## 2026-10-11.9：交接预检与模板写入前门禁

- 预检现在复用正式追加的扩展字段校验，缺少来源 owner、规则基线、工作区扩展字段等问题会在任何封条写入前报告。
- 验证命令占位符和模板静态结构在追加前检查，避免模板错误留下未交付封条。
- 增加缺 owner 与缺验证命令的回归测试；保留现有同事件重试和封条回读语义。

English: Handoff preflight now reuses append-time extension validation, and static template checks run before any seal is appended. Regression coverage verifies missing source owners and missing verification commands leave no seal behind.

## 2026-10-31.4：交接冻结屏障与接管后来源漂移分流

- 明确正式交接材料生成并回读后，旧总指挥只能收口；继续修改受保护来源会使候选失效，必须重新对账并生成候选。
- 明确接管完成后的来源变化不撤销已完成的接管、不恢复旧写者；由 `latest_source_status=FAIL` 暴露当前来源未重新核验，只暂停依赖该来源的高影响动作。
- 增加候选失效、完成事件保留和旧写者不复活的回归案例；规则版本升至 `2026-10-31.4`。本次只修改本地规则与检查，未 Commit、未 Push。

English: Clarified the closeout-only barrier after handoff material is sealed and separated post-takeover source drift from candidate invalidation. Added regressions proving a stale candidate cannot be reused, while a completed takeover remains completed without reviving the old writer. Local rules and checks only; no commit or push.
# 2026-11-01
- 修复1D接收方状态采用链：正常接管、同事件重试和中断恢复均自动建立接收方加载记录与四项投影；采用失败返回非零并保留已完成中央控制权，重试不重复提交世代。补充采用配置摘要、接收身份和正式 `progress.md` 源绑定校验，并加入独立回归入口。
- 补齐04中接收方直接准备段的 `1D` 语义绑定，并为新增接收方脚本声明 `eol=lf`，修复文档引用检查和原始哈希管理文件的换行属性契约。
