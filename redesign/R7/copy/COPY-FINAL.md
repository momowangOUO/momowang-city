# 第七轮全站文案定稿 · 第三版（魔魔王 · 午夜放映室）

> 说明：本版根据 [BRIEF-v3.md](BRIEF-v3.md) 与 [INTERVIEW-ANSWERS.md](INTERVIEW-ANSWERS.md) 完成去尴尬重写，第二版已归档至 [COPY-FINAL-v2.md](COPY-FINAL-v2.md)，第一版见 [COPY-FINAL-v1.md](COPY-FINAL-v1.md)。每处仅保留唯一最终稿，无占位、无未确认事实，可直接落地。

## 一、定位与口吻

- **定位**：魔魔王的个人作品站「午夜放映室」——在大厂做游戏策划，也持续做独立游戏与互动网站，接受远程项目合作。
- **口吻**：像一个做得不错的人在作品集里平静地介绍自己：短句、具体、带一点幽默，不演戏、不自夸、不喊口号、不在故事里先设门槛；整站只保留「放映厅 / 片库 / 场刊」等区名，正文直接说人话；按钮动词在前 ≤ 6 字，兼容 360 px 竖屏。

| 概念 | 统一叫法 | 替代旧叫法 | 使用位置 |
| --- | --- | --- | --- |
| 四站导航 | 屋顶 / 放映厅 / 片库 / 关于 | 放映员（原第四站） | 顶部导航、转站读屏 |
| 放映区 / 作品区 | 作品放映 / 片库（`SELECTED WORKS`） | 今夜主映 / `FILM LIBRARY` | 放映厅梁上、片库顶栏 |
| 作品详情 / 关闭 | 作品场刊 / 关闭 × | 检片终端 / 退片 × | 作品详情弹层 |
| 列表展开 / 见底 | 展开更多 ＋ / 已显示全部作品 | 再上一卷 ＋ / 片库见底了 | 片库底栏 |
| 合作状态 / 入口 | 接受远程合作 / 写信给我 / GitHub ↗ | 接案中 / 后门 · GitHub ↗ | 关于页与场刊底部 |

---

## 二、第一屏（屋顶）

- **标题**（`#hero-name`，3 字）：`魔魔王`
- **英文小标**（`.film-credit`，23 字符）：`MIDNIGHT SCREENING ROOM`
- **副标题**（`.roof-note` 第一行，14 汉字 / 18 字符）：`游戏策划 · 独立游戏 · 互动网站`
- **一句话**（`.roof-note small` 第二行，15 字）：`进来逛逛作品，也欢迎找我合作。`
- **主按钮**（`#follow`，4 字）：`进放映厅 ↓`
- **主按钮读屏**（`#follow[aria-label]`）：`进放映厅，看作品宣传片`

---

## 三、`<title>`、meta description、分享用描述

- **`<title>`**（20 字）：
  `魔魔王 · 午夜放映室｜游戏策划个人作品站`
- **`meta[name="description"]`**（76 字符）：
  `魔魔王的个人作品站。在大厂做游戏策划，也自己做独立游戏与互动网站，收录《笔较能打》《黑哨 RIGGED REF》《魔女弹珠》《午夜街区》，欢迎远程合作。`
- **分享用描述**（微信链接卡片 / Open Graph）：
  - `og:title`（11 字）：`魔魔王 · 个人作品站`
  - `og:description`（38 字）：`游戏策划的个人作品站，收录《笔较能打》等四件能玩能逛的作品，也接受远程合作。`

---

## 四、关于页（`#about`）

- **标题**（`#about-name`，5 字）：`关于魔魔王`
- **状态标记**（`.commission-status`，6 字）：`接受远程合作`

### 1. 桌面长版（230 字，4 段）

