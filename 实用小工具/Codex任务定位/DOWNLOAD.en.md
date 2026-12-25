# Codex Task Locator: download and start

[中文](DOWNLOAD.md)

Find local session candidates by explicit project and name; verify identity through the host.

[Full usage and limitations](README.en.md)

Distribution version: 0.1.0 / r2

## Download

This standalone revision has not been published. Older packages can differ in layout and behavior.

To use the source, open the [repository](https://github.com/RongNianXin/ChatGPT-Workflows), choose **Code → Download ZIP** and extract the entire repository. Keep the directory structure intact. Follow the [source instructions](README.en.md) for requirements and startup.

## Requirements

- Node.js, Python 3 and an authorized local Codex metadata database.
- Lookup returns checkpoint candidates only; host verification is still required.

## Updates and help

Return to this tool's download page to check its version and release notes. Updates are manual.
Follow the [Codex Task Locator guide](README.en.md) for tool-specific update and data-preservation steps.
For failures, report the tool and package version, OS, runtime/browser and redacted error text. Do not send credentials or private task data.

## For maintainers

`python -B "实用小工具/manage_tools.py" build codex-task-locator`

Run from a source checkout to create a local package; this does not publish it. Ordinary users do not need this command.

<!-- README-SOURCE-SHA256: 4a445855a186fd2cfdeede169e9c4046e45851d112fa5ced89d0004ccc8893ae -->
