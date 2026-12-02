# 魔魔王 · 午夜放映室

双击 [index.html](index.html) 可离线打开。四个站点的锚点是 #roof、#screening、#works 和 #about。#work/rigged-ref、#work/bijiaonengda、#work/arcane-pinball 和 #work/midnight-district 可直接打开检片终端。

## 连续镜头

屋顶、放映厅、选片台和工作台是四个可以停留的机位。小幅滚动调整观看距离，越过 48–72 px 的触发距离后自动播放下一段。向上滚动沿原路倒放。空格、方向键和站点灯管也可触发。摄影机开始移动后，新的滚轮和触摸输入不会改变节拍。选片台列表先滚动自身内容，到上下边缘再交给舞台。

| 镜头 | 正向时长 | 触发 | 摄影机与缓动 |
| --- | --- | --- | --- |
| 屋顶片头 | 2.67 秒 | 首次打开屋顶，或设置里的「重看片头」 | 保留第三轮的雨中推进和两次光线冲击，减速落稳。可跳过。 |
| 越过井沿 | 1.12 秒 | 屋顶下滚、方向键或「跟随凛下行」 | 先向前越过护栏，再压镜头看井壁。路径以线性推进和三次平滑曲线混合。 |
| 电梯井俯冲 | 1.46 秒 | 越过井沿后接续 | 路径按时间的 1.31 次方加速，跟随抱紧胶卷的凛掠过井架。 |
| 井底急停 | 0.54 秒 | 接近 B2 | 镜头停住，随后抬头看见放映机镜筒。 |
| 镜筒至银幕 | 3.62 秒 | 急停结束 | 镜筒的强光中出现 12 fps 的齿孔与划痕。沿同一条体积光束掠过座席，银幕受光后回拉。 |
| 放映厅到选片台 | 3.28 秒 | 下滚、方向键或「去选片台」 | 越过右方椅背，穿过侧门与有灯带的维护廊，转向机柜后停稳。Hermite 插值限制斜率，保持机位和视轴连续。 |
| 作品卡送入检片终端 | 不到一秒 | 激活作品卡 | 胶片沿机械导轨送入镜圈。关闭时沿原路退回，焦点回到入口卡。 |
| 选片台到工作台 | 3.18 秒 | 下滚、方向键或「关于」 | 从机柜右边旋入实体检片口，CRT 横线收束，暗墙另一侧的暖灯接光，摄影机沿灯杆落位。 |
| 跨站与回屋顶 | 全线跨站约 9.17 秒，页脚回程约 6.80 秒 | 灯管或「返回屋顶」 | 连续经过中间空间。灯管 1.44 倍速，页脚回程 1.94 倍速，普通上滚 1.38 倍速。 |

井壁、镜筒、银幕、机柜和工作台位于同一套三维坐标中。选片台与工作台的凛用本轮新绘制的透明姿态，分别拨动光圈和剪接胶片。手机缩短回拉、横滚和视角变化。机柜在手机上显示两列，360 px 及以下显示一列。

## UI 系统

纸白 #F2E9D8 用于主要文字和铭牌，朱红 #FA5246 标记通电和当前项，冷青 #76B6BF 标记焦点。标题用 Noto Serif SC 700，正文用 Noto Sans SC 450。两者都是本地 WOFF2 字形子集，以数据形式嵌入字体样式，双击打开即可使用。拉丁标注用等宽体与宽字距。子集之外的字使用本机中文字体。 [Noto Serif SC 与授权](https://github.com/google/fonts/tree/main/ofl/notoserifsc) · [Noto Sans SC 与授权](https://github.com/google/fonts/tree/main/ofl/notosanssc)