> 我是魔魔王，在大厂做游戏策划。
>
> 我也一直自己做游戏。点子多了，光写在文档里不过瘾，就自己动手做出来：一个画什么就拿什么打的蜡笔动作游戏，一个让你当黑哨裁判的拳击游戏，一个在微信上的弹珠构筑小游戏。规则、画面和交互，基本都自己来。
>
> 我做过心理学研究，所以设计时总在想两件事：玩家第一眼会被什么抓住，三秒之后又为什么还不想走。这个网站也是照这个思路做的——比起一份简历，我更想让你直接逛进来、玩起来。
>
> 如果你手上有一个有意思的游戏或互动项目，想找人一起做出来，写信给我。

### 2. 手机短版（87 字，3 段）

> 我是魔魔王，在大厂做游戏策划，也一直自己做游戏和互动网站。
>
> 做过心理学研究，所以总在琢磨：玩家第一眼会被什么抓住，三秒后为什么不想走。
>
> 手头有想做的游戏或互动项目，欢迎写信找我。

### 3. 可接方向（5 项）

1. `玩法与系统策划`
2. `视觉与 UI 设计`
3. `互动网页与专题站`
4. `小游戏与 Demo 制作`
5. `长期项目顾问`

### 4. 合作按钮、邮箱与下方小字

- **主按钮**（`#commission-link`，4 字，动词在前）：
  - `href`：`mailto:andylee7758258@gmail.com`
  - 可见文字：`写信给我`
  - `aria-label`：`写信给我，发送邮件至 andylee7758258@gmail.com`
- **次按钮**（`.contact-key`）：
  - `href`：`https://github.com/momowangOUO`
  - 可见文字：`GitHub ↗`
  - `aria-label`：`GitHub，访问魔魔王的主页`
- **明文邮箱**（`.contact-email`，放在按钮下方，方便直接选中复制）：
  - 可见文字：`andylee7758258@gmail.com`
  - （若前端补充一键复制提示：`已复制邮箱`）
- **按钮下方小字**（`.about-cta-note`，平和交代前提，37 字符）：
  `远程合作为主 · 欢迎带着想法和预算范围来聊 · 换皮和套模板的项目暂不接`

---

## 五、放映厅（`#screening`）

> 默认首映改为 **`bijiaonengda`（《笔较能打》）**：将 `data/works.js` 中的 `MOMOWANG_FEATURED_ID` 改为 `"bijiaonengda"`，并把《笔较能打》排在 `MOMOWANG_WORKS` 第 1 位，使放映清单第 `1 / 2` 部默认为《笔较能打》，第 `2 / 2` 部为《黑哨 RIGGED REF》。

- **梁上标题**（`#hall-name`，4 字）：`作品放映`
- **换片与播放控件**（均 ≤ 6 字、动词在前）：
  - 上一部按钮（`#film-prev`）：图标 `←`（若宽版加字用 `上一部`，3 字）；`aria-label`：`上一部作品`
  - 下一部按钮（`#film-next`）：图标 `→`（若宽版加字用 `下一部`，3 字）；`aria-label`：`下一部作品`
  - 换片区容器（`.film-selector`）：`aria-label`：`切换放映影片`
  - 播放键（`#film-toggle`）：`播放 ▶` / `暂停 Ⅱ` / `继续 ▶`
  - 进度条（`#film-seek`）：`aria-label`：`播放进度`
  - 全屏键（`#film-fullscreen`）：图标 `⛶`；`aria-label`：`全屏播放`
  - 去片库按钮（`.film-footer a[href="#works"]`）：`去片库 →`（3 字）；`aria-label`：`去片库，浏览全部作品`
- **正在放映的提示**：
  - 片名灯牌（`#now-showing`）：`{作品名}`（不拼前缀，防止 360 px 手机折行）
  - 位置与状态小字（`#film-position`）：`正在放映 · {当前序号} / {总数}`（默认首屏显示 `正在放映 · 1 / 2`）
  - 时间读数（`#film-time`）：`{当前时间} / {总时长}`，`aria-label`：`播放时间`
