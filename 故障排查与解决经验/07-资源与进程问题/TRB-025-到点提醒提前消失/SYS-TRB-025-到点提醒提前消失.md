# SYS-TRB-025　到点提醒在手动关闭前消失

| 字段 | 当前记录 |
| --- | --- |
| 故障编号 | `TRB-025` |
| 解决状态 | 未解决。尚未在目标桌面验证提醒能保留到本人点 ×。 |
| 工具状态 | 已补充共用规则，未修改客户端、系统策略或定时任务。 |
| 最后核验 | 2026-12-23 |
| 证据边界 | 核对反馈、历史排查摘要、当前通知时长、脚本策略、可见接口与微软文档。未重跑桌面实验。 |
| 复查依据 | 短提示出现过。独立窗口只查到进程证据，另有注册失败和脚本未执行的记录。 |
| 未验范围 | 短提示的实际来源、消失原因和独立窗口在真实桌面的表现。 |

## 先分清哪一步失败

| 现象 | 能确定什么 |
| --- | --- |
| 提示据报约两秒消失。先前记录的系统时长为五秒，后来只读核对时已是五分钟 | [系统时长](https://learn.microsoft.com/en-us/uwp/api/windows.ui.viewmanagement.uisettings.messageduration)与当时看到的提示不能直接对应。设置何时改变、该提示是否受它控制均未知。 |
| 查到进程，或看到一次性调度结束 | 都不能证明本人看到窗口，也不能证明系统撤了窗。 |
| 注册计划任务时拒绝访问 | 该次注册失败，未取得具体错误码。 |
| Windows PowerShell 5.1 的事件 4100 报 `UnauthorizedAccess`，正文明确禁止运行该测试脚本 | 与 [Restricted 执行策略](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies?view=powershell-5.1)一致。这几次脚本没有运行，不能据此断言窗口曾打开后自动消失。事件编号也不能当成注册错误码。 |

## 有哪些选择

- 只想多看一会儿，可在 Windows 11 的“设置 → 辅助功能 → 视觉效果”里[延长系统通知时间](https://support.microsoft.com/en-us/accessibility/windows/make-windows-easier-to-hear)。这会影响其他系统通知，对应用自己的提示未必有效。
- 微软的 [Reminder 通知](https://learn.microsoft.com/en-us/windows/apps/develop/notifications/app-notifications/app-notifications-content#reminders)至少需要一个按钮，执行操作也可能收起。当前可见的 Codex 定时接口未提供常驻选项。
- 需要只点 × 才关时，优先评估能在同一用户交互桌面独立显示的本机窗口。先核实获准的启动方式和[不抢焦点的窗口行为](https://learn.microsoft.com/en-us/windows/win32/winmsg/extended-window-styles)。若不能从定时渠道启动，单独展示窗口也无法证明到点可用。不要为此放宽脚本策略或反复发送提醒。

## 怎么复查

获得测试许可后，先回读当时的系统通知时长，再用无敏感内容的单次样例走实际触发渠道，按[到点弹窗提醒](../../../总指挥工作流/第二代总指挥的工作模式/09-自动化授权与风险分级.md#scheduled-popup-reminder)逐项验收。保持原应用输入，记录出现时间、调度结束和超过该时长后的可见状态。切换应用、点正文，最后手动点 ×，核对同一次提醒没有重弹，事项状态没有被改写。失败时保留分步结果，按归属清理测试资源。
