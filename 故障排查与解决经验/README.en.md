# Troubleshooting knowledge base

[简体中文](README.md) | **English**

<!-- README-SOURCE-SHA256: 38c7792a93d3be1eb9a0b098f84ec9f8ac0b90961e3ac5fc375d3efe057c2dca -->
This directory contains sanitized Codex and companion-tool incident records with explicit evidence boundaries. Start with the symptom table. You do not need to understand the directory layout or read every investigation.

On 2026-12-18 we reviewed four cases previously marked resolved. Archiving and configuration loading moved to partially resolved. The tool-name and cross-provider query cases retain their narrow conclusions. Original materials and private evidence stay local.

## Moving to a new Windows PC

The [Magpie Windows setup and troubleshooting guide (Chinese)](../引用的外部工具/Magpie/Windows换机配置与排障手册.md) belongs with external-tool documentation. Its essential setup steps and initial troubleshooting actions are readable from one Markdown file. It contains no personal settings or credentials; recovery still requires your own local records and checks on the new PC.

## Find a case by symptom

| ID | Symptom | Current status | Entry |
| --- | --- | --- | --- |
| `TRB-001` | Archiving on Windows reports `thread-store` / `os error 2`, although the session file exists | **Partially resolved. Archiving worked twice, but the path can revert.** | [Archive-path failure](<01-对话找不到或归档出错/TRB-001-归档时提示文件找不到/TRB-001-归档时提示文件找不到.md>) |
| `TRB-002` | The original task shows `thread not found`, while its record may still exist | **Partially resolved: one recovery case verified** | [`thread not found` recovery](<01-对话找不到或归档出错/TRB-002-打开对话时提示找不到/TRB-002-打开对话时提示找不到-恢复方法.md>) |
| `TRB-003` | Tasks disappear from the list after an account or route switch, although files remain | **Partially resolved: historical workaround verified** | [Split history lists](<02-登录、账号和模型问题/TRB-003-换账号后原对话不见了/TRB-003-换账号后原对话不见了-历史列表分裂.md>) |
| `TRB-004` | A task remains visible but cannot continue after an account or provider switch and reports ciphertext validation errors | **Partially resolved: no general fix** | [Old task cannot continue](<02-登录、账号和模型问题/TRB-004-换账号后旧对话打不开/TRB-004-换账号后旧对话打不开-恢复方法.md>) |
| `TRB-005` | Transferring an old conversation causes an error, possibly `invalid paginated history lineage` or an out-of-range cutoff | **Unresolved: real operations suspended** | [Old conversation transfer error](<02-登录、账号和模型问题/TRB-005-转移旧对话后报错/TRB-005-转移旧对话后报错-暂不处理.md>) |
| `TRB-006` | Messages between AI tasks receive no reply, repeat an old answer, end in an empty turn, or receive no acknowledgment | **Unresolved: log-based diagnosis and prevention procedures available; automatic interception not implemented** | [AI task messages receive no reply: diagnosis and prevention](<03-AI任务发消息没回应/TRB-006-发消息给AI任务却没回应-排查与预防.md>) |
| `TRB-007` | A long task reports a 400 for excessive length or an unmatched tool call or result, 401, unsupported-model 404, 429, either of two 502 signatures, 503, 504, or a dropped stream | **Partially resolved: triage and recovery available; failures still observed after the reported fix** | [Long tasks and HTTP errors index](<04-网络断开或服务报错/TRB-007-任务太长或网络报错/TRB-007-任务太长或网络报错-总说明.md>) |
| `TRB-008` | The official ChatGPT account still shows Codex capacity, reconnects, and stream disconnects in a clean environment | **Unresolved: initial support reply; workspace and `/status` details pending** | [Official-account capacity and stream disconnect](<02-登录、账号和模型问题/TRB-008-官方账号容量不足或总断开/SYS-TRB-008-官方账号容量不足或总断开.en.md>) |
| `TRB-009` | A task flashes `Model provider 'OpenAI' not found` and cannot load `config.toml` | **Partially resolved. Reopening succeeded. Message delivery remains untested.** | [Missing model provider in project configuration](<02-登录、账号和模型问题/TRB-009-打开项目时找不到模型/SYS-TRB-009-打开项目时找不到模型.en.md>) |
| `TRB-010` | A multi-part request receives only a kickoff note or promised next action, then ends with a non-empty answer before the task is complete | **Unresolved**; partially mitigated: independent checks and bounded continuation tested for new CLI tasks; existing desktop conversations are not connected | [Task ended before closure](<05-任务没做完就结束/TRB-010-任务没做完就结束/SYS-TRB-010-任务没做完就结束.md>) |
| `TRB-011` | Switching models rejects a historical tool name with an `input[N].name` character-pattern error | **Resolved for the original task only, with operator confirmation that it could continue.** | [Invalid characters in historical tool names (Chinese)](<06-工具调用与上下文协议/TRB-011-切换模型后工具名称校验失败/ERR-TRB-011-历史工具名称包含非法字符.md>) |
| `TRB-012` | Memory usage rises again while multiple tool services remain resident, possibly alongside a `configRequirements/read` timeout | **Partially resolved: page-file relocation verified; growth, root cause, and safe reclamation remain open** | [High memory and resident tool services (Chinese)](<07-资源与进程问题/TRB-012-高内存与工具服务常驻/SYS-TRB-012-高内存与工具服务常驻.md>) |
| `TRB-013` | Tools report `Transport closed`, the original Wangwang tab disconnects or messages are missing after login, an attachment path is unreadable, or a download returns 415 | **Partially resolved: protect the original tab and verify its connection. Attachment/download fixes remain unverified and Feishu evidence is missing** | [External access and content delivery](<08-外部工具与来源访问/TRB-013-外部访问链与会话恢复/SYS-TRB-013-外部工具访问链与会话恢复.md>) |
| `TRB-014` | A handoff source changes after material preparation, or live source verification fails after takeover | **Partially resolved: restricted transfer after an append verified, direct edits outside the entry remain possible** | [Handoff candidate source drift](<09-交接与状态管理/TRB-014-交接候选来源漂移/SYS-TRB-014-交接候选来源漂移.en.md>) |
| `TRB-015` | A Codex Desktop turn stops making progress after a tool completes; pausing and resuming sometimes helps | **Partially resolved: host-stall class confirmed; no general vendor fix confirmed** | [Desktop turn stall and pause/resume](<05-任务没做完就结束/TRB-015-Codex桌面回合卡住/SYS-TRB-015-Codex桌面回合卡住与暂停恢复.en.md>) |
| `TRB-016` | Session handoff assessment fails because one task history contains multiple model-provider markers | **Resolved for provider-change query failures only. Verify project identity separately.** | [Cross-provider session query conflict](<02-登录、账号和模型问题/TRB-016-会话交接评估跨提供商冲突/SYS-TRB-016-会话交接评估跨提供商冲突.en.md>) |
| `TRB-017` | The error page and normal page alternate after a backend reconnect, with an identity-not-ready error | **Unresolved: historical evidence identifies a recovery failure; the initial stop and durable fix remain unconfirmed** | [Backend recovery loop: sanitized summary](<07-资源与进程问题/TRB-017-Codex网络失败与桌面容器重启循环/SYS-TRB-017-Codex后台恢复循环-公开摘要.md>) |
| `TRB-018` | The user suspects “model degradation”; multiple Codex/ChatGPT tasks remain in “Thinking” for a long time while proxy, DNS, WebRTC, and third-party risk-score signals appear | Partially mitigated. DNS and long-term stability remain unverified. Model downgrade is unproven. | [Stalled requests and proxy paths: sanitized record](<04-网络断开或服务报错/TRB-018-模型降智疑虑、请求卡顿与代理路径/README.en.md>) |
| `TRB-019` | Skydive appears in Windows Start but no window opens | Unresolved. Windows launched the entry point. Setup remains unverified. | [Skydive launch without a visible window (Chinese)](<07-资源与进程问题/TRB-019-Skydive启动后没有窗口/SYS-TRB-019-Skydive启动后没有窗口.md>) |
| `TRB-020` | Control registration changed but completion or adoption failed | Partially resolved. Verified with isolated repositories. | [Investigation (Chinese)](<09-交接与状态管理/TRB-020-接管登记后未能完成/SYS-TRB-020-接管登记后未能完成.md>) |
| `TRB-021` | Session Desk queries work but list buttons appear unresponsive | Resolved. The operator confirmed recovery. The original cause remains uncertain. | [Investigation (Chinese)](<09-交接与状态管理/TRB-021-会话评估清单操作无变化/SYS-TRB-021-会话评估清单操作无变化.md>) |
| `TRB-022` | Session Desk loses its local service while the tab remains open | Partially resolved. Reconnection and one worker recovery verified. Actual sleep and wake remain unverified. | [Investigation (Chinese)](<07-资源与进程问题/TRB-022-会话评估页面失联/SYS-TRB-022-会话评估页面失联.md>) |
| `TRB-023` | A local image edit changes unrelated pixels | Partially resolved. Both prompts and the default route were updated. No original files were retested. | [Investigation (Chinese)](<06-工具调用与上下文协议/TRB-023-局部改图越界/SYS-TRB-023-局部改图越界.md>) |
| `TRB-024` | Session Desk keeps a console open and stops working when it is closed | Resolved for both Windows source launchers. | [Investigation (Chinese)](<07-资源与进程问题/TRB-024-会话评估启动黑窗/SYS-TRB-024-会话评估启动黑窗.md>) |
| `TRB-025` | A scheduled alert disappears before dismissal | Unresolved. Desktop visibility and manual dismissal remain unverified. | [Investigation (Chinese)](<07-资源与进程问题/TRB-025-到点提醒提前消失/SYS-TRB-025-到点提醒提前消失.md>) |