- **读屏状态文字**（`#film-status` 与 `<video>`）：
  - 切片后：`已切到第 {当前序号} / {总数} 部：《{作品名}》`
  - 自动播放被拦：`未能自动播放，请按播放键开始。`
  - 无法全屏：`当前浏览器暂不支持全屏播放。`
  - 完整片载入失败降级节选：`完整版暂无法载入，已切换为节选。`
  - 播放结束（若停在片尾）：`《{作品名}》已播完，可重播或切下一部。`
  - `#film[aria-label]`：`作品完整宣传片`

---

## 六、片库（`#works`）

- **区名**：
  - 主标题（`.catalog-name h2`）：`片库`（2 字）
  - 英文小标（`.catalog-name > span`）：`SELECTED WORKS`（14 字符）
  - 区域读屏标签（`#works[aria-label]`）：`作品片库`
  - 计数（`.catalog-count`）：`{两位数字} 件作品`（如 `04 件作品`）
  - 列表容器读屏（`.catalog-grid[aria-label]`）：`作品列表`
- **筛选**：
  - 筛选组读屏（`.catalog-filters[aria-label]`）：`按类型筛选作品`
  - 筛选按钮：`全部` / `游戏` / `网站`
  - 筛选结果读屏（`.catalog-sr`）：`{全部作品或分类}，共 {总数} 件，当前显示 {可见数} 件。`
  - 空状态（`.catalog-empty`）：`这个分类暂时没有作品。`
- **加载更多**：
  - 按钮（`.catalog-more`）：`展开更多 ＋`（4 字，动词在前）；`aria-label`：`展开更多作品`
- **见底提示**：
  - `.catalog-end`：`已显示全部作品`（7 字）
- **每件作品物件上显示的字（《笔较能打》排第 1 位）**：
  - 统一版式：`{作品名}` / `{片头语}` / `{分类} · {年份}` / `↗`，卡片 `aria-label` 为 `查看《{作品名}》详情`。
  - 四件作品外显一览：
    1. **笔较能打** · `画什么，就拿什么打。` · `游戏 · 2026`
    2. **黑哨 RIGGED REF** · `你当裁判，帮外卖员吹八场黑哨。` · `游戏 · 2026`
    3. **魔女弹珠** · `三颗弹珠闯关，过关进店改球台。` · `游戏 · 2026`
    4. **午夜街区** · `顺着一条插画街，逛完六个站点。` · `网站 · 2026`

---

## 七、作品页（场刊 `#work-detail`）

### 通用场刊界面与结尾入口文案

- **场刊顶栏标牌**（`.inspection-label`）：`作品场刊`（4 字）
- **关闭按钮**（`.inspection-close`）：`关闭 ×`（2 字）；`aria-label`：`关闭作品场刊`
- **跳放映厅按钮**（`.program-screening`，仅带宣传片的作品显示）：`看完整预告 ▶`（5 字，动词在前）；`aria-label`：`去放映厅看完整宣传片`
- **图片放大弹层**：打开按钮 `aria-label` 为 `查看大图：{图片说明或作品名}`；弹层 `aria-label` 为 `大图预览`；返回按钮 `返回场刊 ×`；翻页 `aria-label` 为 `上一张` / `下一张`
- **结尾链接区**（`.inspection-links`）：
  - 已有外链按钮保留原名称加箭头：`魔搭试玩 ↗`、`创作手记 ↗`、`B 站宣传片 ↗`、`访问原站 ↗`
  - 暂无公开入口说明（`.inspection-soon`，用于《魔女弹珠》等 `links: []` 作品）：`即将上线，敬请期待`（9 字）
  - 合作入口（`.program-contact`）：`找我合作 →`（4 字，动词在前）；`aria-label`：`找我合作，前往关于与联系区`
  - 链接区上方可选短引导（17 字）：`想一起做点什么？去关于页写信给我。`

---

