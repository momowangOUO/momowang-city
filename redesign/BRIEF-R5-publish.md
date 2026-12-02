# 第五轮：发布到 GitHub 并上线静态网站

站长授权：**第四轮整站（`redesign/site/`）完成并自测通过后，由你把新网站上传到本仓库并发布为静态网站。**
这一轮允许 git commit 和 push（只限下面描述的操作）。

## 仓库与发布方式

- 仓库：`momowangOUO/momowang-city`（本地 `D:\魔魔王网站`，分支 `main`，remote `origin`）。
- GitHub Pages 当前配置：legacy 构建，来源为 `main` 分支根目录 `/`，网址 https://momowangouo.github.io/momowang-city/ 。
  保持这个网址不变。

## 步骤

1. **发布前自测**：从本地静态服务器（不是 `file:`）打开 `redesign/site/index.html`，桌面 1440×900 和手机 390×844
   各走一遍完整路线（屋顶 → 电梯井 → 放映厅 → 选片台 → 作品详情 → 工作台 → 页脚），确认控制台无报错、
   所有资源都是相对路径、在子路径 `/momowang-city/` 下也能正常加载（可以用本地服务器模拟子路径）。
2. **打回滚标签**：在当前 `origin/main` 上打 `rollback-before-redesign-<YYYYMMDD>` 标签并推送
   （沿用仓库已有的 `rollback-before-*` 习惯）。
3. **替换根目录站点**：把仓库根目录的旧网站文件（`index.html`、`assets/`、`city/`、`loading/`、`fonts/`、`examples/`、
   `originals/`、`gallery-data.json`、`site-assets.json`、`release*.json`、`delivery-record.json`、`design-report*`、`site-preview.png` 等）
   移除，换成 `redesign/site/` 的内容（放到根目录）。旧版可以通过回滚标签找回，不需要在 main 上保留副本。
   保留 `.nojekyll`、`.gitattributes`。如果新站点仍需要旧版里的某些素材（如 `examples/` 的 Logo 图），复制到新站点自己的目录里再引用。
4. **不要提交的东西**：新增 `.gitignore`，排除 `redesign/works-source/`（原始素材，含 92 MB 视频）、`.codex-runs/`、`.serena/`、
   `.claude/`、各轮截帧以外的临时文件。`redesign/` 下的简报、概念图、`concepts/`、`slice*/` 是否提交：
   体积合计若超过约 50 MB 就不提交（加进 `.gitignore`），只提交简报与 `DESIGN.md`/`NOTES.md` 等文档。
   提交前检查：单个文件不得超过 50 MB，整次提交新增体积尽量控制在 60 MB 以内。
5. **更新 README.md**：新网站名称「魔魔王 · 午夜放映室」、网址、预览图（用一张新的截图）、作品列表、
   如何新增作品（指向 NOTES）、回滚标签名。
6. **提交并推送到 `main`**：一个清楚的中文提交信息。不要 force push。
7. **上线验证**：等 GitHub Pages 构建完成（可用 `gh api repos/momowangOUO/momowang-city/pages/builds/latest` 查看状态），
   打开 https://momowangouo.github.io/momowang-city/ ，桌面和手机视口各检查一遍首屏、放映厅、选片台、作品详情（`#work/rigged-ref` 等），
   确认资源都是 200、控制台无报错。
8. **交付**：写 `redesign/PUBLISH-REPORT.md`（提交哈希、回滚标签、线上检查结果、截图），并用中文总结。
   如果任何一步失败（推送被拒、Pages 构建失败、线上 404），停下来如实报告，不要尝试 force push 或改仓库设置。