“Resolved” applies only to the platform, version, and evidence scope stated in the case. “Partially resolved” means that a verified recovery or workaround exists while the root cause, durable fix, or other environments remain open. “Unresolved” means that no verified solution is currently available; the record provides investigation progress, evidence, and stop conditions.

## Do these three things first

1. Preserve the complete error text, occurrence time, product version, and failure stage. Sanitize before sharing.
2. Separate visibility, continuation, request, and local-data failures. Do not apply a fix based only on a similar-looking symptom.
3. Before changing sessions, databases, accounts, remote state, or resending actions, preserve the evidence and check for existing side effects.

## Direct links by HTTP code

| Code | Dedicated handling note |
| --- | --- |
| `400` conversation too long | [HTTP-400-TRB-007-conversation-too-long](<04-网络断开或服务报错/TRB-007-任务太长或网络报错/HTTP-400-TRB-007-对话内容太长.md>) |
| `400` tool pairing | [Missing result · `No tool output found`](<04-网络断开或服务报错/TRB-007-任务太长或网络报错/HTTP-400-TRB-007-工具调用顺序不对.md#missing-output>) · [Missing call · `No tool call found`](<04-网络断开或服务报错/TRB-007-任务太长或网络报错/HTTP-400-TRB-007-工具调用顺序不对.md#missing-call>) |
| `401` | [HTTP-401-TRB-007-credentials-or-authorization](<04-网络断开或服务报错/TRB-007-任务太长或网络报错/HTTP-401-TRB-007-登录或授权被拒绝.md>) |
| `404` | [HTTP-404-TRB-007-model-not-supported](<04-网络断开或服务报错/TRB-007-任务太长或网络报错/HTTP-404-TRB-007-当前模型不支持.md>) |
| `415` file-content download | [TRB-013-attachment-input-and-file-download](<08-外部工具与来源访问/TRB-013-外部访问链与会话恢复/SYS-TRB-013-外部工具访问链与会话恢复.md#attachment-delivery>) |
| `429` | [HTTP-429-TRB-007-model-route-rate-limit](<04-网络断开或服务报错/TRB-007-任务太长或网络报错/HTTP-429-TRB-007-请求太多被限流.md>) |
| `502` | [HTTP-502-TRB-007-upstream-gateway](<04-网络断开或服务报错/TRB-007-任务太长或网络报错/HTTP-502-TRB-007-服务中转出错.md>) |
| `503` | [HTTP-503-TRB-007-service-unavailable](<04-网络断开或服务报错/TRB-007-任务太长或网络报错/HTTP-503-TRB-007-服务暂不可用.md>) |
| `504` | [HTTP-504-TRB-007-gateway-timeout](<04-网络断开或服务报错/TRB-007-任务太长或网络报错/HTTP-504-TRB-007-服务等待超时或断开.md>) |

## Model-degradation concerns, throttling, and stalls

TRB-018 retains the Chinese search term “降智” and distinguishes ability concerns, request retries, compaction failures, and network-path issues. The public entry contains only sanitized historical observations. Originals with details of specific task runs and private evidence are excluded from publication.

A network-test score does not measure model ability or account-ban probability. DNS paths, end-to-end first-visible output, long-term stability, node billing multipliers, and controlled ability comparisons remain open. Keep this case distinct from host stalls after tool completion (TRB-015) and desktop restart loops (TRB-017).

## Recording and reviewing incidents

1. **Classify every actual report**, including immediate recoveries, resolved cases and recurrences. Match the symptom, failure stage and exact error. Append the date, change and outcome to the existing case. Separate opposite error directions. Allocate an unused ID only for a new incident type. If evidence or safe redaction is unavailable, keep an authorized local record of the gap and when to revisit it.
2. **Preserve evidence before judging the fix.** Record the original action, success criteria, minimal intervention and outcome. Before marking a case resolved, check the failure and the same operation on the same target after intervention, a control that could disprove the claim, and side effects. Cover recurrence conditions for intermittent failures. Distinguish new tests from historical review. Avoid replaying risky actions for verification.
3. **Match the status to the evidence.** Mark a case resolved only within the verified scope when the original goal is met without contrary evidence. Include review evidence and untested scope in the opening table. Use partially resolved or unresolved for workarounds, known recurrences or missing critical steps. If retesting is unsafe, keep supported historical findings with explicit limits. Reassess contradictory evidence without erasing prior results.
4. **Keep records discoverable.** Update the primary record, related links, both indexes and existing translations. Follow the template header and index row format for new entries. Publish only sanitized steps and evidence limits. Automated consistency checks cannot establish that a fix worked.

## Directory rules

- Top-level directories classify the failure layer. Every public case has a stable `TRB-xxx` ID and its own folder. `TRB` means Troubleshooting Record; it is only a unique index and does not indicate severity.
- Main record files use a type-first prefix: HTTP cases use `HTTP-<three-digit status>-TRB-<three-digit case ID>-topic.md`; other system/protocol signatures use `ERR-...` or `SYS-...`. Sort multiple codes numerically and omit unconfirmed codes.
- Keep the main record, investigation, evidence register, and companion tool with the case. Resolution status and tool status are independent.
- Keep license and implementation-difference notes beside the relevant tool.
- Evidence-free material stays in the Git-ignored `90-本地草稿/` area until it meets the record template's minimum evidence requirements.
- Paths may change, but case IDs are never reused. When cases merge, preserve old-ID mappings and migration notes.

This directory was first reorganized under these rules on 2026-09-08. Paths based on temporary problem names are no longer entry points. Their earlier contents remain traceable through Git history; public references should use the stable `TRB-xxx` IDs.

Use the [Chinese record template](故障记录模板.md) or the [English template](TROUBLESHOOTING_RECORD_TEMPLATE.md) for new cases.

## Maintenance lifecycle

1. **Capture:** record a one-sentence symptom, error signature, version, time, and minimum sanitized evidence.
2. **Classify:** create or reuse a case ID and separate confirmed facts, reasonable inference, and open questions.
3. **Validate:** reproduce with copies, synthetic data, or read-only checks first; preserve failed attempts and stop conditions.
4. **Publish:** show resolution status, tool state, last-verified date, and evidence boundary at the top.
5. **Maintain:** revalidate after product, data-format, configuration, or evidence changes. Mark obsolete cases as retired while preserving useful history.

## Tool status

- [`TRB-001` archive repair tool](<01-对话找不到或归档出错/TRB-001-归档时提示文件找不到/TRB-001-归档时提示文件找不到.md#四最简单的使用方式双击-exe>): a Windows local tool that repairs one path field and does not archive tasks. The checked-in executable is unsigned; read its boundary before use.
- [`TRB-005` old-conversation transfer tool material](<02-登录、账号和模型问题/TRB-005-转移旧对话后报错/旧对话转移工具研究-只能用假数据测试/README.en.md>): installation and rollback against real data are suspended. Only synthetic tests and source review are allowed.

## Publication and safety boundaries

- These records are not official fixes from OpenAI or third-party projects. Revalidate when versions, private data structures, or provider behavior change.
- Do not publish raw JSONL, databases, full prompts, real task IDs, accounts, credentials, internal route names, absolute paths, or generated scan reports.
- Public error samples use `<PROVIDER_NAME>`, `<MODEL_NAME>`, `<THREAD_ID>`, `<PORT>`, and `<USER_HOME>`.
- When citing third-party projects, state the source, license, implementation differences, and last-verified date. Do not imply an official partnership.

## Public references

- [CC Switch: Unified Codex session history](https://github.com/farion1231/cc-switch/blob/main/docs/guides/codex-unified-session-history-guide-en.md)
- [CC Switch releases](https://github.com/farion1231/cc-switch/releases)
- [OpenAI Codex documentation](https://developers.openai.com/codex)

Dates and versions in historical cases describe the environment at that time. Use the status and “last verified” fields at the top of each case to judge applicability.