### 1. 笔较能打（`bijiaonengda` · 默认首映 & 片库第 1 位）

- **`logline` 片头语**（10 字）：`画什么，就拿什么打。`
- **`chapters`（可直接贴入 `data/works.js`）**：

```json
"chapters": [
  {
    "media": "work-media/bijiaonengda/draw-weapon-1200.webp",
    "title": "在画纸上画武器",
    "text": "开打前先在方格纸上用蜡笔画武器，右侧显示各色蜡笔余量。武器怎么出招，要等第一次挥出去才知道。"
  },
  {
    "media": "work-media/bijiaonengda/arena-1200.webp",
    "title": "进竞技场打纸怪",
    "text": "选好角色和护甲，带着刚画好的武器进蜡笔竞技场。面前是一群纸怪，整局一共要打十二波。"
  },
  {
    "media": "work-media/bijiaonengda/scythe-844.webp",
    "title": "自绘长柄镰刀",
    "text": "角色在平台下方挥动自己画出的长柄镰刀。画成不同形状，挥出来的招式也不一样。"
  },
  {
    "media": "work-media/bijiaonengda/boss-1200.webp",
    "title": "首领：橡皮蛮牛",
    "text": "红色橡皮蛮牛从撕开的蜡笔纸面里登场。撑过全部纸怪后，最后要打从画纸外伸进来的真人右手。"
  },
  {
    "media": "work-media/bijiaonengda/cover-1080.webp",
    "title": "宣传海报",
    "text": "下半是方格纸上画剑的界面，上半是举剑上场打怪的画面，画完就带着它进场。"
  }
]
```

---

### 2. 黑哨 RIGGED REF（`rigged-ref` · 片库第 2 位）

- **`logline` 片头语**（15 字）：`你当裁判，帮外卖员吹八场黑哨。`
- **`chapters`（可直接贴入 `data/works.js`）**：

```json
"chapters": [
  {
    "media": "work-media/rigged-ref/key-art-1200.webp",
    "title": "地下拳台主视觉",
    "text": "紫色灯光下的拳台中央，穿条纹衫的裁判举牌控场，台下观众举起拳头和椅子起哄。"
  },
  {
    "media": "work-media/rigged-ref/roster-1200.webp",
    "title": "杰瑞与八位对手",
    "text": "名册列出送外卖的杰瑞和他要连打的八位对手，下方附着角色动作示意。你的任务是帮他一路赢下去。"
  },
  {
    "media": "work-media/rigged-ref/toolkit-1200.webp",
    "title": "裁判动作与表情",
    "text": "上排是挡拳、吹哨、动手脚等操作，下排是裁判的表情变化。帮杰瑞作弊时，要留意直播镜头和观众反应。"
  }
]
```

---

### 3. 魔女弹珠（`arcane-pinball` · 微信小游戏最新版 v24.24.8，体验版提审中）

> 事实全部来自原项目微信最新版 v24.24.8（2026-11-25）及站长访谈（体验版/提审中，即将上线，作品页暂不放试玩入口）；不含旧名称与旧 H5 版本内容。`media` 按主题编写，供 Codex 落地微信版实机截图时对应替换为实际路径。

- **`tags`**：`["竖屏弹珠", "商店构筑", "微信小游戏"]`
- **`description`**（89 字）：
  `竖屏微信小游戏，目前处于体验版提审阶段，即将上线。每关三次出手，发射、挥拍、震台冲分，迎战不同规则的 Boss；过关进工坊抽包配构筑、改钉子，也能邀微信好友打幽灵对决或帮打续关。`
- **`links`**：`[]`（暂不放试玩入口，底部显示「即将上线，敬请期待」）
- **`logline` 片头语**（15 字）：`三颗弹珠闯关，过关进店改球台。`
- **`chapters`（按主题编写，Codex 替换 `media` 为对应微信实机图路径后贴入 `data/works.js`）**：

