# 第六轮 · 收尾：两处修复 + 全站验收 + 提交发布

手机适配、文案、新 UI（`codex/UI-R6.md`）、新凛接入（`codex/PHASE3.md`）都已由 Claude 审过并通过。这一轮把剩下的事做完并上线。站长已授权直接推送上线。

## 1. 修两处问题

**a. 竖屏下坠镜头裁脸**（`frames/art/375x812/02-dive.png`）：凛的脸和发梢被画面右缘裁掉。
- 调整竖屏（宽 ≤ 640）井道段的机位或凛贴图的位置/缩放，让脸、双眼、胶片盘和抱盘的手完整在画内，脸距右缘至少 6% 画宽。
- 只改竖屏，横屏与桌面的下坠镜头不要动。
- 左侧「楼层 08 下行」指示不要压在凛身上。

**b. `file://` 下手机墨边丢失**：Chrome 在 `file://` 拦截 CSS 引用的 `art/ui/ink-edge.svg`。
- 把这张 SVG 改成内联在 CSS 里的 data URI（URL 编码的 `data:image/svg+xml,...`），或用别的方式让双击 `index.html` 时墨边也能出来。HTTP 与 `file://` 都要验证。

## 2. 全站验收

尺寸：360×780、375×812、390×844、430×932、844×390、768×1024、1024×768、1440×900。
每个尺寸都要截：屋顶、下坠、放映厅、片库、工作台、两个检片终端；手机尺寸另截展开的站点列表和展开的设置。截到 `redesign/R6/frames/final/<尺寸>/`。

逐项检查并在报告里写结论：
- 凛在每站都完整、没有被 UI 盖住脸和手；屋顶和放映厅的眨眼与发束摆动正常。
- 文字不溢出、不重叠；触控区 ≥ 44 px；正文对比度 ≥ 4.5:1。
- 控制台无报错；HTTP 与 `file://` 都能完整加载（含墨边）。
- 手机中档帧率不低于第 1 段实测的约 90%。
- `prefers-reduced-motion` 下界面直接显示。

发现问题就直接修，再重截。不要改文案、机位（1a 除外）、信息结构和 `redesign/R6/lin-art/final/` 的定稿图。

## 3. 提交与发布

仓库远端 `momowangOUO/momowang-city`，GitHub Pages 从 `main` 根目录发布。当前工作在 `r6-mobile-style` 分支，改动尚未提交。

**不要提交**：
- `redesign/R6/copy/_orig/`、`redesign/R6/copy/_ref-*`
- 所有 `*.log`、`last-message*.txt`
- `redesign/R6/frames/`（截帧太大）
- `redesign/R6/lin-art/` 下的 `explore/`、`_abandoned-A*`、所有 `*-2x.png` 和中间版本（v1/v2/v3）

可以写进 `.gitignore`。单个文件超过 5 MB 的先报告，不要提交。

**要提交**：站点文件（`index.html`、`*.css`、`*.js`、`data/`、`art/`），以及 `redesign/R6/` 下的 md 文档。`lin-art/final/` 只提交 1x 定稿 PNG 和 `FINAL.md`。

步骤：
1. 在 `r6-mobile-style` 上分几次有意义的提交（例如：手机适配 / 文案 / UI 新语言 / 凛 · 水墨霓虹 / 收尾修复），提交信息用中文。每条提交信息末尾加一行：
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
2. `git fetch`，确认 `main` 没有别人新推的提交；有的话先合并并重新验收。
3. 把 `r6-mobile-style` 合并进 `main`（`--no-ff`），推送 `main` 和 `r6-mobile-style`。
4. 等 GitHub Pages 构建完成（`gh api repos/momowangOUO/momowang-city/pages/builds/latest`），打开线上地址，在 375×812 和 1440×900 下各截一轮，截到 `redesign/R6/frames/live/`。确认新凛、新 UI、新文案都已上线，控制台无报错。

git 命令如遇 `dubious ownership`，用 `git -c safe.directory='*' ...`。不要 force push，不要改 Pages 设置。

## 交付

`redesign/R6/codex/FINAL-SHIP.md`，内容包括：
- 两处修复怎么改的；
- 验收表（每尺寸 × 每项的结论）；
- 提交列表（hash + 标题）；
- 线上地址与线上截帧结论；
- 任何没解决的问题。
