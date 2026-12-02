# 魔魔王 · 午夜放映室（第二轮切片）

打开同目录的 [index.html](index.html)。片头会自动播放 2.67 秒。向下滚动可从屋顶进入放映厅，向上滚动可沿原路返回。屋顶「跟随凛下行」会播放一遍约 6.3 秒的镜头路线，触屏、滚轮或滚动键可随时接管。页头「屋顶」「放映厅」可直接跳达。到银幕前按「播放预览」，凛会转动胶片盘，放映第一轮的 6 秒无声分镜。

右上可以手动选高、中、低画质。关掉「动效」后，两块灯牌可切换静止的屋顶或放映厅，播放预览仍由按钮控制。系统减弱动态设置优先。支持 WebGL 2 的浏览器会使用完整舞台，旧显卡或 WebGL 失败时自动使用静态布景和原生播放器。

## 同一台摄影机

卷轴总高 11 个视口，1440 × 900 下从头至尾可滚 9000 px。页面只有一个固定全屏画布。摄影机的位置、朝向、横滚和焦距按同一进度采样，所有布景共享坐标。灯牌、楼层 HUD 和播放控制叠在画布上，其中银幕的标题和播放台跟踪银幕上下边的屏幕投影点。

| 区间 | 镜头与凛的动作 |
| --- | --- |
| 开场 0–1.10 秒 | 雨中从远机位推到屋顶，沿前方线缆和护栏往凛的位置接近。近雨从镜头前扫过，远景云层与楼群移动较慢。 |
| 开场 1.10–2.67 秒 | 朱红灯光打在钢梁和发梢上，片名随冲击放大一拍，随后回稳到可阅读位置。 |
| 0–16% | 近距离屋顶停留。凛朝指针方向看，轻微呼吸、眨眼，袖口和直发末端受风。 |
| 16–30% | 凛先伸手越过护栏，摄影机跟进。越过朱红钢梁后由仰到俯，露出地面开口和下一层井格。 |
| 30–57.4% | 摄影机沿 46 米井道下落。凛在前方，楼层 HUD 由 18 到 B2。近景格梁贴过镜头，速度推动径向拖影、色差和轻微横滚。她在底层从右侧退出井口视野。 |
| 57.4–59.6% | 机位保持一拍，定住震动、速度线和雨。井底的白金色冲击光随后收回，让光圈成为下一段的视线目标。 |
| 59.6–74% | 摄影机转平，通过锈红闸框与暖金色光圈。圆孔里已经能看到同一轴线上的银幕及第一排椅背。经过镜圈时，钢质叶片从画幅四角滑向画外。 |
| 74–87% | 从座椅之间沿中轴走近，经过上方投影光束与灰尘。凛的另一套姿态在右侧机台旁接住画面。 |
| 87–100% | 银幕对齐，停在可操作位置。播放时胶片盘转动、袖口跟随手腕，投影光束略亮。 |

## 与第一轮的差别

- 屋顶地板留出有真实深度的井口。井壁、导轨、闸框、光圈和座椅各在自己的空间位置，镜头穿越靠透视和几何遮挡。屋顶退出时没有插入独立转场页。
- 三段的新绘图层分别为屋顶风暴天幕、楼群、边柱、护栏和线缆，井道壁板、钢梁框、导管、灯箱和通向放映厅的机械光圈，以及影院端墙、座椅、放映机、银幕框和吊灯梁。透明背景的楼群和近景道具以不同坐标放置，雨和尘埃也在三维空间里。
- 两套凛的赛璐璐姿态拆成后发、前发、头、开眼与闭眼、外套、活动袖和胶片盘。视线在眼片上作小幅位移，呼吸以 12 fps 逐格采样，发梢和袖口的网格按风和速度变形。屋顶用红色边光，放映厅用金色光照。
- 导航以有排气口、螺钉、压边和发光读数的钢梁灯牌呈现。红色机械开关保留 HTML 按钮语义，支持键盘。银幕接收真实视频纹理。

## 运行依赖与素材