```json
"chapters": [
  {
    "media": "球台战斗",
    "title": "三球蓄力打分",
    "text": "按住蓄力发射，轻触挥拍、上划震台，每关三次出手打够目标分。每组第三关有独立规则 Boss，单球满 90 秒爆球加倍。"
  },
  {
    "media": "商店构筑",
    "title": "过关进工坊改台",
    "text": "过关后进入工坊，可以买卡包，也能给球台加钉或升级钉位。打完 24 关主线，还能带着当前配置继续无尽模式。"
  },
  {
    "media": "魔印与卡牌",
    "title": "抽包搭配魔印",
    "text": "开包挑球芯、魔印、场地装置和秘仪，选定后直接装进槽位。槽位满了，新旧物品会并排显示效果方便替换。"
  },
  {
    "media": "星图魔典",
    "title": "局外星图配开局",
    "text": "在星图魔典里用星尘解锁技能节点，选进下轮的开局方案。学会与否、带没带上，界面里一目了然。"
  },
  {
    "media": "好友对战",
    "title": "幽灵对决与帮打",
    "text": "在幽灵对决房立擂，或发微信卡片邀好友挑战三球录像残影，同屏比总分并支持逐帧回放。卡关时也能请好友帮打或送球。"
  },
  {
    "media": "榜单与衣柜",
    "title": "排行榜与衣柜",
    "text": "支持微信好友榜、省榜和全国榜，按最高分与最远关卡分开排名，战绩簿可看单局构筑；衣柜里可以换角色衣装和球台外观。"
  }
]
```

---

### 4. 午夜街区（`midnight-district` · 片库第 4 位）

- **`logline` 片头语**（15 字）：`顺着一条插画街，逛完六个站点。`
- **`chapters`（可直接贴入 `data/works.js`）**：

```json
"chapters": [
  {
    "media": "work-media/midnight-district/detail-1200.webp",
    "title": "插画里的长街",
    "text": "紫红暮色下，高架列车穿过沿河高楼，近处是有涂鸦和积水的屋顶。前景、人物和建筑错速移动，沿途停靠六个站点。"
  },
  {
    "media": "work-media/midnight-district/cinema-1200.webp",
    "title": "原站放映室入口",
    "text": "走到街道后段可以进入 Logo 档案和原站放映室。门外立着路牌和坐在椅上的人物，后方银幕提示靠近查看作品。"
  }
]
```

---

## 八、其余所有用户可见文字逐条替换表

下表按当前工作树（含 Codex R7 第 1 段新增控件）全量核对，每条均为唯一最终定稿。

### 1. 站点外壳、导航、设置、屋顶与降级提示

