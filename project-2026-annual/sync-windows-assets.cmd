@echo off
chcp 65001 >nul
echo === 2026 年度个人视觉大片 · OpenFilm 本地素材一键同步与启动 ===
node "%~dp0sync-windows-assets.mjs"
echo.
echo 正在启动 OpenFilm Studio 网页微调界面...
cd /d "%~dp0"
npx.cmd -y openfilm@latest open .
pause
