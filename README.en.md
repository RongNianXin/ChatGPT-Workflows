<div align="center">

# ChatGPT Workflows

**Split work across Codex chats and pick up where you left off**

[简体中文](README.md) | **English**

[![Repository quality](https://github.com/RongNianXin/ChatGPT-Workflows/actions/workflows/repository-quality.yml/badge.svg)](https://github.com/RongNianXin/ChatGPT-Workflows/actions/workflows/repository-quality.yml)
![License: MIT](https://img.shields.io/badge/license-MIT-2F855A.svg)

[Start here](#start-here) · [Quick start](#quick-start) · [Demos](SHOWCASE.md) · [Tools](实用小工具/README.en.md)

<p align="center">
  <img src="assets/repository-cover.png" alt="A project workspace under the stars, with several chats working towards one goal" width="680" />
</p>

</div>

You asked AI to add a search box to your store. It finds products on a laptop. What about on a phone? One Codex chat can build the feature, a second can check it against your original request, and the lead chat can tell you what passed and what still needs testing.

## Start here

| What do you want to do? | Where to start |
| --- | --- |
| Working in Codex? | [Read the English guide](总指挥工作流/第二代总指挥的工作模式/docs/ENGLISH_ENTRY.md) or [set up a project coordinator](#use-the-codex-commander-workflow). |
| Using ChatGPT on the web? | [Resize the sidebar or choose the default chat mode](#use-the-chatgpt-web-userscripts), or [browse prompts](其他%20Codex%20技巧性提示词/). |
| Looking for a standalone tool? | [Decide when to start a fresh chat](#choose-a-standalone-tool) or [locate a missing conversation](实用小工具/Codex任务定位/README.en.md). |

Independent community project with no affiliation with or endorsement by OpenAI. Detailed manuals are in Chinese. Local tools are tested primarily on Windows.

## Quick start

**Explore a project without changing its code.** Open a project you have permission to inspect in Codex and try this prompt. No extra installation or workflow setup is required.

```text
Read only this project's README and public directory structure.
Explain what the project does, where to start, and how to verify it works.
Cite a source for each claim and flag anything you cannot establish.
Do not read private files, run the project, change files or send anything externally.
```

Expect a short tour with file references. For dependencies and modules, see [Explore an existing project](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md#scenario-project-analysis). To see a real example first, open the [step-by-step diagnosis preview](SHOWCASE.md#场景-2c按链路逐层排查--scene-2c-step-by-step-pipeline-diagnosis).

### Use the Codex commander workflow

One Codex chat acts as the project coordinator, called the **commander**. It clarifies goals, assigns work, tracks progress and brings results together. It can handle everyday tasks directly and delegate complex work to specialist chats or internal assistants.

1. Select **Code → Download ZIP** in this repository. Extract the entire archive and copy the full path to `总指挥工作流/第二代总指挥的工作模式`.
2. Open **the project you want to work on** in Codex. For first-time setup, open [scenario 1A in the Chinese manual](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md#scenario-commander-start). Fill in the rules folder path and the target project's repository URL. Enter `无` if it has no remote.
3. Review the permissions and send the completed prompt to the chat you want to coordinate the project. Check that the response identifies the project and confirms the single coordinator registration was read back. Then describe a goal in your own words or copy a scenario prompt.

> [!IMPORTANT]
> Setup creates local project records and may add Git exclusions. You can omit the line authorizing replies to incoming messages in the same app. Existing permissions stay unchanged. If a coordinator already exists, [check whether a handoff is needed](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md#scenario-handoff-triage) before appointing another one.

### How the workflow fits together

The [operator manual](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md) is a Markdown guide organized by task. Choose a scenario for its instructions, prompt and expected result.

- **Plan a feature.** [Scenario 3C](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md#scenario-feature-planning) helps define module boundaries, dependencies and acceptance criteria.
- **Get an independent review.** [Scenario 5A](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md#scenario-review-pair-create) assigns implementation and review to different AI instances. On complex tasks they draft plans independently before comparing them. When the platform supports it and you authorize communication, they can exchange work, feedback and verification results directly. The workflow reuses suitable collaborators and defaults to internal assistants for new roles.
- **Diagnose a recurring problem.** [Scenario 2C](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md#scenario-pipeline-diagnosis) compares inputs, processing and outputs to locate the first discrepancy supported by evidence.

The [tool directory](引用的外部工具/README.en.md) helps select specialist roles, development skills and utilities. An optional [local collaboration profile](#optional-local-operator-collaboration-profile) adapts the level of explanation and operational guidance. It is off by default. Projects sharing the same rules directory reuse the existing choice.

### Choose a standalone tool

**After days in one Codex chat, how do you start a fresh one without losing track of the work?**

[Codex Session Desk](实用小工具/Codex会话交接评估/README.en.md) is a Windows tool that scores your saved chats to help you decide which to summarize first. A handoff tells the next chat what you finished, what remains unverified and where to begin.

[See a real 4/10 report. Is it time to switch chats?](SHOWCASE.md#session-desk-example)

**Want the service to stop when you close the last tab?** Use the repository source and double-click `实用小工具/Codex会话交接评估/Start-SessionDesk.cmd`. Older published builds need a manual exit. For other tools check [release status and requirements](实用小工具/README.en.md).

### Use the ChatGPT web userscripts

Follow the [ChatGPT-Web instructions](ChatGPT-Web/README.en.md) to install Tampermonkey and enable userscripts in your browser. Review permissions, install a script and reload the page. For example, after installing the sidebar script, resize the sidebar and reload to check that it keeps the new width.

### A lightweight English entry

The [English guide](总指挥工作流/第二代总指挥的工作模式/docs/ENGLISH_ENTRY.md) covers the main concepts. The Chinese manuals are the canonical source for detailed rules.

[Conversation prompts and offline demo](components/dialog-trigger/README.en.md) · [Markdown reader](实用小工具/Markdown阅读器/README.en.md) · [Troubleshooting](故障排查与解决经验/README.en.md)

<details>
<summary>How checks, permissions and handoffs work</summary>

## Capabilities and entry points

The repository provides both rules and tools that check fixed facts, from task intake through verification and checkpointing. The table distinguishes what scripts do from what rules require.

| Problem | Existing capability and entry point |
| --- | --- |
| Rechecking the same files | The [rule inspector](.github/scripts/Inspect-RuleRefresh.mjs) checks versions and file hashes and compares captured reports. The [workspace inspector](.github/scripts/Inspect-WorkspaceTracking.mjs) classifies paths in read-only mode by default. Partial inventories are explicitly marked incomplete. |
| Repeatedly resending rules and explanations | [Rule loading and refresh](总指挥工作流/第二代总指挥的工作模式/10-自动状态索引规范.md#5-自动检索与回退) uses on-demand reading. Reuse requires valid evidence from the current instance; changes trigger relevant rereading, and a new instance loads its own rules. An unchanged report is not proof that AI read the text. |
| AI stops halfway and waits for “continue” | The [execution and authorization rules](总指挥工作流/第二代总指挥的工作模式/09-自动化授权与风险分级.md) require progress within valid authorization through necessary verification and delivery. Missing permission or input pauses only the affected work. This is a behavioral rule, not host-enforced interception. |
| Lost progress or repeated actions after switching chats | The [handoff and continuation procedure](总指挥工作流/第二代总指挥的工作模式/04-状态、目标变更与交接规范.md) checks identity, required materials, uncommitted work, and completion readback. A handoff does not transfer expired authorization. |
| Repeated fixes without locating the first failure | [Scene 2C pipeline diagnosis](SHOWCASE.md#场景-2c按链路逐层排查--scene-2c-step-by-step-pipeline-diagnosis) compares inputs, processing, outputs, and evidence at each step. Long pipelines can be viewed in a local step-through HTML document. |
| Too many tools and specialist roles | The [External Tool Directory](引用的外部工具/外部工具目录.md) starts with the smallest tool set needed for the goal, followed by selected guidance. Registration does not mean installation or permission to invoke a tool. |

These entries can be downloaded with the repository for review and use, subject to each module's prerequisites. Documented rules, passing checks, and adoption in a real project are different states. This overview does not certify deployment, professional acceptance, or equivalent behavior across models. See the [changelog](CHANGELOG.md) for recent changes.

</details>

<details>
<summary>Full directory and additional utilities</summary>

## What is included

- [ChatGPT-Web](ChatGPT-Web/README.en.md): reviewable userscripts, installation steps, and browser-permission notes for ChatGPT on the web.
- [Second-generation commander workflow](总指挥工作流/第二代总指挥的工作模式/): task intake, authorization, delegation, validation, state recovery, and handoff for Codex work.
- [Prompt collection](其他%20Codex%20技巧性提示词/): reusable prompts for first-principles reviews, complex tasks, image work, automated testing, and text flowcharts.
- [External Tool Directory](引用的外部工具/README.en.md): a shared directory for people and AI. Find candidates by goal, read only the selected guidance, and acquire resources when needed.
- [Troubleshooting and recovery](故障排查与解决经验/README.en.md): sanitized records and recovery tools for reproduced Codex Desktop and CC Switch issues.
- [Local utilities](实用小工具/README.en.md): read-only or reversible helpers, including the Codex session handoff assessment.
- [Zhihu Q&A Export Helper](实用小工具/知乎问答导出助手/README.en.md): a free local browser extension that exports one answer or a question's normally returned answers, comments, and replies. Results stay on your device; full coverage is not guaranteed.
- [Showcase](SHOWCASE.md): privacy-reviewed screenshots of real runs so visitors can see what the workflows and tools produce.

</details>

<details>
<summary>Tool setup, optional profile and documentation policy</summary>

## ChatGPT and Codex naming boundary

The repository uses **ChatGPT Workflows** as its public umbrella title so visitors can enter through familiar ChatGPT use cases. **Codex** remains the accurate name for coding and local-project work, the CLI, session formats, and modules that only apply to Codex.

For that reason, product-specific directory names, script names, commands, and technical documentation are not renamed merely for branding consistency. The ChatGPT title also does not imply that every module runs in an ordinary web chat; each module README defines its audience, prerequisites, and limitations.

<a id="external-tool-integration"></a>

## External Tool Directory

`引用的外部工具/` is the workflow's lightweight tool directory. The [sole registry](引用的外部工具/外部工具目录.md) lists task categories, use cases, starting steps, status, and detail links. AI reads this summary before selected guidance, without default full clones or installations. The physical directory keeps its existing name so old links remain valid.

It separates three states that are easy to confuse:

1. **Registration:** official source, purpose, scope, permissions, validation, and rollback are documented. This does not prove installation.
2. **Installation:** actual files are placed in a shared or project scope and their version is checked. The target path and write permission are separate decisions.
3. **Project activation:** the commander selects the smallest tool set for the current goal and binds it to the task. It does not load every tool or change the Goal, single-writer, or remote-write rules.

Operators do not need identifiers or installation commands. Ask AI to check the directory, judge which tools fit the goal, and prepare a plan for discussion. Detailed prompts, commands, and environment requirements stay in each tool's subdirectory. AI verifies status and current authorization before execution; registration alone does not permit installation, product changes, cross-task messages, or remote writes.

## Bilingual README contract

Every public directory that contains a tracked `README.md` also contains a `README.en.md` (except the single-file cross-repository pointer directory), with language links in both files. The Chinese page is the content source. The English page records a SHA-256 marker for the Chinese source, and the repository check scans every directory for missing pairs, broken language links, or an English page that has not been reviewed after its Chinese source changed.

This gate detects missing or stale pages; it cannot prove that a translation is semantically correct. Before committing, the maintainer must still compare the purpose, prerequisites, steps, commands, permissions, security boundaries, and limitations. Ambiguous product terms or behavior remain explicitly unverified.

## Optional local operator collaboration profile

The profile helps Codex remember verified technical preferences, current familiarity, effective collaboration patterns, and recurring operational mistakes. Its purpose is to reduce repeated explanations and add timely safeguards—not to build an identity file or infer permissions.

It is off by default. Projects sharing a rules directory inherit the existing enabled, paused or disabled setting. Only when no choice exists does the first coordinator introduce it once after answering the main request. It requires explicit opt-in. Declining or ignoring the question keeps it off. When enabled, it performs a local review only at a stable major milestone, before a commander handoff, when the same collaboration issue recurs, or on request. It creates no scheduled job or background monitor.

Natural-language controls:

- Enable: `开启本地操作者协作画像`
- Pause or resume: `暂停本地操作者协作画像` / `继续本地操作者协作画像`
- Disable: `关闭本地操作者协作画像`
- Disable and delete local data: `关闭并删除本地操作者协作画像`
- Check safety status only: `查看本地操作者协作画像状态`

The privacy claims are auditable: the real profile stays in an exact `.gitignore`-excluded local path and must also be verified as untracked; it excludes identity, contact details, real projects, local paths, chat transcripts, sensitive attributes, and personality judgements; handoffs carry only state and a generic pointer, never the profile body or content hash; the active set is capped at 20 entries with expiry and supersession rules. Any derived public copy requires Codex to show the final sanitized payload first, followed by a second precise approval in a separate user message. `.gitignore` is not encryption or operating-system access control, so highly sensitive material still does not belong in the profile. See the [operator profile specification (Chinese)](总指挥工作流/第二代总指挥的工作模式/11-操作者协作画像规范.md). Deleting that public specification is not an off switch and does not delete local data.

</details>

<details>
<summary>Platforms and limitations</summary>

## Current scope and limitations

- Userscripts and usage notes for ChatGPT on the web are included.
- Codex coverage includes desktop and local-project workflows, handoffs, validation, troubleshooting, and recovery.
- External-tool coverage includes documented discovery and bounded activation for third-party roles, CLIs, and services; installation and live compatibility remain per-tool checks.
- Tools and reproduced tests are currently Windows-first, and the detailed rule manuals are primarily in Chinese.
- It is a personal project, not an official standard or a guarantee of professional, legal, security, or business acceptance.
- Product behavior and third-party tooling can change; re-check time-sensitive instructions before relying on them.

</details>

## Latest update · 2026-12-26

The full authority recovery test batch now has more time on slower runners. Individual checks are unchanged. The home page offers three starting points. A [handoff example](SHOWCASE.md#session-desk-example) uses a real screenshot to explain a score of 4/10. The workflow asks AI to check deliverables from the user's perspective. Download pages distinguish released packages from source. See the [contribution guide](CONTRIBUTING.md#report-a-problem) to report a problem. See the [changelog](CHANGELOG.md) and [troubleshooting guide](故障排查与解决经验/README.en.md).

## License

Released under the [MIT License](LICENSE).

## Community

This project acknowledges the [LINUX DO](https://linux.do/) community and supports sincere, friendly knowledge sharing and exchange.

[Contributing](CONTRIBUTING.md#report-a-problem) · [Bug report template](.github/ISSUE_TEMPLATE/bug_report.md)

For a reproducible issue, [search existing reports](https://github.com/RongNianXin/ChatGPT-Workflows/issues) first. Include your version, installation method, expected behavior and a minimal, sanitized example. Never post credentials, private conversations or local databases.

<!-- README-SOURCE-SHA256: 1b886aa449c542ade2f4de378c388cdafcefe15808aba8d52d4c150cf65e940f -->
