<div align="center">

# ChatGPT Workflows

**ChatGPT web enhancements, Codex project workflows, and local utilities.**

Let scripts handle fixed checks so AI does less repetitive work, while preserving understanding, necessary verification, and human confirmation.

[简体中文](README.md) | **English**

[![Repository quality](https://github.com/RongNianXin/ChatGPT-Workflows/actions/workflows/repository-quality.yml/badge.svg)](https://github.com/RongNianXin/ChatGPT-Workflows/actions/workflows/repository-quality.yml)
[![Last commit](https://img.shields.io/github/last-commit/RongNianXin/ChatGPT-Workflows?label=last%20commit)](https://github.com/RongNianXin/ChatGPT-Workflows/commits/main)
![License: MIT](https://img.shields.io/badge/license-MIT-2F855A.svg)
![Platform: Windows](https://img.shields.io/badge/platform-Windows-0078D4.svg?logo=windows11&logoColor=white)

<p align="center">
  <strong><a href="SHOWCASE.md">View real-world previews / 查看真实运行效果</a></strong>
</p>

<p align="center">
  <a href="#start-here">Start here</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#what-is-included">Contents</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

<br />

<img src="assets/repository-cover.png" alt="ChatGPT Workflows repository cover" width="680" />

</div>

> [!NOTE]
> This is an independent community experiment. It is not affiliated with or endorsed by OpenAI.

> [!TIP]
> **Maintenance status: active.** New workflows, troubleshooting notes, and local tools are added after verification. See the [changelog](CHANGELOG.md) and commit history for the actual record.

## Latest update · 2026-12-22

The source version of [Windows Session Desk](实用小工具/Codex会话交接评估/README.en.md) runs in the background and exits after the last tab closes. Handoffs check inherited restrictions and receiver files. The [operator manual](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md) has shorter introductions. Local image edits now require a pixel comparison outside the selection. Local checks now follow the [scope of the changes](AGENTS.md#本仓库同步前的测试分级). See [change details](CHANGELOG.md), [troubleshooting](故障排查与解决经验/README.en.md) and [conversation prompts](SHOWCASE.md#dialog-trigger).

## Start here

| If you want to... | Open... |
| --- | --- |
| Improve the ChatGPT web experience | [ChatGPT-Web](ChatGPT-Web/README.en.md) |
| Use the commander workflow | [English entry](总指挥工作流/第二代总指挥的工作模式/docs/ENGLISH_ENTRY.md) · [operator manual (Chinese)](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md) |
| Understand the rule architecture | [Workflow overview (Chinese)](总指挥工作流/第二代总指挥的工作模式/00-第二代工作流总览.md) |
| Show due, revision or milestone prompts on a user turn | [Optional conversation prompts and offline demo](components/dialog-trigger/README.en.md) |
| Troubleshoot Codex or CC Switch | [Troubleshooting notes](故障排查与解决经验/) |
| Reuse a focused prompt | [Prompt collection](其他%20Codex%20技巧性提示词/) |
| Find tools by task | [External Tool Directory](引用的外部工具/README.en.md) |
| Download and use one local helper | [Utility catalog](实用小工具/README.en.md): independent packages, runtime requirements and publication status |
| Locate a project conversation missing from the recent list | [Codex task-name lookup](实用小工具/Codex任务定位/README.en.md): read-only candidates followed by host verification |
| Save tasks and query Codex session snapshots (Windows desktop preview 0.2.0-dev.10) | [Session handoff assessment](实用小工具/Codex会话交接评估/README.en.md) |
| See real-world results | [Showcase](SHOWCASE.md) |

The detailed manuals are currently written in Chinese. This page is an evaluation and navigation guide for English-speaking visitors.

## Quick start

### Use the ChatGPT web userscripts

1. Open [ChatGPT-Web](ChatGPT-Web/README.en.md) and follow its instructions to install Tampermonkey.
2. Enable the browser permission that allows userscripts to run.
3. Install the script you need, refresh ChatGPT on the web, and verify the result.

### Use the Codex commander workflow

1. Download the ZIP from GitHub with `Code → Download ZIP`, or clone this repository.
2. Open the [English entry](总指挥工作流/第二代总指挥的工作模式/docs/ENGLISH_ENTRY.md) for the shortest orientation, then use the [operator manual](总指挥工作流/第二代总指挥的工作模式/01-操作者操作手册.md) when you need the full Chinese procedure. The bundled Markdown reader exposes a left sidebar tree; expand Scene 1–6 and click a child scene to jump directly to its prompt. “Register the rule directory” simply tells the current project's AI where to read these rules; it does not mean that you are developing this repository.
3. In the project you actually want Codex to work on, start a new task. Replace the placeholder in the copy block below with the full path to the `总指挥工作流/第二代总指挥的工作模式` folder inside your extracted copy, then send:

   ```text
   Use <SECOND_GENERATION_COMMANDER_RULES_DIRECTORY> as this project's commander workflow rules. Read 01-操作者操作手册.md first, then load the other rules required for my goal and begin.
   ```

> [!IMPORTANT]
> Register the rules in the target project, not in this repository, unless you are maintaining the workflow itself. The Chinese manuals remain the canonical rules; the English entry is a navigation aid.

### A lightweight English entry

The detailed rules remain canonical in Chinese. Use the [English entry](总指挥工作流/第二代总指挥的工作模式/docs/ENGLISH_ENTRY.md) for stable orientation, terminology, and the minimum route into the workflow. It is intentionally not a full parallel translation; when a rule matters, re-check the current Chinese source.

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

## What is included

- [ChatGPT-Web](ChatGPT-Web/README.en.md): reviewable userscripts, installation steps, and browser-permission notes for ChatGPT on the web.
- [Second-generation commander workflow](总指挥工作流/第二代总指挥的工作模式/): task intake, authorization, delegation, validation, state recovery, and handoff for Codex work.
- [Prompt collection](其他%20Codex%20技巧性提示词/): reusable prompts for first-principles reviews, complex tasks, image work, automated testing, and text flowcharts.
- [External Tool Directory](引用的外部工具/README.en.md): a shared directory for people and AI. Find candidates by goal, read only the selected guidance, and acquire resources when needed.
- [Troubleshooting and recovery](故障排查与解决经验/): sanitized records and recovery tools for reproduced Codex Desktop and CC Switch issues.
- [Local utilities](实用小工具/): read-only or reversible helpers, including the Codex session handoff assessment.
- [Zhihu Q&A Export Helper](实用小工具/知乎问答导出助手/README.en.md): a free local browser extension that exports one answer or a question's normally returned answers, comments, and replies. Results stay on your device; full coverage is not guaranteed.
- [Showcase](SHOWCASE.md): privacy-reviewed screenshots of real runs so visitors can see what the workflows and tools produce.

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

It is off by default. When a commander is first established for a project, Codex introduces it once after answering the main request. Only an explicit opt-in enables it; declining or ignoring the question keeps it off and suppresses repeated prompts in that project. When enabled, it performs a local review only at a stable major milestone, before a commander handoff, when the same collaboration issue recurs, or on request. It creates no scheduled job or background monitor.

Natural-language controls:

- Enable: `开启本地操作者协作画像`
- Pause or resume: `暂停本地操作者协作画像` / `继续本地操作者协作画像`
- Disable: `关闭本地操作者协作画像`
- Disable and delete local data: `关闭并删除本地操作者协作画像`
- Check safety status only: `查看本地操作者协作画像状态`

The privacy claims are auditable: the real profile stays in an exact `.gitignore`-excluded local path and must also be verified as untracked; it excludes identity, contact details, real projects, local paths, chat transcripts, sensitive attributes, and personality judgements; handoffs carry only state and a generic pointer, never the profile body or content hash; the active set is capped at 20 entries with expiry and supersession rules. Any derived public copy requires Codex to show the final sanitized payload first, followed by a second precise approval in a separate user message. `.gitignore` is not encryption or operating-system access control, so highly sensitive material still does not belong in the profile. See the [operator profile specification (Chinese)](总指挥工作流/第二代总指挥的工作模式/11-操作者协作画像规范.md). Deleting that public specification is not an off switch and does not delete local data.

## Current scope and limitations

- Userscripts and usage notes for ChatGPT on the web are included.
- Codex coverage includes desktop and local-project workflows, handoffs, validation, troubleshooting, and recovery.
- External-tool coverage includes documented discovery and bounded activation for third-party roles, CLIs, and services; installation and live compatibility remain per-tool checks.
- Tools and reproduced tests are currently Windows-first, and the detailed rule manuals are primarily in Chinese.
- It is a personal project, not an official standard or a guarantee of professional, legal, security, or business acceptance.
- Product behavior and third-party tooling can change; re-check time-sensitive instructions before relying on them.

## License

Released under the [MIT License](LICENSE).

## Community

This project acknowledges the [LINUX DO](https://linux.do/) community and supports sincere, friendly knowledge sharing and exchange.

<!-- README-SOURCE-SHA256: e12402151b1c9f57751569d54f05a66ba81f8b1e9f04654c5cc0e899d1d4d1c8 -->
