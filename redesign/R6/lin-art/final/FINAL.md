# 凛 · 屋顶样张

第六轮 · C「水墨霓虹」· 待审图

| 版本 | 760×950 | 1520×1900 |
| --- | --- | --- |
| v1 · 普通朱红眼 | [lin-roof-master-v1.png](lin-roof-master-v1.png) | [lin-roof-master-v1-2x.png](lin-roof-master-v1-2x.png) |
| v2 · 放映机光圈瞳孔 | [lin-roof-master-v2.png](lin-roof-master-v2.png) | [lin-roof-master-v2-2x.png](lin-roof-master-v2-2x.png) |

对照板在 `#17171B` 底色上并排展示原图、v1 和 v2，下方用同一取景放大三张脸。四张角色图均为透明 RGBA PNG。[查看对照板](roof-sample-board.png)

## 对位结果

脚本以屋顶原图为基准，直接读取成品。头顶取发冠剪影最上行的中点，双眼取各自朱红区域的重心，伸手取可见肤色区域的重心，胶片盘取轴孔中心。左右按画面方向。2× 坐标折算到 760×950。偏差用 `100 × hypot(Δx / 760, Δy / 950)` 计算。[屋顶原图](../../../../art/lin-roof-master.webp) · [检查脚本](check-roof-registration.py)

| 测点 | 原图 (x, y) | v1 1× | v1 2× | v2 1× | v2 2× |
| --- | ---: | ---: | ---: | ---: | ---: |
| 头顶 | (292.50, 16.00) | 0.066% | 0.264% | 0.066% | 0.264% |
| 画面左眼 | (248.28, 190.30) | 0.267% | 0.267% | 0.231% | 0.230% |
| 画面右眼 | (321.84, 171.05) | 0.253% | 0.246% | 0.336% | 0.349% |
| 伸出的手 | (582.96, 635.45) | 0.036% | 0.040% | 0.036% | 0.040% |
| 胶片盘轴心 | (81.56, 815.37) | 0.013% | 0.013% | 0.013% | 0.013% |

- 四张图的五个测点均小于 2%。最大偏差出现在 v2 2× 的画面右眼，折合 3.28 像素，占画幅 0.349%。光圈墨线也会轻微改变朱红区域的重心。
- 1× 两版的下摆在底边 `x=181–684` 截断，与原图一致。2× 折算后两端各相差 0.75 像素。
- 以袖口交界中点到中指尖量手长，以可见额头上缘到下巴量脸长。两版在 1× 为 1.234 倍，在 2× 为 1.173 倍，均低于 1.3。额头被刘海切成窄缝，像素阈值随输出尺寸变化，因此这组比例是图面估算。肩线有一部分被长发遮住，按原图可见肩线和头部横宽对齐。
- v1 和 v2 的 Alpha 通道逐像素一致。1× 有 445 个像素变化，2× 有 1,514 个像素变化，全部落在双眼的小范围内。四张图的非透明像素各连成一个主体，完全透明处的 RGB 均为零。

在仓库根目录可运行 `python -B redesign/R6/lin-art/final/check-roof-registration.py`。脚本同时校验 1× 与 2× 的降采样关系。

## 绘制与出图

用内置 ImageGen 对原图做图生图，保留前倾、侧头、伸手和拎盘的局部透视。头发用大墨块和干笔发梢，脸与手用象牙底、淡墨和细墨线。肩线、袖口与腰部靠墨色浓淡分开，扣件以哑光炭灰单独修整。断开的朱红与冷青笔线沿着部分发缘、袖口和领口收边。

在脚本中对位并清理透明边。光圈叶片取自单独生成的眼部编辑，只合成虹膜内部。生成母图为 1122×1402，2× 是对位后重采样得到的 1520×1900 版。v2 的叶片在半身尺寸下较细，放大图更容易看清。

## 实际提示词

<details>
<summary>底图编辑 · 屋顶半身水墨重绘</summary>

