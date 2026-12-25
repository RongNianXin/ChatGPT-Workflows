# Codex任务定位：下载与启动

[English](DOWNLOAD.en.md)

按明确项目路径及名称只读查本机会话候选，再由平台核身份。

[完整使用说明与限制](README.md)

独立分发版本：0.1.0 / r2

## 下载

当前修订版尚未发布独立 ZIP。旧包的目录结构和功能可能不同。

如需使用源码，在[仓库首页](https://github.com/RongNianXin/ChatGPT-Workflows)选择 **Code → Download ZIP**，完整解压整个仓库，保留目录结构。按[使用说明](README.md)核对环境并从源码启动。

## 运行环境

- Node.js、Python 3及已获准访问的本地Codex元数据库。
- 查询只返回检查点候选，不能代替平台核验。

## 更新与求助

回到本工具的下载页核对版本和发布说明，更新需手动取得新版文件。
具体升级和数据保留方法见[Codex任务定位使用说明](README.md)。
报错时提供工具/包版本、系统、运行环境或浏览器，以及脱敏错误文字；不要发送凭据或私有任务数据。

## 仅供维护者

`python -B "实用小工具/manage_tools.py" build codex-task-locator`

在源码仓库根运行可生成本地包，不会发布。普通使用者无需执行此命令。
