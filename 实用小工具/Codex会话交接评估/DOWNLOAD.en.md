# Codex Session Handoff Assessment: download and start

[中文](DOWNLOAD.md)

A local Windows desk for read-only snapshots of existing Codex sessions.

[Full usage and limitations](README.en.md)

Distribution version: 0.2.0-dev.10 / r2

## Download

This standalone revision has not been published. Older packages can differ in layout and behavior.

To use the source, open the [repository](https://github.com/RongNianXin/ChatGPT-Workflows), choose **Code → Download ZIP** and extract the entire repository. Keep the directory structure intact. Follow the [source instructions](README.en.md) for requirements and startup.

## Requirements

- Windows, existing PowerShell and local Codex session files; other systems are not validated.
- Starting the desk runs a local-only service and opens a browser; state stays under windows-local/.local in this package.

## Updates and help

Return to this tool's download page to check its version and release notes. Updates are manual.
Follow the [Codex Session Handoff Assessment guide](README.en.md) for tool-specific update and data-preservation steps.
For failures, report the tool and package version, OS, runtime/browser and redacted error text. Do not send credentials or private task data.

## For maintainers

`python -B "实用小工具/manage_tools.py" build codex-session-desk`

Run from a source checkout to create a local package; this does not publish it. Ordinary users do not need this command.

<!-- README-SOURCE-SHA256: eaf5e7e5fdb8f6d46488b13bc4fa6a8324550f790f78f808f00eaeadc699bbfc -->