| 文件 | 位置 / 选择器或变量名 | 原文 | 新文 | 字数 |
| --- | --- | --- | --- | --- |
| `index.html` | `<title>` | 魔魔王 · 午夜放映室 | 魔魔王 · 午夜放映室｜游戏策划个人作品站 | 20 字 |
| `index.html` | `meta[name="description"]` | 魔魔王的午夜放映室。从雨夜屋顶跟凛下井，进地下放映厅与片库，看游戏、视觉与互动作品。 | 魔魔王的个人作品站。在大厂做游戏策划，也自己做独立游戏与互动网站，收录《笔较能打》《黑哨 RIGGED REF》《魔女弹珠》《午夜街区》，欢迎远程合作。 | 76 字符 |
| `index.html` | `meta[property="og:title"]`（建议新增） | 无 | 魔魔王 · 个人作品站 | 11 字 |
| `index.html` | `meta[property="og:description"]`（建议新增） | 无 | 游戏策划的个人作品站，收录《笔较能打》等四件能玩能逛的作品，也接受远程合作。 | 38 字 |
| `index.html` | `.skip-link` | 跳到片库 | 跳到作品 | 4 字 |
| `index.html` | `#nav-switch`（移动端导航按钮） | 站点 | 导航 | 2 字 |
| `index.html` | `#wayfinding[aria-label]` | 站内灯管 | 站内导航 | 4 字 |
| `index.html` | `#wayfinding a[href="#about"]` | 放映员 | 关于 | 2 字 |
| `index.html` | `#wayfinding a[href="#about"][aria-label]` | 放映员，关于魔魔王 | 关于魔魔王与合作联系 | 10 字 |
| `route.js` | `stations[3].name`（同步 `#route-status` 读屏） | 放映员 | 关于 | 2 字 |
| `index.html` | `#to-roof`（底栏返回顶部按钮） | 回屋顶淋雨 ↑ | 返回屋顶 ↑ | 4 字（不含箭头） |
| `index.html` | `#to-roof[aria-label]` | 回屋顶淋雨，返回屋顶 | 返回屋顶 | 4 字 |
| `index.html` | `#settings-switch[aria-label]` | 放映机设置 | 画面与动效设置 | 7 字 |
| `index.html` | `#hero-name`（屋顶主标题） | 午夜<span>放映室</span> | 魔魔王 | 3 字 |
| `index.html` | `.film-credit`（屋顶英文小标） | MIDNIGHT SCREENING ROOM · B2 | MIDNIGHT SCREENING ROOM | 23 字符 |
| `index.html` | `.roof-note` 与 `.roof-note small` | 雨没停，放映机已经热了。<br>游戏策划·视觉设计·互动作品 | 游戏策划 · 独立游戏 · 互动网站<br>进来逛逛作品，也欢迎找我合作。 | 14 汉字 + 15 字 |
| `index.html` | `#follow`（屋顶主按钮） | 跟凛下井 ↓ | 进放映厅 ↓ | 4 字（不含箭头） |
| `index.html` | `#follow[aria-label]` | 跟凛下井，前往放映厅 | 进放映厅，看作品宣传片 | 11 字 |
| `index.html` | `noscript .offline-note` | 放映机要 JavaScript 才能开机。开启后可浏览作品与连续场景。 | 请开启 JavaScript 以浏览魔魔王的作品与互动场景。 | 29 字符 |

### 2. 放映厅与关于页

