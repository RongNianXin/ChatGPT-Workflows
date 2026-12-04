# Magpie Windows 换机配置与排障手册

这份手册用于不用 AI 帮忙也能配置新电脑。Magpie 指 [yetone/magpie](https://github.com/yetone/magpie)，安装文件名为 `magpie-windows-amd64.exe`，负责把客户端请求转给模型供应商。

操作依据为 Magpie `0.1.2319`。它是已核版本，不是长期推荐版；新版本菜单和行为可能不同。本文已核资料和操作顺序，尚未在全新电脑上演练。

## 1. 离开旧电脑前，先准备这些

- 保存本手册，右键 `.md` 文件 →“打开方式 → 记事本”即可阅读，不必先安装 Markdown 软件。确认断网后仍能打开；必要步骤已写在本文，链接只用于下载和深入排障。
- 在自己的本地副本末尾记录：软件版本、启用的供应商及协议/基础地址/模型ID、停用项、模型组成员与顺序、当前组、推理强度、服务档位、代理端口。不要填写账号或 Key。
- 确认能重新登录各服务、能从原安全保存处取回 API Key。无法取回时按供应商流程重新生成。
- 另核项目文件、未提交成果、任务断点、待办、规则，以及技能/插件的实际文件和安装来源。Git 克隆、技能名字列表都不等于完整备份。
- 旧电脑先保持可用。手册不是软件包；没有保存安装包时，安装仍需联网。

账号、身份、住址等敏感讨论及凭据禁止上传。公开仓库还禁止其他私有内容。其他私密资料只有在允许的私有目标和精确授权内才可上传；既有“仅本地”限制仍有效。配置目录、聊天库、日志和备份包不整包入库。

## 2. 先准备网络，再装软件

1. Windows“设置 → 系统 → 系统信息”查看系统类型。Intel/AMD x64 选 `magpie-windows-amd64.exe`；ARM64 选对应版本；`magpie-cli-` 是另一种安装包。
2. 如需网络客户端，从其正式来源安装。核它显示的本地代理端口，再核 Windows“设置 → 网络和 Internet → 代理”；不要盲抄旧机端口。
3. 浏览器打开 [Magpie 官网](https://usemagpie.ai)及[官方发布页](https://github.com/yetone/magpie-releases/releases)，下载并安装图形界面版。打开“关于”核真正运行的版本。

成功：官方网页可访问、软件能启动、架构和版本正确。网页可访问仍不证明 API 可用。失败时先记下错误与阶段；不要同时改 DNS、IPv6、TUN 或关闭安全防护。

复现旧版本可用[0.1.2319发布页](https://github.com/yetone/magpie-releases/releases/tag/v0.1.2319)。该版 x64 图形文件官方 SHA256 为 `74675e8d8464d28cfc414861dba6ced0b8e2ab90946b56974e9c35a23eb20f65`。要检查文件，在 PowerShell 输入下面命令并选择下载文件：

```powershell
Add-Type -AssemblyName System.Windows.Forms
$dialog = New-Object System.Windows.Forms.OpenFileDialog
if ($dialog.ShowDialog() -eq 'OK') {
    Get-FileHash -LiteralPath $dialog.FileName -Algorithm SHA256
}
```

同版同文件应完全一致；不一致先停用并核来源。其他版本/架构不能用这个摘要检查。

## 3. 恢复 Codex 登录

1. 从 [Codex 官方入口](https://developers.openai.com/codex/app/)进入 Windows 安装说明。若当前入口整合进 ChatGPT，进入其中的 Codex 功能；只登录普通 ChatGPT 聊天不算完成。
2. 在 Codex 选择“Sign in with ChatGPT”，通过浏览器完成本人登录。CLI、IDE 扩展与桌面端分别核验，不能用一个已登录代替全部。
3. 回到 Magpie 的“Providers / 供应商”，检查是否出现 Codex 来源及模型。未出现时先核实际登录与允许读取的来源，不继续建立依赖它的模型组。

成功：客户端可用，Magpie 能识别所需来源。不要搬旧 `auth.json`、`logins.json`、Cookie 或令牌。第三方订阅路由是 Magpie 的能力，不代表 OpenAI 承诺支持；当前登录方式见[官方认证说明](https://developers.openai.com/codex/auth)。

## 4. 恢复其他供应商 API

Magpie“Providers / 供应商 → Add provider / 添加供应商”，按自己的本地记录填写：

| 字段 | 填什么 |
| --- | --- |
| 协议 | 供应商实际支持的 Responses、Chat Completions 或其他协议 |
| 基础地址 | 供应商文档给出的模型 API 地址，不是网页首页或余额管理接口 |
| 模型 ID | 接口接受的准确名称，不凭显示名称猜 |
| API Key | 仅填软件的密钥框，从原安全保存处取回 |

只恢复启用且需要的项；停用项保持停用。先核模型列表，再做一次简单请求，确认路由记录中的供应商正确；请求可能消耗额度。

失败：`401` 核凭据和权限；`404` 核地址、协议与模型；`429` 核该供应商限额。不要连续重试，不把 ChatGPT 登录成功当作第三方 Key 已恢复。

## 5. 恢复模型组、强度和服务档位

1. Magpie“Routing / 路由 → Routing groups / 路由组 → New group / 新建组”，按本地记录填组和成员顺序。没有记录的路由策略不猜；引用停用供应商的组暂不使用。
2. “Agents / 代理程序”中找到 Codex，选择目标模型或组并保存；点击该行的 `effort` 设置推理强度。它决定模型思考力度，不是服务档位。
3. 先让新机测试任务结束，再按提示重开客户端。重新查看选择没有回退，并用下一节验收。

界面无对应入口时，可在 PowerShell 使用同版本备用命令。先运行只读的 `groups` 查看组，已有同 ID 组先对照，不重复创建：

```powershell
$magpie = Join-Path $env:LOCALAPPDATA 'Programs\magpie\magpie.exe'
if (!(Test-Path -LiteralPath $magpie)) { throw '先核实际安装位置。' }
& $magpie groups
```

确需创建时，将下面两个占位值换成自己的非秘密记录。组 ID 不带 `group/`；多个成员用英文逗号分隔：

```powershell
& $magpie group add '你的组ID' 'id=你的组ID' 'models=供应商ID/模型ID'
if ($LASTEXITCODE -ne 0) { throw '创建失败，核原错误，不覆盖已有组。' }
& $magpie group '你的组ID'
```

应读回相同成员和顺序；此命令不代替 Agents 中的模型选择，也不自动设置未记录的路由策略。推理强度可用 `& $magpie codex effort high` 设置、用 `& $magpie codex effort` 读回；`high` 只是例子，以原记录及当前支持值为准。失败则停在该项，不连改其他配置。

服务档位单独处理：退出新机客户端，在资源管理器输入 `%USERPROFILE%\.codex`，备份本机 `config.toml` 后用记事本打开。已有顶层 `service_tier` 就修改原行；没有且确认需要恢复时，在首个 `[分节]` 前新增一次，没有分节就写在文件顶层。例如 `service_tier = "priority"` 可能影响权益或额度，只有原方案允许且当前客户端接受时才恢复。无原记录就保留默认；文件本身不存在时先完成客户端初始化，不凭空复制旧配置。

重开后应无解析错误，重新查看该行。若不接受，恢复刚保存的本机副本并查[当前配置说明](https://developers.openai.com/codex/config-reference/)；先记差额，不强行对齐。写入成功不证明请求实际获得了该档位。

## 6. 按三层验收

第一层，保持 Magpie 打开，在 PowerShell 运行：

```powershell
Test-NetConnection -ComputerName 127.0.0.1 -Port 3425
```

应显示 `TcpTestSucceeded : True`。失败先核启动状态、实际端口和防护提示；不关闭全局防火墙。端口改过就用已核新值。`http://127.0.0.1:3425/v1` 是本机入口，不能填作上游供应商地址；连通不证明模型可用。

第二层，在一个新的 Codex 测试任务中发送：

```text
这是环境验收，只回复 MAGPIE_TEXT_OK，不读写文件，不调用工具。
```

应完整回复 `MAGPIE_TEXT_OK` 并正常结束，Magpie 显示所选来源。这一步会使用模型额度。

第三层，用资源管理器新建空文件夹作为测试项目，确认没有私人文件，再发送：

```text
只验收当前新建空测试目录。先确认目录为空；路径不确定、不为空或权限不足就停止。仅在此目录创建 MIGRATION_TEST.txt，写入 MAGPIE_FILE_OK，再读取；运行 PowerShell 命令 Write-Output 'MAGPIE_TOOL_OK'。不访问父目录、其他项目或网络，不安装，不修改其他文件。最后报告文件读回和命令原始输出后结束；不能调用工具就报告失败。
```

应能在资源管理器看到文件，记事本打开为 `MAGPIE_FILE_OK`，工具记录有 `MAGPIE_TOOL_OK`，回合正常结束。只收到“成功”不算通过。权限只授予本次空目录测试；失败记录错误和已有副作用，不反复执行。

## 7. 恢复其他设置与工作材料

普通安装的程序通常在 `%LOCALAPPDATA%\Programs\magpie\magpie.exe`，数据在 `%USERPROFILE%\.config\magpie`。设置了 `XDG_CONFIG_HOME` 时核实际位置；便携模式使用程序旁的 `data`。不要在软件运行时直接覆盖配置。

- 语言、主题、更新方式按本地记录恢复；先固定版本，再单独决定升级。该版 `updateEvery`、`trayUsageEvery` 单位为分钟。
- 代理、端口、开机启动、局域网共享及会话读取权限重新核；不自动开放共享或全部历史。
- 技能、插件、MCP（连接外部工具的接口）、依赖程序与本地资源逐项恢复；名字或数量相同不证明文件齐全。
- 项目按自己的恢复清单取回代码、未提交成果、断点和规则。重新绑定新机路径，不抄旧 `model_catalog_json` 绝对路径。旧聊天能否完整继续，另行核验。

Magpie 的“Sync and backup / 同步与备份”只作辅助：默认包可能含 Key；“不含 Key”仍可能含私有指令或路径。订阅要重新登录；代理等机器设置、超限技能文件和本地插件不保证完整迁移。恢复可能覆盖供应商或客户端配置、替换库、安装插件；GitHub/WebDAV/S3 自动同步会持续写远端。未核内容、覆盖范围及精确许可前，不开启同步或整包恢复。

## 8. 遇到熟悉的坑，先这样处理

| 现象 | 先做什么 |
| --- | --- |
| `429` 限流 | 核实际供应商及限额，等待恢复；不要重发一串请求。 |
| 无首字、`529`、反复 `502/EOF` | 记错误和等待阶段；先分清上游过载与网络问题，不直接认定模型变弱。 |
| 工具完成，回合仍一直运行 | 先核进程和已产生成果，再决定暂停；不要重做已成功动作。 |
| 错误页与正常页反复切换 | 保留版本、错误和未完成动作；重开仅算临时恢复，永久修复未证实。 |
| 换登录或模型后旧聊天打不开 | 保留原库，另建空测试会话核当前来源；不删除数据库或修改旧历史试错。 |
| 安静等待触发重复工具保护 | 先核原进程与结果，保存一次必要进度；不关闭保护或重发业务。 |

分享错误前删除账号、密钥、任务标识、私人路径与身份线索。详细案例见[故障索引](../../故障排查与解决经验/README.md)；只携带本文时，上表仍可用于停止和保全现场。

## 9. 最后检查

- [ ] 架构、实际运行版本、网络及本机端口正确。
- [ ] 必要登录/API、模型组、强度及档位已分别核对，停用项仍停用。
- [ ] 新测试任务的文本、工具和正常结束都通过。
- [ ] 规则、技能/插件及资源、项目和未提交成果、断点可用；缺项有清单。
- [ ] 旧历史是否完整另有核验；稳定前保留旧机和原件。

未做或失败的项不勾选，不称“与旧机完全一样”。只暂停依赖缺项的步骤。

依据：[同版本参考](https://github.com/yetone/magpie/blob/v0.1.2319/docs/reference.md)、[配置路径](https://github.com/yetone/magpie/blob/v0.1.2319/internal/appdir/appdir.go)、[备份范围](https://github.com/yetone/magpie/blob/v0.1.2319/docs/subsystems/sync-backup.md)、[OpenAI Windows 说明](https://developers.openai.com/codex/windows)。安装、登录和供应商政策以各方当前说明为准；此文不证明新机、全部 API 或全部故障已修复。