```text
Edit the supplied original Lin rooftop character cutout in place. It is the geometry and identity master. Create a production game-character PNG cutout with real alpha at 4:5 portrait. Keep the original close half-body crop to the pixel, the empty areas, the bottom cut through the middle of the long coat, the exact silhouette proportions, anatomy, camera angle, side tilt of head, sly closed-mouth smile, upward glance, lean toward the camera and the foreshortened invitation hand. Do not extend the view, recenter or enlarge her, add lower body, legs, or boots. Preserve the precise pixel placements and sizes of the original crown, individual eyes, fingertips, face, back shoulder, the outstretched right-of-image open palm, and left-of-image other hand and four-spoked tilted film reel with its trailing strip. Trace their shapes faithfully. In the 760 x 950 reference the crown is about (262, 13), the iris centers are (246,188) and (318,164), the extended palm is around (561,620), reel hub around (80,815). Keep the coat-carrying arm's path from shoulder to wrist readable. The coat should remain loose with clear shoulder and waist.
Change the mark-making completely into Chinese ink wash with very restrained neon red and cool cyan. The whole figure is handmade ink on invisible paper. Black straight hair is built out of sweeping heavy calligraphic ink masses, solid ink bangs, a few sweeping long thin individual hairs, and dry split-brush tips. Paper texture lives inside the masses, with occasional narrow broken cinnabar strokes. Face and both hands use precise thin gongbi ink lines, warm off-white ivory paper skin and exactly one pale ink wash shadow. Ink defines the features and the fingers. Preserve the likeness and original expression. Make the eyes classic cinnabar irises with small plain dark pupils, in ink. Preserve both flat cinnabar hair clips, exact earbuds and cinnabar cable, choker O-ring, film reel, original coat design and hardware with a flat ink treatment.
Coat paint must look entirely matte: use dark-ink pooling, charcoal and diluted ink fold planes, ragged interior dry brush bristle grain with a muted dark gray ground. No white or cream strokes on the coat, no reflective strips, no gleams, no shiny or wet surface, no hard bright edges, no glossy paint or latex. No material reflections; draw the hardware with low-contrast matte strokes. Use thin broken cool cyan and vermilion contours selected at the silhouette, collar and headphone cable, with minimal emission and no halo. Strong readable silhouette on #17171B without a black blob or a continuous sticker outline. A few deliberate expressive broad brush strokes, readable forms, simple controlled detail, avoid gray noise everywhere. Transparent outside the original figure, no paper field, no surrounding splatter, no droplets outside the silhouette, no border, no checkered pixels, no letters or watermarks. Artwork fills the exact source footprint.
```

</details>

<details>
<summary>外套扣件 · 局部哑光修整</summary>

```text
Perform a precision material retouch on this cropped hand-painted black Chinese ink coat. Same exact crop, same aspect ratio, every fold, collar, sleeve, wrist, stripe placement, seam, line, stroke and hardware shape stay in their existing coordinates. The gray folds are already matte dry brush and should stay exactly as they are. The small bright warm highlights on the shoulder D-ring, square strap buckles, round grommets, thin zipper and O-ring make them look metallic and reflective. Repaint every metal piece in place as a simple silhouette of slightly lighter dark charcoal-grey printed ink (use the same charcoal values as the surrounding garment ink, up to #756A64 for readable silhouettes), preserving all cutout shapes, with a slight ink-dark inner stroke and minimal internal tonal variation. Every buckle face must read flat and coated with dead-matte pigment. No narrow brighter gleams, bevel shine, double bright rims, pale gold or silver. Keep the vivid thin red cable and cool-cyan edge pigment, the hand and face fragments as they are. Preserve the graphic reading and placement of the hardware, do not remove or add anything. This retouch only changes hardware pigment, all other pixels are protected.
```

</details>

<details>
<summary>v2 · 局部光圈瞳孔</summary>

```text
Edit the supplied ink-painted facial crop at the existing landscape aspect ratio. It is a working 4x detail of an existing asset and will be composited back into it, so keep framing, coordinate positions, rotation, exact head and crop layout, width of each eye opening, iris positions, gaze angle, eyelids, lashes, brows, expression, nose, bangs, brush texture and ivory skin fixed. Only retouch the pupils strictly within the two pre-existing red irises, both in the same way. Replace the small round black pupils with a tiny centered closed-down movie-projector iris aperture in perspective: a deep ink-red five-sided central opening, surrounded by FIVE delicate, crisp dark cinnabar tapered curved seams that overlap like the blades of a mechanical aperture, contained in the middle approximately 75% of each red iris. Clear enough to identify at this magnification but extremely restrained and fine; seams are painted thinly in red ink directly on the vermilion of the existing iris. Leave a little space between the metal-free arc seams and the original dark ink rim. Keep both irises red and dark, particularly at the upper lash. Preserve the small existing ivory catchlight precisely at the left edge of each iris and the rest of the eye. No symbol outside the iris, no larger iris, no glowing highlights, no extra circles or rings, no text or new features. This is a subtle eye-design change on the exact same crop, all areas surrounding the inner pupils are protected; do not zoom in or shift anything.
```

