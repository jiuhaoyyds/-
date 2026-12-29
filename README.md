# OpenFilm 可视化剪辑效果选择器 & 2026 年度个人视觉大片工程

本仓库包含三套完整可复用的 OpenFilm 剪辑成果：

## 1. 2026 年度个人视觉大片（55.1s · OpenFilm 8 章节工程）
目录：`project-2026-annual/`

- **合规审计**：埃及占比 `11.15s`（`20.2% < 25%`），永久黑名单 `0` 违规，`赏舞.mp4` 已裁去底部 14% DJI 水印。
- **在你的 Windows 电脑上 1 键打开 OpenFilm Studio 网页微调**：
  ```cmd
  git clone https://github.com/jiuhaoyyds/-.git
  cd -
  project-2026-annual\sync-windows-assets.cmd
  ```
  脚本会自动将你本机 `C:\` / `D:\` 下的 4K 原始素材、9 张干净拍立得照片、方正启功行楷 `qigong.ttf`、思源宋体 `serif_cn.otf` 与水下低通母带 `music_master.mp3` 同步到 `project-2026-annual/assets/`，并直接启动本机 **OpenFilm Studio** 网页工作台。

## 2. 可视化剪辑效果选择器（30 种动态效果 · 可扩充至 200+）
- `effects-registry/` — 6 大类 30 种效果预设注册表与扩展 Schema
- `engine/` — 共享确定性 `frame(t)` 渲染引擎、OpenFilm 协议编译器与中文短指令解析器（如 `字幕S02，转场T03，镜头C01，力度2。`）
- `profile/aesthetic-library.json` — 持久化个人审美库
- `studio-ui/` & `server.mjs` — 深色三栏 NLE 工作台

本地启动工作台：
```cmd
npm run generate:assets
npm start
```

## 3. 十张旅行照片 32 秒剪辑工程（山海行迹）
目录：`project/`
- 成品 1080p 与 720p MP4 可在本仓库 **Releases (`v1.0-films`)** 页面直接下载播放。
- 如需重新生成 32s 配乐并重渲：
  ```cmd
  node scripts/build-10-photo-film.mjs
  cd project && npx -y openfilm@latest film render --fps 30 --out travel-10-photos.mp4
  ```
