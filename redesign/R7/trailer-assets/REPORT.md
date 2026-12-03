# 《魔女弹珠》宣传片第二版素材

## 配乐

采用 **Midnight Multiball 第 2 版**。它的两次推进、低频收束和片尾重击最接近简报的剪辑节奏。第一段的变化较轻，可以在第一拍点叠加紫金冲击波强化画面。全曲 33.20 秒，保持原速，无剪接。

- [MP3 原下载文件](music/midnight-multiball-b.mp3)
- [剪辑用 WAV](music/midnight-multiball-b.wav)，由同一份 MP3 解码为 24-bit PCM。

### 入选曲剪辑时间

时间以文件起点为零。使用 FFmpeg 9.0.2 解码全频及 150 Hz 低通音频，对 10 ms 窗的低频起音做自相关估算，得到 **179.65 BPM**。Suno 节拍网格为 **179.4 BPM，4/4**。下表把波形可定位的瞬态与供剪辑试切的落点分别标出。

| 事件 | 时间（秒） | 剪辑说明 |
| --- | ---: | --- |
| 开场起音 | 0.00 | 声音从文件起点进入。 |
| 第一拍 | 0.17 | 低频起音峰值，与 Suno 首个小节重拍 0.176 秒吻合。 |
| 第一次推进 | 8.26 | Suno 网格的段落内重拍。听感变化约 8.50 秒，波形上没有单一强突变，建议以 8.26 秒试切。 |
| 刹车 | 15.80–16.85 | 15.80 秒附近开始明显收低频，16.85 秒为 Suno 听感估计的刹车尾。 |
| 第二次推进 | 17.32 | Suno 听感约 17.00 秒恢复推进，17.32 秒有可对齐的低频起音，适合触发第二波爆炸。 |
| 标题重击 | 31.90 | Suno 听感标记。FFmpeg 在约 31.81–32.06 秒测到该段低频能量抬升。 |
| 余音结束 | 33.20 | 文件终点。 |

