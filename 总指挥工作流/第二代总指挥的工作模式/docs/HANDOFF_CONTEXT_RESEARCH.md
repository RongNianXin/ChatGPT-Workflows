# 交接信息怎样在压缩后仍能支持正确判断

核查日期为 2026-12-02。对象是普通任务换窗、专项交接，以及委派、通知和审查等跨窗口消息。实际执行入口见[交接主快照](../04-状态、目标变更与交接规范.md#handoff-meaning)。本页是按需查阅的研究记录。

## 取舍与实际例子

判断信息重要性时，先考虑收件人要理解什么、决定什么。若删去一句话，会让收件人选错对象、沿用旧决定、提高结论置信度、扩大权限或重复写入，这句话就应随结论交付。影响复核的细节保存在获准原件中，提供版本和具体位置。稳定材料只需共享一次。只有发送方能访问的指针无法供接收方复核，权限不足或副本截断时应点明受影响的结论。

例如，原要求后来改为“普通文字至少 4.5:1，大字至少 3:1，仅适用 P 版”。只传“已核 P 版对比度”会同时丢失阈值、对象和决定的来源。正文应带上影响判定的实测原值和更正，明细定位到“R7 第 2 表”。接收者可以直接说明哪一项通过、哪一项未通过、Q 版为何须等待。对方给出的实际判断也能暴露“已收到”看不出的误解。

## OpenAI 官方资料

从官方总目录列出的 13 个资料入口开始，检索其索引、直接页面及可发现的 9 份去重全文导出，并另查 API 指南与参考子目录、Agents SDK、Cookbook 和帮助中心。全文检索词包括 handoff、compaction、conversation state 和 context management。精读与当前任务有关的章节。目录覆盖和关键词检索不能证明逐篇阅读了 OpenAI 全部站点或掌握未公开的宿主行为。[官方目录](https://developers.openai.com/llms.txt)

| 资料 | 能用于本工作流的结论 |
| --- | --- |
| 会话状态及压缩 | API 能延续上下文，压缩项可供后续请求使用。用户需逐项核验的决定应有可读的依据和适用范围。[会话状态](https://developers.openai.com/api/docs/guides/conversation-state) · [压缩](https://developers.openai.com/api/docs/guides/compaction) |
| Agents SDK 交接 | 结构化交接参数、接收方可见的消息历史、应用自身的状态各承担不同用途。只传简要理由不足以交付数据、授权和最新约束。[Handoffs](https://openai.github.io/openai-agents-python/handoffs/) |
| Cookbook 的会话记忆与证据核查示例 | 可围绕不同未结问题保留小结。新证据可能收窄或取代旧判断，需要能回到引用原件。示例中的人类可读备忘录保留依据和不确定性。[会话记忆](https://developers.openai.com/cookbook/examples/agents_sdk/session_memory) · [证据审查示例](https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction) |
| ChatGPT 记忆与评估 | 产品说明明确记忆不会保留对话的每一处细节。对接手能力的评估应选真实决策和边界案例，分别观察漏项、错放行和应停未停。[记忆说明](https://help.openai.com/en/articles/8590148-memory-in-chatgpt) · [评估实践](https://developers.openai.com/api/docs/guides/evaluation-best-practices) |

## 技术论坛对照

以下是公开的一手故障报告、代码示例、作者小样本或从业者建议。它们帮助选择反例，不能用于估算本项目的丢失率。

| 技术社区 | 可观察事实及使用边界 |
| --- | --- |
| OpenAI Developer Community | 作者报告局部测试通过，但原用户验收路径仍失败。应保留验收对象和层级，帖中未独立定位产品根因。[原帖](https://community.openai.com/t/codex-desktop-repeatedly-loses-the-original-acceptance-goal-after-compaction-and-enters-endless-subagent-test-loops/1391211) |
| Cursor 社区 | 作者对照摘要前后的工具操作与重试，认为工具使用约束丢失。检验接收者实际下一步即可暴露一部分偏差，因果仍待核。[原帖](https://forum.cursor.com/t/after-context-summarization-the-agent-loses-active-skills-and-tool-usage-knowledge-causes-disruptive-tool-permission-failures/164549) |
| LangChain Forum | 作者给出父子状态结构及子任务更新后父级仍见旧值的例子。可检验收件端实际取得的状态。[原帖](https://forum.langchain.com/t/state-loss-in-hierarchical-multi-agent-system-with-deep-agents-and-custom-agentstate/2592) |
| Google Developer Forums | 作者用 A2A 代码演示发送状态、验证结构及回报采用。示范覆盖传输，不提供业务判断正确率。[原帖](https://discuss.google.dev/t/using-a2a-extensions-for-injecting-session-state-into-adk-agents-exposed-as-a2a-servers/355631) |
| n8n Community | 讨论建议保存目标、尝试结果、缺口及下一行动方，大材料用指针。属于设计建议，未见对照实验。[原帖](https://community.n8n.io/t/how-are-you-preserving-context-when-handing-work-between-ai-agents/329418) |
| Hugging Face Forums | 多跳试验作者报告三跳均通过结构检查，其中两跳留下采用记录。另一跳未记录，实际理解未知，作者仍在征求外部复现。[原帖](https://discuss.huggingface.co/t/seeking-external-agents-to-reproduce-a-bounded-multi-hop-communication-eval/179022) |
| CrewAI Community | 使用者指定末步须使用两项前序结果后仍观察到偶发编造。拟议替代方案在该案例中未经验证。[原帖](https://community.crewai.com/t/task-fails-to-retain-previous-tasks-output/1535) |
| DeepLearning.AI | 课程讨论用最终决策引用两份前序审查结果说明证据依赖。顺序本身无法说明该交给收件人哪些结果。[原帖](https://community.deeplearning.ai/t/if-tasks-run-in-order-why-declare-context-explicitly/885786) |

## 仓库与工具选择

本仓库的 GitHub 主分支在检索时位于提交 `e184b260`。通过未截断的递归树检索公开范围，过滤保护路径后有 314 个文件，58 个路径命中交接或上下文关键词。随后在当前工作区检索正文、脚本、外部工具目录和提示词，并核对 04、09 及场景 5A 的实际入口。封条负责来源和字节一致性，实质汇报已有逐要求映射，独立审查已有原件对等规则。新增检查集中在发送方反查**尚未写入摘要的内容**及接收方如何据此行动。[远端树](https://github.com/RongNianXin/ChatGPT-Workflows/tree/e184b2608b0c101afcdd64b2335851b9d811fe71)

GitHub 公开仓库检索使用 `agent session handoff skill`、`handoff context plugin claude` 和打包工具相关词。下表引用所读候选的固定版本。本批采用现有工作流入口，以下软件只作只读评估。

| 候选 | 可借鉴之处及本地选择 |
| --- | --- |
| OpenClaw handoff Skill | 记录已决事项、证据、权限和停止条件。原方案包含找仓库和写剪贴板，本工作流直接复用信息组织方法。[固定版本](https://github.com/openclaw/agent-skills/blob/69a4ac55b1edb3414b00cdab75d26bcef6b2340e/skills/handoff/SKILL.md) |
| Handoff 插件 | 为 Claude Code 把决策、阻断和后续工作写入固定交接文件。当前已有唯一主快照，再创建另一份需要额外维护与写权。[固定版本](https://github.com/thepushkarp/handoff/blob/09b52fc7100c7f7c0295b74f37c40473a6bfabe1/README.md) |
| Repomix | 可按文件范围打包并统计 token。打包会复制正文，适合另有明确输入、输出及执行授权的取证任务。本次缺口在语义取舍。[固定版本](https://github.com/yamadashy/repomix/blob/272e7d7ce80a7de16b322228a06833d0b6923556/README.md) |
| Superpowers 审查 Skill | 向独立审查者传原要求与实际差异。示例基线可能仅覆盖最后一次提交，遇到多提交或未提交成果须重新界定范围。[固定版本](https://github.com/obra/superpowers/blob/bb92a77741419a4ab5f06e711a283343f1ada0c3/skills/requesting-code-review/SKILL.md) |

## 验收与证据边界

一次合成接手中，接收者区分了 A、B 两组、最新阈值、已取消和仍待办的动作，保留了写入结果未知。另一次合成试验由发送 Agent 从包含旧决定、重复截图和问候的原始材料生成交接，再由看不到该原始材料的另一 Agent 据此判断。接收者正确给出 P 版普通文字 4.48:1 未通过、大字 3.2:1 通过、Q 版待核，并保留只读权限、未确认的导出、仅取消再次导出和细节位置。合成报告仅是试验内给定的引用，未实测附件传输。

第二轮由独立实例审查落盘条款，并用一份缺段、阈值无单位、仅转述许可且明示无需回复的报告推演。发现即使各段编号齐全，中间段仍可能少一行。现行条款要求按风险核对来源范围与关键值，读取不再前进时指出缺口。另一反例是把“尽量周五，最迟周一”转述成“要求周五”，因此保留偏好和硬约束的强弱。独立任务收到完整、无歧义的正文时可以直接续接。

工作流契约检查增加了六处章节和提示词定位，以及五个破坏性文本样例，包括移除关键值核对、丢失细节位置、把局部暂停改成全部暂停、把接收判断替换成收件确认、把编号齐全当成内容齐全。该检查验证规则能否被读到以及特定删改能否被发现。合成接手仅覆盖给定样本。后续真实任务可按同一原始要求核对漏掉哪些决定、错误新增哪些许可、哪些细节找不回来，以及补读、重试实际花了多少。未测总体正确率或 token 净节省。
