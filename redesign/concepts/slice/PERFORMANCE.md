# 第二轮切片帧率自测

2026-12-02 在 Windows 上用 Playwright CLI 0.1.19 驱动 Edge 158。处理器为 Intel Core i7-14700K，WebGL 适配器为 ANGLE / NVIDIA GeForce RTX 3070 / Direct3D 11。以 `file:` 打开切片，浏览器会话设为离线。

## 帧时间

沿用第一轮的方法。先走过关键位置，让着色器和纹理预热，然后从屋顶开始，由 `requestAnimationFrame` 在五秒内等速滚到银幕。桌面走 9000 px，手机视口走 8440 px。每组测三轮。平均 fps 取 rAF 间隔数除以累计时间，另记各轮 P95、最大间隔和 Long Animation Frames。

| 设置 | WebGL 缓冲 | 三轮平均 fps | P95 | 最慢间隔 | >25 ms / LoAF |
| --- | --- | --- | --- | --- | --- |
| 桌面高档，1440 × 900，DPR 1 | 1338 × 836 | 60.0、60.0、60.0 | 16.8 ms | 16.9 ms | 0 / 0 |
| 桌面低档，1440 × 900，DPR 1 | 692 × 433 | 60.0、60.0、60.0 | 16.8 ms | 16.9 ms | 0 / 0 |
| 手机中档，390 × 844，DPR 2 | 335 × 725 | 60.0、60.0、60.0 | 16.8 ms | 16.9 ms | 0 / 0 |
| 手机中档，390 × 844，DPR 2，CPU 四倍限速 | 335 × 725 | 60.0、60.0、60.0 | 16.8 ms | 18.0 ms | 0 / 0 |

全程每轮向渲染器提交 301–302 帧。桌面高档通过 60 fps 和 P95 ≤ 20 ms 的目标，手机模拟中档通过 P95 ≤ 33.4 ms 的目标。手机会话模拟了视口、DPR、触屏和 CPU 限速，图形仍由桌面 RTX 3070 渲染。手机 GPU 性能与长期功耗需用真机验证。

## GPU 与画质

- 高档画布上限 1.12 MP，四次取样叠加辉光，完整色差、拖影和粒子。
- 中档上限 0.42 MP，半数辉光采样、约半量的雨和影尘。手机机位另缩短横滚。
- 低档上限 0.30 MP，省去辉光与色差的额外采样，减少雨量，关闭投影尘埃。保留同一条实际三维路径。
- 自动档默认桌面高档、手机中档，连续较慢时向下降档。系统减弱动态以静止机位响应屋顶和放映厅灯牌。
- 井格、导轨和灯条用实例绘制。离开某段的可见范围后，跳过其布景和粒子绘制。场景复用同一渲染目标，后期只走一遍全屏通道。页面隐藏时暂停帧循环和视频。

## 交互验证

| 检查 | 结果 |
| --- | --- |
| 本地打开与画布 | WebGL 2 正常，画布一张，JavaScript、着色器错误及外部资源请求为零。 |
| 路径与片头 | 自动片头可跳过、重看。导览可用滚轮中断。反向滚动时楼层 HUD 从 10 回到 18，摄影机回到上一段。 |
| 银幕 | 文件在启动播放前未请求。720 × 404 的 6 秒视频完成 72 帧，零丢帧。帧间画面变化已在 WebGL 银幕上核对。返回屋顶暂停播放。 |
| 窄屏 | 320 和 390 px 下无水平溢出，播放按钮在视口内。 |
| 降级 | 手动画质切换和系统减弱动态可用。模拟 WebGL 2 不可用时，静态布景与浏览器原生播放器可用。 |

## 复跑