| 文件 | 位置 / 选择器或变量名 | 原文 | 新文 | 字数 |
| --- | --- | --- | --- | --- |
| `index.html` | `#hall-name`（放映厅梁上标题） | 今夜主映 | 作品放映 | 4 字 |
| `index.html` | `.film-selector[aria-label]`（建议新增） | 无 | 切换放映影片 | 6 字 |
| `index.html` | `#film-prev[aria-label]` | 上一部 | 上一部作品 | 5 字 |
| `index.html` | `#film-next[aria-label]` | 下一部 | 下一部作品 | 5 字 |
| `index.html` | `#film-seek[aria-label]` | 放映进度 | 播放进度 | 4 字 |
| `index.html` | `#film-fullscreen[aria-label]` | 全屏 | 全屏播放 | 4 字 |
| `index.html` | `#film-time[aria-label]` | 放映时间 | 播放时间 | 4 字 |
| `index.html` | `.film-footer a[href="#works"][aria-label]`（建议新增） | 无（可见词保留 `去片库 →`） | 去片库，浏览全部作品 | 10 字 |
| `index.html` | `#film[aria-label]` | 作品宣传片 | 作品完整宣传片 | 7 字 |
| `site.js` | `chooseFilm()` 中 `#film-position` | `第 ${i + 1} / ${n} 部` | `正在放映 · ${i + 1} / ${n}` | 11 字符（个位数时） |
| `site.js` | `chooseFilm()` 中 `filmStatus.textContent` | `${position}，《${work.title}》` | `已切到第 ${i + 1} / ${n} 部：《${work.title}》` | 15 字符 + 作品名 |
| `site.js` | `startFilm()` 中 `filmStatus.textContent` | 请按播放键开始。 | 未能自动播放，请按播放键开始。 | 15 字 |
| `site.js` | `#film-fullscreen` 错误回退 `filmStatus.textContent` | 暂时无法进入全屏。 | 当前浏览器暂不支持全屏播放。 | 14 字 |
| `site.js` | `film` `error` 事件 `filmStatus.textContent` | 完整影片无法载入，可播放节选。 | 完整版暂无法载入，已切换为节选。 | 16 字 |
| `site.js` | `film` `ended` 事件 `filmStatus.textContent`（建议新增） | 无 | `《${work.title}》已播完，可重播或切下一部。` | 15 字 + 作品名 |
| `index.html` | `#about-name`（关于页标题） | 放映员 · 魔魔王 | 关于魔魔王 | 5 字 |
| `index.html` | `.commission-status`（合作状态标记） | 接案中 | 接受远程合作 | 6 字 |
| `index.html` | `.about-story[aria-label]` | 关于魔魔王 | 魔魔王个人介绍 | 7 字 |
| `index.html` | `.about-story`（用 `.about-desktop` / `.about-mobile` 区分长短版） | 我是魔魔王，做游戏策划、视觉设计和互动作品。<br>【文案待定：关于故事，150–300 字】 | 采用第四节定稿：桌面长版（230 字，4 段）/ 手机短版（87 字，3 段） | 230 字 / 87 字 |
| `index.html` | `.about-tags li`（可接方向，5 项） | 游戏策划 / 视觉设计 / 互动作品 | 玩法与系统策划 / 视觉与 UI 设计 / 互动网页与专题站 / 小游戏与 Demo 制作 / 长期项目顾问 | 各 6–11 字符 |
| `index.html` | `#commission-link`（合作主按钮，`href="mailto:andylee7758258@gmail.com"`） | 找我聊合作（原指向 GitHub） | 写信给我（`aria-label`：`写信给我，发送邮件至 andylee7758258@gmail.com`） | 4 字 / 读屏 39 字符 |
| `index.html` | `.contact-key[aria-label]`（GitHub 次按钮，可见词保留 `GitHub ↗`） | 无 | GitHub，访问魔魔王的主页 | 17 字符 |
| `index.html` | `.contact-email`（按钮下方明文邮箱，方便复制） | 无 | `andylee7758258@gmail.com`（若配复制反馈：`已复制邮箱`） | 24 字符 |
| `index.html` | `.about-cta-note`（按钮下方平和前提小字） | 无 | 远程合作为主 · 欢迎带着想法和预算范围来聊 · 换皮和套模板的项目暂不接 | 37 字符 |

### 3. 片库、场刊与作品数据