</details>


## 屋顶样张 v4 · 局部修订与对位

[v4 · 760×950](lin-roof-master-v4.png) · [v4 2× · 1520×1900](lin-roof-master-v4-2x.png) · [对照板](roof-sample-board-v4.png)

以 [v3b 的 2× 母版](lin-roof-master-v3b-2x.png)为底。食指和中指穿进盘的上方空隙，弯过轮辐，在靠近轴心的位置勾住盘。拇指压在正面外沿，腕部从收紧的袖口垂下。盘面保留原有斜角和垂落的片尾。领下两侧用炭墨托出肩线，画面左侧的袖褶从肩部经过肘弯接到腕口。对照板用同样的取景放大 v3b 和 v4 的握盘手。

### 对位检查

用 [检查脚本](check-roof-registration.py) 的 v3 测点函数读取两张 v4 成品。拎盘手取可见肤色区域重心，盘位取轴孔中心。坐标都折算到 760×950，偏差沿用本页上方的画幅归一化公式。盘位按审图意见采用 5% 上限，其余测点上限为 2%。[屋顶原图](../../../../art/lin-roof-master.webp)

| 测点 | 原图 (x, y) | v4 1× (x, y) | 偏差 | v4 2× (x, y) | 偏差 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 头顶 | (292.50, 16.00) | (301.00, 8.00) | 1.400% | (300.75, 8.25) | 1.358% |
| 画面左眼 | (248.28, 190.30) | (250.07, 190.70) | 0.240% | (249.73, 190.68) | 0.196% |
| 画面右眼 | (319.30, 166.26) | (322.28, 169.17) | 0.498% | (322.37, 169.42) | 0.523% |
| 伸出的手 | (582.96, 635.45) | (582.99, 635.09) | 0.038% | (583.00, 635.10) | 0.038% |
| 拎盘手 | (91.65, 726.31) | (97.25, 730.78) | 0.875% | (97.07, 730.86) | 0.859% |
| 胶片盘轴心 | (81.56, 815.37) | (82.81, 815.60) | 0.166% | (83.09, 815.64) | 0.203% |

- 两种尺寸的六个测点均在限值内。最大偏差是 1× 的头顶，沿用 v3b 的位置。拎盘手重心相对 v3b 下移约 5.8 个 1× 像素。
- 与 v3b 逐像素核对，脸、光圈瞳孔、伸出的手、盘轴和垂落片尾一致。沿用原来的发束和朱红、冷青霓虹笔线。2× 霓虹实色线的采样点一致，1× 降采样后接缝附近的实色线最大通道差为 4/255。
- 两张 PNG 均为同裁切的透明 RGBA，非透明像素连成一个主体。透明区 RGB 为零。伸出手与脸的长度比为 1× 的 1.166 和 2× 的 1.087，低于 1.3。

## 第 2 段 · 五姿态定稿

屋顶母版直接沿用获批的 v4，两个尺寸的 PNG 均逐字节一致。原同名 v1 已移至 `lin-roof-master-v1.png` 和 `lin-roof-master-v1-2x.png`，上方的样张记录保留。

| 姿态 | 1× | 2× | 已知瑕疵与取舍 |
| --- | --- | --- | --- |
| 屋顶 | [760×950](lin-roof-master.png) | [1520×1900](lin-roof-master-2x.png) | 沿用 v4 的发冠，比原图高约 8 像素。 |
| 下坠 | [1036×800](lin-dive.png) | [2072×1600](lin-dive-2x.png) | 远眼的部分光圈叶片被刘海和睫毛遮住。 |
| 放映厅 | [760×950](lin-cinema-master.png) | [1520×1900](lin-cinema-master-2x.png) | 握盘手改为两指穿辐、拇指压盘沿，片尾从下方出盘。胶片盘沿用放映厅原图的六辐，细看时与屋顶盘面有差别。出盘后近接缝的一小段齿孔间距略有变化，较小一眼的光圈墨线在 1× 较密。 |
| 选片台 | [818×1040](iris-lin.png) | [1636×2080](iris-lin-2x.png) | 侧脸保留朱红虹膜，窄到被眼睑截去大半的虹膜省略光圈叶片。 |
| 工作台 | [1007×1040](bench-lin.png) | [2014×2080](bench-lin-2x.png) | 原图用台式刀口，重绘后由左手握剪，右手夹持并拉紧片带。下剪位置随动作改动。 |