| 物件 | 位置与动作 |
| --- | --- |
| 搪瓷品牌牌和灯管导航 | 各站固定在横梁、影院侧壁、机柜上方或工作台管线。桌面从世界坐标投到屏幕，随视点微移。当前灯管亮朱红，悬停短促通电。手机的「站点」像配电箱盖翻开。 |
| 楼层表盘和翻牌 | 井道侧面的针位和数字表示下行或上行。停靠片号和选片台的作品数量各有独立读数。 |
| 放映机旋钮 | 右下方打开控制箱。画质用原生单选语义和自定义刻度外观，动效开关报告当前状态。 |
| 片名与铭牌 | 屋顶片名约以 12 fps 逐字显影。影院片名贴在银幕梁上，播放键在过道投影台。工作台介绍牌边上扫过暖光。 |
| 选片与检片 | 筛选是机柜窄机械键，作品装在胶片载片框里。滚轮和加载更多在机柜下方。检片终端按每张图的实际比例展示，能在其中看图集、播放或访问外链。 |
| 片尾 | GitHub 入口嵌在工作台介绍牌，返回屋顶是桌沿的独立机械键。 |

运镜途中收起站点和片名控件，井内保留表盘。触控目标至少 44 CSS px。Tab 可到达操作，Esc 关闭详情或已展开的设置。减弱动态和手动静止模式直接切换停留机位，视频可主动播放。WebGL 2 不可用时保留静态布景、作品和原生播放。

八张 [UI 目标图](ui-targets/) 由内置图像生成完成并先行入档。提示词延续第三轮的雨夜、放映厅和角色造型，针对各站指定搪瓷铭牌、细霓虹灯管、井道表盘、胶片灯箱、检片镜圈及剪片台灯。实装作品封面与短片使用站长给的素材。

## 新增作品

1. 把获准公开的 PNG、JPEG、JPG、WebP 放到 redesign/works-source/&lt;id&gt;/。默认 cover.* 是封面，其余图片进图集。
2. 从仓库根目录运行 **node redesign/site/tools/add-work.mjs &lt;id&gt;**。它生成多尺寸 WebP 和一条记录模板。使用 PATH 中含 libwebp 的 FFmpeg 和 FFprobe，可追加 --dry-run 预演。用 Node.js 24.18.0 和 FFmpeg 9.1 Essentials 验证。 [FFmpeg 下载](https://ffmpeg.org/download.html)
3. 在 [data/works.js](data/works.js) 加一条记录，按作品的原始资料补齐标题、介绍、年份、分类、图片替代说明和链接。没有公开链接时，links 留空，终端显示「即将公开」。
4. 有视频时在 trailer 填相对路径、海报、时长和尺寸。建议 MP4 不超过 6 MB。若要在离线 WebGL 放映，同目录提供 posterScript 和 offlineScript，分别向 MOMOWANG_POSTERS 与 MOMOWANG_REELS 按作品 id 提供 Data URI。
5. 更换放映厅主推时，只改 [data/works.js](data/works.js) 开头的 MOMOWANG_FEATURED_ID。对应记录的 featured 会自动更新。进入放映厅静音播放，离开时卸载。详情预告按需加载。

四件作品的文案来自原资料。魔女弹珠用完整竖屏实机作卡面，笔较能打用横屏竞技场作卡面。两件作品的原主视觉保留在图集。

## 静态部署

运行时由 Three.js r187、原生 HTML/CSS/JavaScript、GLSL 后期和 HTML 视频组成。Three.js 浏览器包沿用由 esbuild 0.28.2 生成的第三轮版本。各站资产按需解码，离开的布景从场景树卸下。离线打开时按场景加载贴图数据包，HTTP 访问时走相对 WebP 路径。 [Three.js 渲染器](https://threejs.org/docs/pages/WebGLRenderer.html) · [Three.js 视频纹理](https://threejs.org/docs/pages/VideoTexture.html)

把 index.html、.nojekyll、脚本、样式、art/、data/、fonts/、vendor/ 和 work-media/ 放在静态站点的发布目录，保留相对位置。frames/ 与 ui-targets/ 是审看文件，部署时可省略。GitHub Pages 以发布目录顶层的 index.html 为入口。 [GitHub Pages 站点入口](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

浏览器自测与帧率见 [PERFORMANCE.md](PERFORMANCE.md)。
