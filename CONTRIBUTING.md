# 怎样参与 / Contributing

[简体中文](#反馈一个问题) · [English](#report-a-problem) · [首页 / Home](README.md)

## 反馈一个问题

先[查找已有讨论](https://github.com/RongNianXin/ChatGPT-Workflows/issues)。有同一问题时，补充不同的复现条件或结果。如果是新问题，可以用[故障模板](.github/ISSUE_TEMPLATE/bug_report.md)描述。只看到症状也可以反馈，原因不确定就写“不知道”。

**示例**　Windows 上，使用仓库源码启动会话评估。在虚构清单中把第二项移到第一位。预期重新打开后顺序不变，实际又回到原位。这个例子只示范怎样描述现象。

公开前去掉真实任务 ID、个人路径、会话内容、凭据和本机服务的完整地址。请勿上传原始数据库、完整日志或含个人信息的截图。无法脱敏时只描述影响。不要用真实清单反复尝试删除等破坏性操作。

## 提议改进或提交修改

- 说明谁在什么步骤遇到困难、希望看到什么结果。如果是文档，附上页面和小节即可。
- 每次聚焦一个问题。说明改动前后差异、如何复验、哪些环境还没有测。行为变化至少核对一个失败案例和一个应保持正确的案例。
- 修改中文 README 时同步英文页和源摘要。工具目录与下载页由脚本生成，先看[分发约定](实用小工具/DISTRIBUTION.md)。提交前检查差异，排除私人资料、生成包和无关改动。

## Report a problem

[Search existing issues](https://github.com/RongNianXin/ChatGPT-Workflows/issues) first. Add new conditions or findings to a matching report. For a new problem, try the [bug template](.github/ISSUE_TEMPLATE/bug_report.md). Describe what you saw even if the cause is unknown.

**Example**　On Windows, launch Session Desk from source. Move the second sample to the top of a fictional list. Expect the new order to persist after reopening. Instead, the original order returns. This illustrates a report, not a confirmed defect.

Omit real task IDs, personal paths, conversations, credentials and full local service URLs. Never attach raw databases, full logs or identifiable screenshots. If you cannot safely redact the evidence, describe the impact only. Do not repeat destructive operations on real data.

## Suggest or contribute a change

- Describe who gets stuck, at which step and what outcome would help. For documentation, link the page and section.
- Keep each change focused. Explain the before and after, how to verify it and any untested environments. For behavior changes, check both a failing case and one that should continue working.
- When editing a Chinese README, update its English counterpart and source hash. See the [distribution guide](实用小工具/DISTRIBUTION.en.md) before changing generated catalogs or download pages. Review your diff for private material, generated packages and unrelated changes.