### 对位结果

脚本对照原图与 1×、2× 成品。两眼取朱红虹膜重心，双手取可见肤色重心，胶片盘取轴孔，选片台取光圈开口。放映厅与选片台沿用去手套前已露出的肤色范围作为测点，以免新露出的手背和手腕影响对位。下坠发束吹到头顶上方，改用发旋末端作为头顶测点。工作台从原图可见入片槽到新图剪刃与胶片接触点量距离，这两处由看图取点，其余从像素测量。左右均按画面方向。2× 折算回 1× 坐标，两个版本的降采样关系也逐像素核对。

偏差为 `100 × hypot(Δx / 宽, Δy / 高)`。各格为 **1× / 2×** 的百分比。全部 60 项测量都在对应限值内。常规锚点最大偏差为选片台头顶的 **1.470%**。工作台的裁切位置改动为 **2.327% / 2.306%**，限值为 **5%**。

| 姿态 | 头顶 | 左眼 | 右眼 | 左手 | 右手 | 道具 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 屋顶 | 1.400 / 1.358 | 0.240 / 0.196 | 0.498 / 0.523 | 0.875 / 0.859 | 0.038 / 0.038 | 0.166 / 0.203 |
| 下坠 | 0.632 / 0.598 | 0.209 / 0.195 | 0.272 / 0.250 | 0.554 / 0.565 | 0.390 / 0.392 | 0.188 / 0.172 |
| 放映厅 | 1.233 / 1.318 | 0.154 / 0.174 | 0.475 / 0.489 | 0.405 / 0.392 | 0.440 / 0.438 | 0.312 / 0.307 |
| 选片台 | 1.470 / 1.381 | 0.206 / 0.216 | 0.236 / 0.230 | 0.159 / 0.179 | 0.479 / 0.494 | 0.308 / 0.307 |
| 工作台 | 0.702 / 0.674 | 0.072 / 0.083 | 0.306 / 0.298 | 1.223 / 1.204 | 0.474 / 0.471 | 2.327 / 2.306 |

在仓库根目录运行 `python -B redesign/R6/lin-art/final/check-final-art.py --local-sources` 可复核坐标、像素差、画幅和透明通道。该选项使用 `_work/` 已存的原图副本。脚本使用 Pillow、NumPy、OpenCV 和 SciPy。[验收脚本](check-final-art.py)

### 全姿态审图后的手部修订

放映厅和选片台的四只手统一为光手，沿用原有的朱红指甲。手指、手背和手腕补上象牙肤色、淡墨阴影与关节线，握盘、夹胶片、拨动和托住光圈的接触点留在原位。局部补画以屋顶和工作台为参照，用工作台手部裁图作为 ImageGen 的画法参考，再将生成的皮肤对位合成到手部蒙版内。

验收脚本从留存的生成稿重建审图前母版，先核对像素摘要，再分别比对 1× 和 2×。四张图在手部蒙版外的 RGBA 差异均为 0，透明通道和抽查的指甲像素完全一致。

| 母版 | 1× 变化像素 | 2× 变化像素 |
| --- | ---: | ---: |
| 放映厅 | 17,516 | 66,468 |
| 选片台 | 22,133 | 85,537 |

放映厅闭眼图从更新后的 1× 母版重新派生，与母版仅在眼区有 2,466 个像素不同。放映厅后发层沿用审图版。五姿态并排板已用更新后的 2× 母版重新合成。

<details>
<summary>手部局部补画的实际提示词</summary>

两次均使用内置 ImageGen。第一张图分别是放映厅、选片台的双手裁图，第二张图均为工作台参考。

```text
Precisely retouch the FIRST attached image, a two-panel close-up sheet of the SAME ink-painted game character's hands. The SECOND image is the style reference, do not copy its poses. Keep the first image's panel layout, framing, size, all finger poses, contact points, red nail shapes, film hardware, film strip, clothing, wrist positions and the outer silhouette exactly aligned to the input. Only remove the black half-finger glove material including any glove bands, rendering the affected areas as the bare skin of those same hands and wrists, all the way to the unchanged cloak cuffs. Keep every thumb and finger in its original place and in front of or behind the same parts of the props. Keep the original visible fingers and fingernails. Blend the newly exposed skin into the existing fingers and forearms, using the same warm ivory color, very light wash shadows on knuckles, and controlled thin dark brown ink lines as the reference. The skin should look flat and subtly paper-textured, no realistic gloss. Only change the glove material to skin. Two panels, both hands bare.
```

