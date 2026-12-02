# 原型自测

2026-12-02，Windows 本机，Intel Core i7-14700K、NVIDIA GeForce RTX 3070。Playwright CLI 0.1.19 驱动 Edge 158 无头会话，WebGL 检测到 ANGLE / RTX 3070 / Direct3D 11。原型以 `file:` 打开，测试会话设为离线。 [Playwright CLI 版本](https://github.com/microsoft/playwright-cli/releases/tag/v0.1.19)

## 卷轴帧率

屋顶开场资源解码后，由 `requestAnimationFrame` 在 5 秒内等速滚到选片台，穿过屋顶、电梯井和放映厅。桌面约 2775 px，手机约 2289 px。每组跑三次，记录相邻回调间隔，平均 fps 用间隔数除以累计时间。另记超过 25 ms 的间隔、Long Animation Frames 和着色器绘制次数。CPU 限速通过 Chrome DevTools Protocol。桌面场景画布在高档为 1017 × 589。 [LoAF 测量口径](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing)

| 设置 | 三轮平均 fps | P95 帧间隔 | 最慢帧间隔 | >25 ms 总数 | LoAF 总数 |
| --- | --- | --- | --- | --- | --- |
| 桌面高，1440 × 900，DPR 1 | 60.0、60.0、60.0 | 16.8 ms | 16.9 ms | 0 | 0 |
| 桌面低，1440 × 900，DPR 1 | 60.0、60.0、60.0 | 16.8 ms | 16.9 ms | 0 | 0 |
| 手机中，390 × 844，DPR 2 | 60.0、60.0、60.0 | 16.8 ms | 17.0 ms | 0 | 0 |
| 手机中，390 × 844，DPR 2，CPU 四倍限速 | 60.0、60.0、59.8 | 16.8 ms | 33.3 ms | 1 | 0 |

桌面高档每轮绘制 154–162 次，手机中档每轮 145 次，到选片台时画布均已卸载。低档绘制次数为零。首轮压力测试有一次 466.7 ms 间隔。改为只在布局变化时测量镜头边界，并让相邻场景复用同尺寸的画布缓冲后，按同一方法复测，压力组最慢一次间隔为 33.3 ms。

这些数值对应上述桌面硬件和浏览器。手机测试模拟了视口、DPR、触屏与 CPU 限速，图形仍由桌面显卡计算。移动 GPU、刷新率和长时功耗需在真机验收。

## 离线与资源

- 屋顶桌面的 AVIF 底图和透明人物合计 240,097 B。使用两张小尺寸文件时合计 75,699 B。响应式 `srcset` 根据浏览器和 DPR 选择文件，两幅大尺寸 WebP 组合约 285 KB。
- HTML、CSS、站内 JS 与本地 GSAP 发行文件合计约 77 KB gzip 等效体积。此处以本地文件压缩估算服务器交付体积。
- 点「播放预览」之前，MP4 请求为零。点击后实际播放 6 秒、720 × 404、12 fps 的无声分镜。Edge 的 `getVideoPlaybackQuality()` 记录 72 帧、丢帧 0。切到选片台后卸载播放器，保留银幕静帧。
- 离线交互会话的外部资源请求与 JavaScript 页面异常均为零。浏览器缩窄到 320 和 390 px 时文档宽度等于视口宽度，详情关闭按钮在视口内。

## 功能回归

| 检查 | 结果 |
| --- | --- |
| 作品数据 | 首批六件，计数八件，加载后展示八件。网站筛选显示一件；弹层关闭后筛选仍在。 |
| 详情和键盘 | Enter 能打开灯箱，方向键和上一张切换两项媒体，Esc 归还入口焦点。直达隐藏批次中的作品也能打开，错误的作品地址显示提示并回到选片台。 |
| 300 条数据 | 在独立测试页临时追加 292 条，不写回作品文件。首批 DOM 六张，追加后 12 张，新类别出现并返回正确的 292 条计数。 |
| 动效降级 | 模拟 WebGL 不可用时自动落到低档，选片仍可用。系统减弱动态关闭卷轴过场和画布，页头可手动关闭动效。 |

## 复跑帧率

1. 在约 60 Hz 的浏览器窗口打开 `prototype/index.html`，启用动效，将画质设为高或中。桌面调到 1440 × 900，手机实验用 390 × 844、DPR 2。
2. 浏览一次屋顶、井道和放映厅，让图层完成解码。回到顶部，等待窗口稳定。用 DevTools Performance 重录，手机压力轮设 CPU 4× slowdown。
3. 在页面控制台粘贴下方代码，每组跑三遍。用 Performance 的 Frames 轨道核对绘制，窗口需保持前台。 [Chrome CPU 限速设置](https://developer.chrome.com/docs/devtools/performance/reference/#throttle-cpu)

```js
scrollTo(0, 0)
setTimeout(() => {
  const end = document.querySelector("#works").getBoundingClientRect().top + scrollY
    - document.querySelector(".site-header").offsetHeight
  const differences = []
  let start
  let previous
  function sample(now) {
    start ??= now
    if (previous !== undefined) differences.push(now - previous)
    previous = now
    const p = Math.min(1, (now - start) / 5000)
    scrollTo(0, Math.round(end * p))
    if (p < 1) return requestAnimationFrame(sample)
    const sorted = [...differences].sort((a, b) => a - b)
    console.table({
      averageFps: 1000 * sorted.length / sorted.reduce((total, ms) => total + ms, 0),
      p95Ms: sorted[Math.ceil(sorted.length * 0.95) - 1],
      maxMs: sorted.at(-1),
      over25Ms: sorted.filter(ms => ms > 25).length
    })
  }
  requestAnimationFrame(sample)
}, 300)
```

