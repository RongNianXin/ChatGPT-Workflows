@echo off
setlocal DisableDelayedExpansion
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0windows-local\Start-SessionDesk.ps1" -Supervise -Background
exit /b %errorlevel%