</details>

### 后发、闭眼与设定图

| 文件 | 核对结果 | 已知瑕疵与取舍 |
| --- | --- | --- |
| [lin-roof-rear.png](lin-roof-rear.png) | 760×950，仅后发。发冠、两侧发束与母版对位，肩背下方补为连续发束。 | 被遮部位按可见发束的走向补画，屋顶风吹的弧度保留。 |
| [lin-cinema-rear.png](lin-cinema-rear.png) | 760×950，仅后发。长发一直补到底部，叠原位时后发的 Alpha 受母版剪影约束。 | 身体遮住的部分用长而连续的发束衔接。 |
| [lin-roof-eyes-closed.png](lin-roof-eyes-closed.png) | 760×950。左眼区域 1,365 像素、右眼区域 1,456 像素有变化，眼区外逐像素一致，Alpha 不变。 | 眼区包括睫毛和眼褶边缘。 |
| [lin-cinema-eyes-closed.png](lin-cinema-eyes-closed.png) | 760×950。左眼区域 992 像素、右眼区域 1,474 像素有变化，眼区外逐像素一致，Alpha 不变。 | 近眼睫毛较远眼密，沿用睁眼图的侧头视角。 |
| [turnaround.png](turnaround.png) | 1536×1024，透明底，从左到右为正、侧、背。三视图的鞋底基线相差 1 像素。 | 正面和背面的衣摆、盘面角度有手绘差异，可用来参考造型。 |
| [consistency-board.png](consistency-board.png) | 2763×624，底色 `#17171B`，依次是屋顶、下坠、放映厅、选片台、工作台。 | 面板按同高等比排版，角色原始尺寸见母版表。 |

### 第 2 段实际提示词

四张新姿态都用内置 ImageGen，以 `art/` 原图的 RGBA 副本作编辑底图，第二张参考图为 `lin-roof-master-v4-2x.png`，第三张为 `explore/C-roof-2x.png`。各姿态的实际提示词由同一段共用提示和本张补充要求组成，开启透明背景。生成稿小于交付的 2× 画幅，先重采样、对位生成 2×，再降采样导出 1×。屋顶沿用上方的 v4 母版和制作记录，本段只复制文件。并排板由脚本合成。

<details>
<summary>四张重绘共用提示</summary>

```text
Image 1 is the pose and geometry plate to paint over in place. Image 2 is the approved rooftop portrait of the SAME character Lin; follow only its character design, rendering and palette, not its pose. Image 3 reinforces the bold Chinese ink brushwork. Produce exactly one isolated transparent RGBA game sprite, preserving the image-1 viewpoint, crop, pose, empty margins, object/hand contacts and placement of skull crown, individual irises, visible hands and hero prop. Do not reframe, mirror, or transplant the rooftop pose. Paint from scratch in the approved image-2 style: deep black #121116 hooded cloak with broad expressive matte dry-brush fold sweeps and a few irregular warm paper gaps, large calligraphic black hair masses with split-bristle ends, gongbi fine anatomical ink lines on ivory #F2E9D8 skin with one soft ink wash shadow, select strong broken dry-brush vermilion #FA5246 and pale cool cyan #76B6BF edges, no glow. Remove belts, buckles and most hardware; keep choker O-ring, black wired earbud and red wire, exactly two vermilion barrettes in original position, same dark straight bangs and sly expression, red irises with discrete six-bladed aperture pupils where visible. Matte film gear with warm gray ink. No smooth shiny lighting or orange cast, no flat polygonal cel shading, no paper/background pixels, no detached splatter, text, labels or watermark.
```

</details>

<details>
<summary>lin-dive.png 与 2× · 姿态提示</summary>

```text
Landscape 1036×800 plate. Preserve the unusual diagonal dive exactly: boots and tucked bent legs far left, large hair streaming hard upward and back to top left, head far right low, both arms locked around the vertically tilted film reel pressed into chest. Keep crown where the hair meets the skull above the eyes, and the hands and reel hub in the same positions as image 1. Keep left-of-image fingers bent through reel aperture near hub and right-of-image hand bracing the opposite lower rim. 5-spoke film reel and short loose strip. Repaint the windblown hooded cloak and hair with big strokes angled up/back, as the original motion dictates.
```

