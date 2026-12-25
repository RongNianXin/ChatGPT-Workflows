# Codex会话交接评估：下载与启动

[English](DOWNLOAD.en.md)

Windows本地工作台，按需只读查看已有Codex会话状态。

[完整使用说明与限制](README.md)

独立分发版本：0.2.0-dev.10 / r2

## 下载

当前修订版尚未发布独立 ZIP。旧包的目录结构和功能可能不同。

如需使用源码，在[仓库首页](https://github.com/RongNianXin/ChatGPT-Workflows)选择 **Code → Download ZIP**，完整解压整个仓库，保留目录结构。按[使用说明](README.md)核对环境并从源码启动。

## 运行环境

- Windows、已有PowerShell及Codex本地会话文件；其他系统未验收。
- 启动后运行仅本机服务并打开浏览器；数据保存在本包windows-local/.local下。

## 更新与求助

回到本工具的下载页核对版本和发布说明，更新需手动取得新版文件。
具体升级和数据保留方法见[Codex会话交接评估使用说明](README.md)。
报错时提供工具/包版本、系统、运行环境或浏览器，以及脱敏错误文字；不要发送凭据或私有任务数据。

## 仅供维护者

`python -B "实用小工具/manage_tools.py" build codex-session-desk`

在源码仓库根运行可生成本地包，不会发布。普通使用者无需执行此命令。