[FFmpeg 命令文档](https://ffmpeg.org/ffmpeg.html) · [FFmpeg 滤镜文档](https://ffmpeg.org/ffmpeg-filters.html)

### 四首候选

BPM 和首个小节重拍取自 Suno 节拍网格。未入选曲的两次爆发、刹车和标题击均为 Suno 听感估计。按授权下载入选曲，使用 1 个下载额度。

| 候选 | 时长 | BPM | 首个小节重拍 | 第一次推进 | 刹车 | 第二次推进 | 标题击 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Midnight Multiball 1](https://suno.com/song/4916668c-aa8c-4cd6-9914-45efec3a600f) | 33.60 | 192.5 | 0.174 | 约 6.25 | 18.00–19.40 | 约 23.25 | 约 30.00 |
| [Midnight Multiball 2](https://suno.com/song/3806f549-f35a-447a-b5c1-766e9e75cfd9) · 入选 | 33.20 | 179.4 | 0.176 | 约 8.50 | 15.55–16.85 | 约 17.00 | 约 31.90 |
| [Witch Tilt 1](https://suno.com/song/de0152c8-cb0a-445d-99b4-c5301e4ad3f0) | 33.20 | 179.9 | 0.000 | 约 1.88 | 15.80–17.30 | 约 17.30 | 约 31.15 |
| [Witch Tilt 2](https://suno.com/song/82b732ea-df8c-4569-a035-cbfec633f2d9) · 备选 | 33.60 | 174.5 | 0.368 | 约 6.18 | 16.80–17.30 | 约 17.30 | 约 28.05 |

Midnight Multiball 两版均被 Suno 标为器乐、无嗓音。Witch Tilt 两版带人声质感，Suno 听取分析未检出可辨歌词。Witch Tilt 第 2 版符合速度要求，首段提前、刹车较短。

### Suno 原始风格提示词

**Midnight Multiball 1、2**

> 32–35 second instrumental trailer cue, 174 BPM, playful anime game energy. At 0s huge impact, 2–8s accelerating drum build, at 8s first full drop, 16–18s comic brake with a dry pinball ping and rhythmic gap, at 18s even bigger second drop, 30s final title slam and short ringing tail. One compact arc. No words or lyrics, optional wordless ah choir. J-core and gothic orchestral EDM, double kicks, harpsichord runs, huge wordless choir, pinball chiptune.

**Witch Tilt 1、2**

> 32–35 second instrumental trailer cue, 174 BPM, playful anime game energy. At 0s huge impact, 2–8s accelerating drum build, at 8s first full drop, 16–18s comic brake with a dry pinball ping and rhythmic gap, at 18s even bigger second drop, 30s final title slam and short ringing tail. One compact arc. No words or lyrics, optional wordless ah choir. Anime orchestral hard dance, celesta and staccato strings, arcade ricochets, distorted kick and supersaws, wordless choir.

## 图像

主视觉和特效的剪辑版为 1920×1080，三张头像为 1024×1024。生成原图保存在 `images/raw/`，横图原生尺寸为 1672×941，头像原生尺寸为 1254×1254。主视觉参考游戏封面，布丁与乌梅参考衣柜截图。头像用深紫底，特效用黑底。特效可在剪辑软件里用「滤色」叠加，先切入 `onset`，再接同色的 `full`。

| 剪辑版 | PNG 原图 | 画面 | 剪辑用途 |
| --- | --- | --- | --- |
| [key-art-left.webp](images/key-art-left.webp) | [原图](images/raw/key-art-left.png) | 白茶与弹珠台在左，右侧留白 | 片尾标题靠右排版 |
| [key-art-right.webp](images/key-art-right.webp) | [原图](images/raw/key-art-right.png) | 白茶与弹珠台在右，左侧留白 | 片尾标题靠左排版 |
| [fx-magic-onset.webp](images/fx-magic-onset.webp) | [原图](images/raw/fx-magic-onset.png) | 金紫冲击波，星环在中心点亮 | 施法起爆 |
| [fx-magic-full.webp](images/fx-magic-full.webp) | [原图](images/raw/fx-magic-full.png) | 金紫法阵扩散，星屑和亮线铺开 | 第一次爆发的满屏叠加 |
| [fx-ice-onset.webp](images/fx-ice-onset.webp) | [原图](images/raw/fx-ice-onset.png) | 冷青色冰晶从中心碎开 | 冰爆起手 |
| [fx-ice-full.webp](images/fx-ice-full.webp) | [原图](images/raw/fx-ice-full.png) | 青白冰棱飞向画幅边缘 | 冰爆全屏叠加 |
| [fx-fire-onset.webp](images/fx-fire-onset.webp) | [原图](images/raw/fx-fire-onset.png) | 橙红火核与收拢的火舌 | 热爆起手 |
| [fx-fire-full.webp](images/fx-fire-full.webp) | [原图](images/raw/fx-fire-full.png) | 高亮火核、火舌和余烬向外翻卷 | 热爆全屏叠加 |
| [fx-lightning-onset.webp](images/fx-lightning-onset.webp) | [原图](images/raw/fx-lightning-onset.png) | 中心白紫电光与少量分叉 | 闪电起手 |
| [fx-lightning-full.webp](images/fx-lightning-full.webp) | [原图](images/raw/fx-lightning-full.png) | 白紫闪电链分叉延伸至四周 | 闪电全屏叠加 |
| [reaction-baicha.webp](images/reaction-baicha.webp) | [原图](images/raw/reaction-baicha.png) | 白茶惊讶，银白长发和金月黑帽 | 惊讶弹窗 |
| [reaction-buding.webp](images/reaction-buding.webp) | [原图](images/raw/reaction-buding.png) | 布丁兴奋，栗色辫子和绿白魔女帽 | 连击或奖励弹窗 |
| [reaction-wumei.webp](images/reaction-wumei.webp) | [原图](images/raw/reaction-wumei.png) | 乌梅得意，黑红魔女帽和侧笑 | 得分或反转弹窗 |