</details>

<details>
<summary>lin-cinema-master.png 与 2× · 姿态提示</summary>

```text
Portrait 760×950. Retain the downward-left gaze, sitting half-body crop, one hand at about (117,454) holding reel center about (159,560), the other at about (245,687) pinching the trailing film. The upper hand bears the reel's weight: index and middle fingers curl through the upper spoke opening toward hub, thumb braces the near rim, wrist loose. Peel strip from lower edge, pinch film between thumb and finger of lower hand, visible perforations and tension in strip. Film gear stays matte. Preserve both hands, silhouette/pose, head tilt and cut at bottom. Do not paint projector or seating.
```

</details>

<details>
<summary>iris-lin.png 与 2× · 姿态提示</summary>

```text
Portrait 818×1040, left-facing profile mostly in deep ink silhouette. Preserve both visible red eyes including the tiny far eye at the bridge of the nose, closed-mouth small smile and fixed downward glance. Keep dark shape at right, large matte bronze mechanism on left with center at (126,563), open six-blade iris and real mechanical ring, upper fingers anchored around the small top control rotating it, lower palm holding weight from below. Cool cyan and vermilion dry-brush accents clarify outer contour and hands; restrained low-contrast ink washes over the wide dark coat and no shiny brass. Keep the entire left-edge mechanism framing and bottom crop.
```

</details>

<details>
<summary>bench-lin.png 与 2× · 姿态提示</summary>

```text
Portrait 1007×1040. Preserve close image-1 geometry, both red eyes looking down, head at top, hands around (588,843) and (885,738), tabletop film splicer at lower right, same bottom crop. Depict actual film-cutting operation: far-right hand with bent fingers presses/guides perforated film against the small cutting plate, left-of-image hand closes small scissors positioned right above the existing splicer at about (697,917); give two anatomically correct finger loops, pivot, short steel blades aimed at the film. Keep the original small splicer/base as the support and the film strip threading through the blade area. Ivory ungloved hands with vermilion nails and clean finger/film overlap. No lamp or surroundings.
```

</details>

<details>
<summary>lin-cinema-master.png 与 2× · 握盘及出片局部编辑</summary>

参考图（依次）　`_work/r6-ref-cinema-grip.png`、`_work/r6-ref-roof-grip.png`。

```text
Local edit only in image 1, keep the exact crop, aspect, original wrist location, dark fingerless glove, pinky and ring finger, reel angle, outline and center hub. Change only the grip of the index finger (rightmost visible finger) and middle finger immediately left of it: from the knuckles bend them downwards and reach them THROUGH the upper left open sector of the existing film reel; their tips curl inward down behind the spoke next to the hub, so the crossing rim actually occludes them and their distal segments in the hole show below the rim. The opposable thumb on the right braces the front top rim. The second image is a precise example of a load-bearing hold and the same rendering style, not a geometry reference. The reworked hand supports the weight of the heavy reel and must look anatomically correct, finger taper, folded joints in ink, same warm ivory skin, same muted vermilion nails and matte black ink glove. Edit the reel's routing too: erase the film strip from on top of the central reel face. The loose perforated strip should emerge from the bottom back of the reel, maintaining its exact position at the bottom edge of the edit, with film disappearing behind front flange. Keep everything else unchanged, no added props, true alpha.
```

</details>

<details>
<summary>lin-roof-rear.png · 屋顶后发</summary>

参考图（依次）　`final/lin-roof-master-v4-2x.png`、`_work/roof-rear-guide.png`。

```text
Precise hair-layer extraction and illustration, 4:5, transparent. First image is the exact-position accepted rooftop character master, second gives approximate exposed rear hair on the original pose. Draw ONLY the thick, single back section of Lin's black long hair, the curtain descending from the tilted crown behind the ears and body. Keep existing master rear strands and silhouettes over its exact canvas, extending those strands smoothly through the middle where the face, hood, arms and cloak occlude them, as a complete filled, connected hair curtain animation layer. At highest, the hair cap should be the matte back of the head, without bangs, face, ears, forelocks or clips. Hair flows down diagonally left and right and fans out into offset tapered long tails at the bottom, keep the photo framing and original crop. No human silhouette cut as a hole; fill behind torso. No clothing, sleeves, collar, film, face, eyes, accessories, words or border. Use exact heavy opaque ink and charcoal dry brush painting of image 1, occasional broken warm red and cool cyan along outermost hair locks, no light glow. Genuine alpha outside the cohesive hair only.
```