| 文件 | 位置 / 选择器或变量名 | 原文 | 新文 | 字数 |
| --- | --- | --- | --- | --- |
| `index.html` | `#works[aria-label]` | 片库 | 作品片库 | 4 字 |
| `catalog.js` | `.catalog-name > span`（英文小标） | FILM LIBRARY | SELECTED WORKS | 14 字符 |
| `catalog.js` | `.catalog-filters[aria-label]` | 筛选片库 | 按类型筛选作品 | 7 字 |
| `catalog.js` | `.catalog-grid[aria-label]` | 作品灯箱 | 作品列表 | 4 字 |
| `catalog.js` | `.catalog-more`（展开更多按钮） | 再上一卷 ＋ | 展开更多 ＋ | 4 字（不含符号） |
| `catalog.js` | `.catalog-more[aria-label]` | 再上一卷，加载更多作品 | 展开更多作品 | 6 字 |
| `catalog.js` | `.catalog-end`（列表见底） | 片库见底了 | 已显示全部作品 | 7 字 |
| `catalog.js` | `.catalog-empty`（空状态） | 这栏还没上片 | 这个分类暂时没有作品。 | 11 字 |
| `catalog.js` | `.catalog-sr`（筛选结果读屏） | `${label}，共 ${total} 件，已展示 ${shown} 件。` | `${label}，共 ${total} 件，当前显示 ${shown} 件。` | 动态（自然口吻） |
| `catalog.js` | `.catalog-card[aria-label]` | `查看《${work.title}》` | `查看《${work.title}》详情` | 6 字 + 作品名 |
| `catalog.js` | `.inspection-label`（弹层顶栏标牌） | 放映场刊 | 作品场刊 | 4 字 |
| `catalog.js` | `.inspection-close`（关闭按钮） | 退片 × | 关闭 × | 2 字（不含乘号） |
| `catalog.js` | `.inspection-close[aria-label]` | 退片，关闭场刊 | 关闭作品场刊 | 6 字 |
| `catalog.js` | `.inspection-scroll[aria-label]` | 场刊内容 | 作品场刊内容 | 6 字 |
| `catalog.js` | `.program-screening`（跳转放映厅） | 上大银幕 ▶ | 看完整预告 ▶（`aria-label`：`去放映厅看完整宣传片`） | 5 字 / 读屏 10 字 |
| `catalog.js` | `.program-image[aria-label]` | `放大图片：${label}` | `查看大图：${label}` | 5 字 + 说明 |
| `catalog.js` | `.program-gallery[aria-label]` | 图片放大 | 大图预览 | 4 字 |
| `catalog.js` | `.inspection-soon`（暂无公开入口） | 还在冲洗，即将公开 | 即将上线，敬请期待 | 9 字 |
| `catalog.js` | `.program-contact`（底部合作按钮） | 找我聊合作 → | 找我合作 →（`aria-label`：`找我合作，前往关于与联系区`） | 4 字 / 读屏 12 字 |
| `data/works.js` | `MOMOWANG_FEATURED_ID` 与数组顺序 | `"rigged-ref"`；`rigged-ref` 排第 1 | `"bijiaonengda"`；数组顺序改为 `bijiaonengda` → `rigged-ref` → `arcane-pinball` → `midnight-district` | 默认首映与首位为《笔较能打》 |
| `data/works.js` | 四件作品 `logline` 与 `chapters` | 旧 `logline`，无 `chapters` | 见第七节四件作品定稿 `logline` 与 `chapters` JSON | 各 ≤ 16 字 / 8 字 / 60 字 |
| `data/works.js` | `arcane-pinball.tags`、`description` 与 `links` | `["竖屏弹珠","商店构筑","H5"]` 与旧 H5 描述 | 见第七节第 3 项微信最新版 v24.24.8 标签与简介（体验版提审阶段，即将上线），`links` 保持 `[]` | 89 字 |
| `data/works.js` | `bijiaonengda` 与 `rigged-ref` 的 `trailer.alt` | 含「宣传片节选」 | 同步去掉「节选」二字，改为「实机宣传片」「宣传片」 | 与完整播放一致 |

> **保留原文不变的条目**：品牌牌（`魔魔王`、`魔魔王，回到屋顶`）、前三个导航项（`屋顶` / `放映厅` / `片库`）、翻牌读屏与编号（`当前站点`、`01 R / 02 B2 / 03 B3 / 04 B4`）、设置面板选项（`设置`、`画质`、`自动 / 高 / 中 / 低`、`运镜`、`开启 / 静止 / 跟随系统`、`重看片头 ↺`）、`跳过片头 ↓`、井道表盘（`楼层`、`上行 / 下行`）、播放键（`播放 / 暂停 / 继续`）、片库标题 `片库`、计数单位 `件作品`、筛选键（`全部 / 游戏 / 网站`）、放大层 `返回场刊 ×` 与 `上一张 / 下一张`、其余三件作品的 `title / year / category / tags / description / links / alt / caption`。WebGL 2 降级直接切回静态布景与原生 `<video>`，页面不输出报错文案；`rooms.js` / `stage.js` / `motion.js` 中的场景与镜头名仅用于调试，不面向访客展示。