- Three.js **r187 / 0.187.0** 本地运行。使用 PerspectiveCamera、透明纹理、InstancedMesh、VideoTexture 和 WebGLRenderTarget。施工图层与后期共用一个 WebGL 2 上下文。后期只加一次着色器，合成色差、辉光、径向采样、轻微扫描线、颗粒与冲击故障。 [Three.js r187](https://github.com/mrdoob/three.js/releases/tag/r187) · [色彩空间](https://threejs.org/manual/pages/color-management.html)
- 本地发行文件由 esbuild **0.28.2** 做经典脚本 IIFE 打包。静态托管读单独的 WebP，直接双击时读同内容的离线纹理包。视频文件在点「播放预览」后才加载。 [esbuild IIFE](https://esbuild.github.io/api/#format-iife)
- 屋顶、电梯井、放映厅和人物用 Codex 内置图像生成工具新绘，参考第一轮的屋顶与影院效果图。图集拆成独立透明 WebP，人物用源图局部裁片保持脸、饰件和衣料连贯。影片及海报沿用第一轮作品素材。

<details>
<summary>图像生成提示词</summary>

### roof-sky

```text
Use case: illustration-story. Art direction from attached website screenshot only: original 1990s Japanese cel animation background/ink work, hand-painted analogue texture, ink navy #141620, charcoal black, aged vermilion oxide, turquoise cyan shutter glass and selective warm amber bulbs. Rich two-level painted shadows. Keep line weight and color temperature consistent. Treat the asset as compositing source, do not draw any website UI, pseudo letters, frame IDs, or unrelated elements. One 16:10 sky texture plate: very far midnight atmosphere above a cyberpunk rooftop of a screening tower. Rich deep Prussian blue top, plum-black tiny broken inked cumulus, a vivid vermilion-red cloudbank/glowing rain squall near center right, blue electrical streak toward upper center, distant teal light diffusion, sporadic fine grain. No terrain, no buildings, no figure, no particles in front, no flat gradient-only composition. Crisp anime film background loaded with hand-painted cloud volume, perfectly full-bleed. Most left half is contrast-safe dark. It will be placed very far behind nearer translucent art.
```

### roof-kit

```text
Use case: illustration-story. Art direction from attached website screenshot only: original 1990s Japanese cel animation background/ink work, hand-painted analogue texture, ink navy #141620, charcoal black, aged vermilion oxide, turquoise cyan shutter glass and selective warm amber bulbs. Rich two-level painted shadows. Keep line weight and color temperature consistent. Treat the asset as compositing source, do not draw any website UI, pseudo letters, frame IDs, or unrelated elements. Output ONE true transparent RGBA compositing atlas of a four-panel ROOFTOP background pack arranged as exact equal 2x2 quadrants on a horizontal 3:2 canvas. Every element lives alone within its assigned quadrant, wide clear transparent gutters at the horizontal and vertical center and edges (at least 5 percent), no painted quadrant background. Upper left: wide distant city skyline silhouette strip with dense smoky teal lit Tokyo-like future buildings and a red beacon tower on the right, very sharp cutout roof tops, some taller towers. Upper right: one tall detailed near rooftop side steel stanchion with pipes, red aviation lights, wet angled vents, and a small caged amber lamp, asymmetric arrangement, isolated transparent sides. Lower left: ONE long strong diagonal-facing vermilion iron safety railing in perspective, old bolts and weathered specks, horizontal top rail and individual supports with true transparency in the gaps, near foreground. Lower right: narrow suspended roof cable bundle with red and dark grey conductors and a leaning rail lamp, long cables running diagonally above, true transparent gaps. No character. Use the whole available quadrants, crisp isolated silhouettes, no grey checkerboard art, no frames or identifying marks of any kind.
```

### shaft-wall

```text
Use case: illustration-story. Art direction from attached website screenshot only: original 1990s Japanese cel animation background/ink work, hand-painted analogue texture, ink navy #141620, charcoal black, aged vermilion oxide, turquoise cyan shutter glass and selective warm amber bulbs. Rich two-level painted shadows. Keep line weight and color temperature consistent. Treat the asset as compositing source, do not draw any website UI, pseudo letters, frame IDs, or unrelated elements. A rectangular 4:5 true-looking hand-painted repeat texture of an elevator shaft wall panel viewed straight at 90 degrees, full edge to edge. Dark steel with large shadowed inset square maintenance panels, vertical weathered dark iron, brick black oxide, amber dust at seams, soot trails and narrow cold cyan reflections under angled red conduit. A couple of horizontal raised steel seams, keep big repeating surfaces general so they can be in a real 3D shaft. No vanishing point or floor, no holes, bright white streaks, UI or text. Detail clearly legible in low light. 90s dark movie set, not photorealistic metal nor line vector.
```

### shaft-kit

```text
Use case: illustration-story. Art direction from attached website screenshot only: original 1990s Japanese cel animation background/ink work, hand-painted analogue texture, ink navy #141620, charcoal black, aged vermilion oxide, turquoise cyan shutter glass and selective warm amber bulbs. Rich two-level painted shadows. Keep line weight and color temperature consistent. Treat the asset as compositing source, do not draw any website UI, pseudo letters, frame IDs, or unrelated elements. Output ONE clear TRUE transparent RGBA compositing atlas of FOUR elevator shaft props arranged as exact equal 2x2 quadrants on a horizontal 3:2 canvas, with 6 percent clean transparent gutters at center lines and each edge. Top left: a beautiful wide RECTANGULAR red and grey industrial steel girder collar whose center is an entirely transparent rectangular hole, far from cell edges, detailed industrial bolts and two dusty safety stripes. Top right: one straight vermilion pipe with dark metal brackets, seen diagonally through its depth, transparent around it. Bottom left: one long moody icy cyan ceiling strip light in black hammered bezel and secondary smaller warm lamp attached, straight and isolated. Bottom right: a centered circular warm amber projector-like aperture ring with blackened mechanical iris blades and a central TRANSPARENT circular hole (do not fill it), glowing copper outer rim. Keep silhouettes opaque and negative space truly transparent, crisp 90s anime cel shading. No gradients filling a whole tile, no backgrounds, no text.
```

### cinema-back

```text
Use case: illustration-story. Art direction from attached website screenshot only: original 1990s Japanese cel animation background/ink work, hand-painted analogue texture, ink navy #141620, charcoal black, aged vermilion oxide, turquoise cyan shutter glass and selective warm amber bulbs. Rich two-level painted shadows. Keep line weight and color temperature consistent. Treat the asset as compositing source, do not draw any website UI, pseudo letters, frame IDs, or unrelated elements. One WIDE 16:10 background plate for the far END WALL of this actual cyberpunk cinema. The view looks dead straight at the distant wall in a frontal projection that makes it suitable for mapping onto a true 3D surface. Blackened red and gunmetal steel lattice along ceiling, teal rain-streaked tall industrial windows at left/right edge, subtle old conduit cables and amber safety lamps, a monumental plain recessed BLACK 2.2:1 panel centered in the central wall (for composited live screen). Lower rear wall has rough graphite and rust steel panels. No floor or audience seats or people (those are separate front sprites), no copy/buttons/interface. Arched depth and tinted hand painted oxidation. Edge to edge, dark but clearly atmospheric. Preserve brown-red ambience from attachment.
```

### cinema-kit

```text
Use case: illustration-story. Art direction from attached website screenshot only: original 1990s Japanese cel animation background/ink work, hand-painted analogue texture, ink navy #141620, charcoal black, aged vermilion oxide, turquoise cyan shutter glass and selective warm amber bulbs. Rich two-level painted shadows. Keep line weight and color temperature consistent. Treat the asset as compositing source, do not draw any website UI, pseudo letters, frame IDs, or unrelated elements. One TRUE transparent RGBA compositing atlas of FOUR dark theater props at exact equal 2x2 quadrants on a 3:2 horizontal canvas, with at least 5% clear transparent gaps down the center and at edges. Top left: backs of a triple row of contiguous (3) red-burgundy upholstered theater chairs FROM BEHIND at seat eye level, well-lit red pipe outlines, iron side mounts and true transparent empty space above and around, all 3 chairs intact, no silhouettes of people. Top right: an authentic bulky vintage twin-spool film projector machine from behind/oblique angle, gunmetal with warm amber optical nose pointing right toward distant film screen, mounted in a dark steel rectangular housing. Bottom left: a thick screen border with chipped metal, bolts and only a wholly transparent rectangular center hole, extra wide horizontal 2.28 ratio. Bottom right: a short overhead steel crossbar with caged amber industrial lights, red painted wear and loops of cable visible, transparent air underneath. Objects neatly isolated as layered game/animation production sprites, no panel backgrounds, no fake alpha checkerboard, no text.
```

### lin-roof

```text
Use case: identity-preserve and background-extraction. Character animation master CEL on TRUE transparent background. Re-draw only the same original young adult female rooftop operator in the reference screenshot, black PIN-STRAIGHT waist-long hair and flat bangs, distinctive two red bars at her left temple, big ruby-red eyes, matte high-collared oversized black cyber goth long coat with supersized sleeves, lace collar and gunmetal ring clasp, thin red earpiece cable, tiny warm red rim. Friendly sly glance over her shoulder camera left. Frame portrait 4:5, head all the way to knees, lean forward poised to go over a rail, one palm opened forward and very clearly defined black shoulder and sleeve contour, other hand at torso holding a small film spool out at lower left OUTSIDE coat silhouette so hand/reel are clear to rig separately. Hair falls straight long distinct from sleeves; keep outer hair at EACH side with color separation from torso. Chin and two eyes sharply visible, tilt under ten degrees. Style: 90s Japanese animation cels with distinct shadow blocks and subtle ink lines, no specific anime character. Use most of frame with 6% safe space all sides, no roof/railing or any other prop, no floor shadow, no type, actual alpha transparency. This is raw animated rig art, not the original screenshot. Exact identity from reference, original costume.
```

### lin-cinema

```text
Use case: identity-preserve. True transparent RGBA new cel animation character master of the exact same adult black-haired goth projectionist matched to both reference screenshots, crop portrait 4:5, full crown to hips. Pin straight extra LONG black hair layered straight at both sides with red twin clips, ruby red irises, black coat with high collar and large sleeves plus dark rings, red earpiece and small ring choker. In a medium profile three-quarter towards camera-left, seated or leaned facing left, reaches toward a small industrial black metal film reel held slightly at the left of her body, other hand on the film tail. Sleeves rolled just a little, black fingerless gloves. Warm amber rim light from LEFT like a projector and faint turquoise dark-side light. 90s traditional cel inked shadow and black palette. Wide safe space around face, hair and hands. Keep slim cute expression, complete silhouette. No table, projector, railing, text, other characters or floor. True alpha negative space.
```

### hardware

```text
Use case: precise production UI material. ONE wide edge-to-edge cool coal-black scratched iron FACE texture sheet for a site steel wayfinding panel, about 3:2. Only fine worn black oxide paint over old brushed steel, iridescent red oxide scratches in lower-right, a little reflected blue at upper left and faint scratches of cream, softly hand-painted grain in the caliber of the attached 90s anime screen. No readable text, no labels, no specific recognizable object/photo, no outline/border/screws, flat front-facing evenly distributed discreet detail. The overlay will contain high contrast live type.
```

</details>

## 审看文件

- [滚动起点](frames/01.png)、[井道](frames/07.png)、[进入放映厅](frames/12.png)、[银幕](frames/16.png) 是 16 张等距截帧中的四处。编号按 0、1/15、2/15 到 1 的顺序。
- [开场第一帧](frames/intro-1.png) 至 [开场第六帧](frames/intro-6.png) 按 0.19、0.50、0.93、1.29、1.86、2.53 秒导出。
- [帧率与交互自测](PERFORMANCE.md) 记录桌面和手机视口结果。 [产出清单](DONE.txt)

## 第三轮改动

屋顶和银幕前各留一小段滚动行程。越过触发点后，四个运动镜头由同一个时钟驱动，约 6.74 秒到达银幕前。滚轮和触摸的惯性只改变浏览器的滚动位置，运镜期间的摄影机继续按分镜走。回程沿原路倒放，约 4.88 秒回到屋顶。

| 镜头 | 时长 | 触发 | 缓动与停点 |
| --- | --- | --- | --- |
| 片头 | 2.67 秒 | 首次打开屋顶，或点「重看片头」 | 开场先快速向楼台推进，两次冲击后减速，停在屋顶。可跳过片头。 |
| 01 屋顶 | 停留 | 片头结束或回程抵达 | 小幅向下滚动时镜头沿屋顶推进。触发距离为视口高度的 8.5%，最低 48 px，最高 80 px。 |
| 02 越过护栏 | 1.12 秒 | 下滚越过触发点，点「跟随凛下行」或对应灯牌，或按空格、下方向键 | 先加速抵达红梁，再向下压镜头。保留向前的速度并越过有厚度的井沿。 |
| 03 电梯井俯冲 | 1.46 秒 | 越过护栏后自动接续 | 路径进度按时间的 1.31 次方推进，井架加速掠过，凛抱着胶卷先落。 |
| 04 井底急停 | 0.54 秒 | 俯冲接近 B2 | 位置和镜头角度共同减速。摄影机在井底停约 0.33 秒，随后抬头找到镜筒。 |
| 05 放映机镜头 | 3.62 秒 | 急停结束 | 机位、俯仰和焦距用带斜率约束的 Hermite 插值。进镜筒、加速出射和飞越座椅连续进行，银幕受光时短暂停住，向后下方回拉并减速。 |
| 06 银幕前 | 停留 | 摄影机落到观众席中央 | 可小幅上滚调整观看距离。上滚越过触发点、点屋顶灯牌或按上方向键时，按 1.38 倍速度反向走过镜头 05 至 02。 |

底栏持续显示镜头编号和进度。方向键可从灯牌或按钮起步，空格在聚焦按钮时保留原来的按钮功能。系统减弱动态或关闭「动效」后，入口和键盘直接到达静态停留点。

### 从井底到银幕

镜头 05 从 B2 抬起，以井底的铜环作为放映机镜筒的后口。镜筒前后各有一层金属镜圈，中心留空，摄影机沿轴线穿过实体环和管壁。镜片附近的光晕抬高曝光，齿孔、画格和刮痕以 12 fps 换相，出射时座椅已能在亮光后看见。前镜片是放映厅投影锥的起点，投影锥的另一端落在银幕。摄影机沿投影方向掠过座椅，画面里能看到椅背和尘粒向后掠过。银幕受光后抬亮，摄影机在银幕前减速，沿中轴回拉到坐席高度。整个镜头共用同一台摄影机和同一条光轴。

用镜筒里的环形高光接住出镜后的放射亮光，保留观众对运动方向的判断。井底、镜筒和厅内都在同一套三维坐标中，越过镜片时能同时看到两侧布景，也能在回程从银幕沿光束退回井道。画面亮度由光束、镜片和银幕改变。

### 布景与比例

- 井口有红梁、内沿、黄黑警示线、导轨和向下延伸的井壁。已把原本透出城市贴图的位置换成有灯光的井道。
- 「屋顶」和「放映厅」是钢梁上的霓虹字。灯牌有螺丝、通风栅和独立灯管，当前站的灯管亮红。
- 凛下坠时用新绘制的头朝下姿态，黑长直发和宽袖向上扬，双手抱住胶卷。放映厅沿用原角色拆件，以原图宽高比构建平面，整体等比放大约 30%，朝向摄影机，脸部和外轮廓接住暖光。
- `art/layout.js` 的源画布比例经核查与原画一致。58 个透明平面按实际贴图像素确定几何比例，银幕按原比例居中裁切。窗口调整只改视角和机位。

### 审看文件

- [第三轮切片](index.html) 可直接打开。 [第二轮留档](../slice-r2/index.html)
- [第三轮截帧](frames-r3/) 含片头及六个镜头的起止帧，还有放映机镜头 8 帧。 [帧率与回归记录](PERFORMANCE.md)
- 放映机镜头的 8 张过程帧依次取自该镜头开始后的 0.28、0.53、0.90、1.18、1.65、2.16、2.56 和 3.28 秒。 [胶片过门](frames-r3/lens-03-film-gate.png) · [光束出射](frames-r3/lens-04-light-exit.png) · [观众席落位](frames-r3/06-cinema-start.png)