</details>

<details>
<summary>lin-cinema-rear.png · 放映厅后发</summary>

参考图（依次）　`_work/lin-cinema-master-original.png`、`_work/cinema-rear-guide.png`、`final/lin-roof-master-v4-2x.png`。

```text
Precise isolated rear-hair animation layer, portrait 4:5 genuine alpha. Image 1 sets the exact cinema geometry and scale; image 2 locates some of the rear locks where they show around the sides (ignore its bits of clothing); image 3 is the ink rendering master. Draw ONLY Lin's back curtain of very long black hair from behind her tilted head, cascading to the lower edge in the same positions as the two long side silhouettes. Connect the side locks all the way through the body-occluded middle with uninterrupted long black strands and dry pointed tips. Fill in the hidden middle behind the head, shoulders and torso, no body-shaped hole. Keep crown around (372,40) in the 760×950 composition, right-hand outer hair runs near the entire right edge roughly in lower half, narrower stream at left. Matte #121116 large calligraphic shapes, few narrow broken cinnabar and cool cyan edge marks, subtle charcoal wash. No cloth folds, front bangs, barrettes, face, ears, clothes, hands, gear, ambient glow, or text.
```

</details>

<details>
<summary>lin-roof-eyes-closed.png · 屋顶闭眼</summary>

参考图（依次）　`final/lin-roof-master-v4-2x.png`。

```text
Precision in-place eye asset edit of this exact rooftop illustration. Output the same full 4:5 composition, exact same crop, every detail unchanged except the two eyes in the reference. Close both eyes gently into two natural anatomically accurate inked lids with fine black upper lashes and subtle folds, preserve the angle of each eye and corners, preserve both eyebrows and all bangs overlapping the eyes, retain expression and face shadows. Fill the former sclera and red iris with the same soft ivory wash, no eyelashes outside the original eye area. Pose, hair, nose, mouth, hue, paper grain, background and all remaining pixels stay untouched. Transparent PNG.
```

</details>

<details>
<summary>lin-cinema-eyes-closed.png · 放映厅闭眼</summary>

参考图（依次）　`_work/r6-ref-cinema-face.png`。

```text
Edit only the two eyes in this exact crop, matching the existing image and crop to the pixel. Close both eyes gently as natural eyelid arcs with delicate ink lashes, preserving each eye's visible axis and corners, brows, bangs and overlapping hair unchanged. Color the former eye openings with the surrounding ivory skin wash. Preserve nose, lips, face edges, choker, shadows, paper texture and all surrounding illustration. Same peaceful downward gaze with closed lids, fine gongbi drawing. No makeup changes, text, or additions. Clean genuine alpha where the crop already has transparency.
```

</details>

<details>
<summary>turnaround.png · 三视图</summary>

参考图（依次）　`final/lin-roof-master-v4-2x.png`、`explore/C-roof-2x.png`。

```text
Transparent production model sheet of exactly ONE adult character, Lin, shown three times at identical height and anatomy: left panel dead-front, middle panel true 90-degree profile facing left, right panel dead-back. Equal panels and feet aligned on one baseline, all 3 complete full-body views, no written labels or trim lines. First reference is the APPROVED character and rendering master; use its slit-like dark bangs, slim face, two vermilion barrettes on her left temple, black earbud and cinnabar lead, aperture red eyes, choker O-ring, heavy sweeping black hooded long coat and muted 5-spoke film reel with loose perforated film; second reference is guidance for bold brushwork only. Design a practical coherent coat from all three angles and carry reel low in the character's right hand (knuckles bending through spokes to support its mass); no random straps/hardware. Quiet neutral standing posture, roughly 7 heads high, uncomplicated dark trousers and matte ankle boots. Chinese ink on invisible ivory paper: very deep #121116 coat and hair, broad matte wet-black forms with rough pale dry bristle gaps, mostly vertical long straight hair to the hips with split brush ends, selective broken thin lines of cinnabar #FA5246 and cold cyan #76B6BF along contour and cloth, fine gongbi warm ivory drawing of faces and hands, no orange lighting, no cel-vector folds, no glow. Clean real alpha enclosing each silhouette separately. Landscape aspect 3:2.
```

</details>