双击 [index.html](index.html)，选定画质，先滚过一遍舞台，再回到屋顶。用 1440 × 900 或 390 × 844、DPR 2 检查。手机压力轮在 DevTools 选 CPU 四倍限速。每组运行三次，并可用 Performance 面板查看 Frames 轨道。 [Chrome Performance](https://developer.chrome.com/docs/devtools/performance/reference/#throttle-cpu) · [长动画帧](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing)

```js
scrollTo(0, 0)
setTimeout(() => {
  const end = MOMOWANG_SLICE.status().distance
  const gaps = []
  let start
  let previous
  function tick(now) {
    start ??= now
    if (previous !== undefined) gaps.push(now - previous)
    previous = now
    const p = Math.min(1, (now - start) / 5000)
    scrollTo(0, Math.round(end * p))
    if (p < 1) return requestAnimationFrame(tick)
    const sorted = [...gaps].sort((a, b) => a - b)
    console.table({
      fps: 1000 * sorted.length / sorted.reduce((sum, ms) => sum + ms, 0),
      p95Ms: sorted[Math.ceil(sorted.length * 0.95) - 1],
      maxMs: sorted.at(-1),
      over25Ms: sorted.filter(ms => ms > 25).length
    })
  }
  requestAnimationFrame(tick)
}, 300)
```

## 第三轮帧率复测

2026-12-02 在同一台 Windows 桌面上复测。用 Playwright CLI 0.1.19 驱动无头 Edge 158，CPU 为 Intel Core i7-14700K，WebGL 由 RTX 3070 经 ANGLE / Direct3D 11 渲染。以 `file:` 离线打开 [第三轮切片](index.html)。

沿用第二轮的预热、三次取样、rAF 间隔和 Long Animation Frame 计数方法。先在屋顶、井道、镜筒、光束和银幕机位预热，再回到屋顶点击「跟随凛下行」。第三轮记录自动路线从触发到落座的全程，另取前五秒与第二轮比较。每轮测量期间不抓取截图，银幕预览保持未播放。

| 设置 | WebGL 缓冲 | 全程三轮平均 fps | 全程 P95 | 全程最慢间隔 | >25 ms / LoAF |
| --- | --- | --- | --- | --- | --- |
| 桌面高档，1440 × 900，DPR 1 | 1338 × 836 | 60.00、60.00、60.00 | 16.8 ms | 19.7 ms | 0 / 0 |
| 手机中档，390 × 844，DPR 2，触屏 | 335 × 725 | 59.98、60.00、60.00 | 16.8 ms | 19.1 ms | 0 / 0 |
| 手机中档，390 × 844，DPR 2，触屏，CPU 四倍限速 | 335 × 725 | 60.00、60.00、60.00 | 16.8 ms | 17.4 ms | 0 / 0 |

每轮记录 404–405 个 rAF 间隔。三组测试的前五秒均为 60.00 fps。桌面高档达到 60 fps、P95 ≤ 20 ms 的目标，手机模拟中档达到 P95 ≤ 33.4 ms 的目标。手机视口、DPR、触屏和 CPU 限速来自浏览器模拟。手机实机 GPU 性能和长时间运行时的功耗仍待验证。

### 第三轮画质开销

继续使用单个 WebGL 画布和一次全屏后期通道，画质上限沿用 1.12、0.42、0.30 MP。投影采样增加一张同尺寸深度贴图。高、中、低档分别沿视线取样 6、4、3 次，光束未出现时跳过体积光采样。高档绘制 420 个投影尘粒，中档 175 个，低档关闭投影尘粒。镜筒出口复用同一个场景内的银幕与坐席。页面隐藏时挂起运镜和视频。

### 第三轮交互回归

| 检查 | 实测结果 |
| --- | --- |
| 原生滚动 | 20–22 px 小幅滚动停留在屋顶或银幕前。大幅滚动触发完整运镜，期间再快速前后滚动和按方向键，仍按既定顺序在 6.75 秒落座。 |
| 反向和键盘 | 向上滚动和上方向键约 4.88–4.90 秒回到屋顶。「跟随凛下行」和空格约 6.73–6.75 秒抵达银幕。底栏从 01 / 06 跟随至 06 / 06。 |
| 透明图层比例 | 检查 58 个透明平面，几何尺寸与源贴图比例的最大相对误差为 1.11 × 10⁻¹⁶。1440、390 和 320 px 检查了凛的脸部、操作台和画面边界。 |
| 触屏和画质 | 390 px 触屏上推触发中档自动运镜。低档使用 261 × 565 缓冲，能切回中档。 |
| 减弱动态和回退 | 系统开启减弱动态时，键盘及触屏滑动直接切换静态停留点。禁用 WebGL 2 也可看静态布景并播放原生视频。 |
| 离线放映 | 浏览器无外部网络请求、JavaScript 错误或着色器错误。720 × 404、6 秒预览在点击后加载，播放时推动银幕画面。并行抓图的两轮观察到 0–3 帧丢失。单独播放和重播各完成 72 帧，均无丢帧。 |

复跑时先选画质，走一遍完整路线并倒回屋顶，等镜头编号回到 01 后再运行以下控制台代码。手机压力轮用 390 × 844、DPR 2 和 CPU 四倍限速。 [Chrome Performance 的 CPU 限速](https://developer.chrome.com/docs/devtools/performance/reference/#throttle-cpu)

```js
const gaps = []
const started = performance.now()
const status = MOMOWANG_SLICE.status
let previous
function sample(now) {
  if (previous !== undefined) gaps.push(now - previous)
  previous = now
  if (status().moving) {
    requestAnimationFrame(sample)
    return
  }
  const sorted = [...gaps].sort((a, b) => a - b)
  console.table({
    seconds: (now - started) / 1000,
    fps: 1000 * gaps.length / gaps.reduce((sum, ms) => sum + ms, 0),
    p95Ms: sorted[Math.ceil(sorted.length * 0.95) - 1],
    maxMs: sorted.at(-1),
    over25Ms: gaps.filter(ms => ms > 25).length,
    loaf: performance.getEntriesByType("long-animation-frame")
      .filter(entry => entry.startTime >= started && entry.startTime <= now).length
  })
}
document.getElementById("follow").click()
requestAnimationFrame(sample)
```
