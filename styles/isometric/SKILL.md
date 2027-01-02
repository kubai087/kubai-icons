---
name: kubai-icons-isometric
description: 生成风格统一的 2.5D（等距视角）功能图标，同一个造型可输出五种风格：线稿（细线浅灰）、点缀（冷灰加一个主色）、柔光（棚拍光影）、棱面（直角硬边）、贴纸（单道渐变加深色描边），每种都能换色。纯 SVG，带很轻的悬停微动效，会持续运转的物体在悬停期间循环，可导出静态 SVG，或自带动效、不需要脚本的 SVG。用户要求 2.5D、等距、isometric、立体、轴测图标，云产品、官网功能介绍、营销页用的 48–200px 图标，或向这套 2.5D 图标添加新图标时使用。
license: Kubai Icons License (source-available). Complete terms in LICENSE.
metadata:
  version: "1.3.0"
  display_name: "Kubai Icons Isometric"
  display_name_en: "Kubai Icons Isometric"
  description_zh: "绘制 2.5D 功能图标：一个造型输出线稿、点缀、柔光、棱面、贴纸五种风格，都能换色，悬停时有很轻的微动效，可导出静态或自带动效的 SVG。"
  description_en: "Draws isometric functional icons: one shape in five styles (draft, accent, soft, facet, sticker), each in any colour, with a light hover motion, exported as static SVG or as SVG that moves by itself."
---

# Kubai Icons Isometric

本 skill 包含 2.5D 图标的完整实现：规则、几何和材质工具、500 个范例、五种风格、悬停动效、自检和导出。你的任务是按规则编写新图标的造型和动作，不要改写几何或渲染代码，也不要另写内联 SVG。造型只写一次，五种风格由代码换上。

## 风格

| 名字 | `--style` | 适合 |
| --- | --- | --- |
| 线稿 | `draft` | 文档、说明页、内容密集的页面，最安静 |
| 点缀 | `accent` | 后台、硬件、工业类产品，大面积冷灰，少量主色 |
| 柔光 | `soft` | 云产品、官网功能介绍，质感最完整（默认） |
| 棱面 | `facet` | 技术、数据类产品，干脆利落 |
| 贴纸 | `sticker` | 需要醒目、装饰感强的位置；单色，复杂度最低 |

每种风格都可以用 `--primary` 换色。一个产品里只用一种风格。用户没有指定时，按上表给出建议并问一次；无法询问时用柔光。

## 文件

- `GUIDE.md`：全部规则，均为硬性要求。开始前通读。
- `geometry.mjs`：坐标、平面、轮廓和颜色运算。直接使用，不要修改。
- `kit.mjs`：材质和绘制，包括立体、凹陷、亚克力、投影、斜线、底座。直接使用，不要修改。
- `parts.mjs`：常用的主体、符号和画法（`GUIDE.md` 第 9 节）。优先使用，缺少时再补充。
- `icons.mjs`：基础范例，并汇总全部图标。新图标按相同格式追加。
- `set-*.mjs`：按主题分开的更多范例：`nature` 天气和自然、`food` 食物、`home` 家居、`device` 设备、`travel` 交通、`tools` 工具、`play` 运动和科学、`work` 云、文件、安全和图表的各种状态、`more` 机器、城市设施和器材、`form` 界面和抽象概念、`block` 方正的设备、家具和棋类。每个图标的动作写在自己的 `hover` 里。
- `looks/`：五种风格，每种一个目录。`looks/index.mjs` 是统一入口（`render`、`show`、`start`，把动效写进 SVG 的 `embed`，以及并入图标的 `add`）；`looks/color.mjs` 推导换色；`looks/slim.mjs` 去掉输出里看不见的内容，减小体积。新图标一般不用改这里，需要微调时见 `GUIDE.md` 第 12 节。
- `hover.mjs`：常用的悬停动作，如抬起、弹跳、闪烁、摆动，以及循环用的 `turning`、`again`、`flow`。
- `motions.mjs`：基础范例的悬停动作，并汇总全部动作（`GUIDE.md` 第 8 节）。
- `motion.mjs`：动效运行代码，无依赖，可直接用于页面。
- `order.mjs`：检查部件在静止时和运动中的前后顺序，找出应当在前却被后面的部件盖住的地方，由自检调用。
- `check.mjs`：自检，可指定风格。检查前后顺序，测量用色比例、投影和模糊数量、动作幅度、循环与复位、是否超出画布，并生成总览、各色系、小尺寸和逐帧截图，结果写入 `findings.md`。
- `export.mjs`：按风格导出独立 SVG，可更换主色，其余颜色自动推导。
- `preview.mjs`：生成可以直接打开的悬停预览页 `hover.html`。
- `chrome.mjs`：自检用的无头浏览器工具。
- `CHANGELOG.md`：历次修改。

## 流程

1. 通读 `GUIDE.md`。
2. 确定风格（见上表）和交付形式。用户未说明时先询问：
   - 静态：独立的 `.svg` 文件。用户提到"切图""SVG 文件""在 App 中使用"等，即为静态。
   - 带悬停动效的 SVG 文件：用 `export.mjs --hover` 导出，内联进页面即可，不需要脚本；放在 `<img>` 里是静止的。
   - 在网页中用脚本运行：SVG 加 `looks/index.mjs`，可以由代码控制播放（`GUIDE.md` 第 8 节）。
3. 确定工作位置：
   - 新建一套：将本目录的全部 `.mjs` 文件和 `looks/` 目录复制到目标位置，在副本中工作，保留各文件开头的版权声明，随附的 `LICENSE` 和 `LICENSE-ISOMETRIC` 一并复制。`GUIDE.md`、`SKILL.md` 和 `CHANGELOG.md` 只保留在 skill 中，不复制（见 `LICENSE` 第 4 条）。用户打算把这套图标作为图标库对外发布或出售时，先提醒对方 `LICENSE` 第 3 条：可以作为自己产品、品牌或组织的图标发布，不能作为通用图标库发布。
   - 向已有的一套添加：直接在其 `icons.mjs` 和 `motions.mjs` 中追加，或新建一个 `set-*.mjs` 并在 `icons.mjs` 里汇总。不想改 `icons.mjs` 时，用 `--icons` 并入（`GUIDE.md` 第 9 节）。
4. 为每个功能写一句"物体 + 黑白各用在哪里 + 悬停动作"（`GUIDE.md` 第 1 节），再开始画。
5. 阅读结构最接近的范例（`GUIDE.md` 第 9 节），照其写法绘制。先画静态，确认后再加动作。点缀风格要写配方时，见 `GUIDE.md` 第 12 节。
6. 运行自检，先查柔光，造型定下来后查要交付的风格，清空 Findings，再按 `GUIDE.md` 第 10 节的清单逐张看截图。交付贴纸时，还要核对自检列出的被省掉的细节，把认出物体所需要的留下。没有可用的浏览器时，按"环境"一节处理。
7. 导出，并告知用户所用的风格和主色。用户指定了目录、文件名或说明文档的，按用户的要求写；说明里写明自检结果。先导出一版，再按自检结果修改并更新，保证任何时候中断都有可用的交付。

```bash
node check.mjs --only 新图标A,新图标B --with lock,cloud,credit-card
node check.mjs --style all --only 新图标A,新图标B
node export.mjs --style sticker --only 新图标A,新图标B --size 128 --out 目标目录
node export.mjs --hover --only 新图标A,新图标B --out 目标目录
node export.mjs --style all --only 新图标A --primary '#0FBF8C' --out 目标目录
node preview.mjs --style all --only 新图标A,新图标B --out 目标目录
```

`--style` 是 `draft`、`accent`、`soft`、`facet`、`sticker` 中的一个或几个，用逗号分开，或写 `all`；导出多种时每种一个子目录。
`--primary` 接受十六进制颜色或预设名（blue、orange、violet、green、red），不写时用这种风格的默认色（线稿黄绿、点缀橙、柔光和棱面蓝、贴纸深灰）。`--saturation 1.3` 调高颜色的纯度，0 为无彩色，范围 0–1.5。`--dark` 用于深色背景，只对柔光有效。`--no-shadow` 去掉点缀的地面投影。`--inner 1.5` 让内部的线变粗到 1.5 倍，`--edge` 调边缘高光的宽度（只有点缀和柔光有），`--outer` 调外轮廓（只有线稿和贴纸有），范围 0.25–2。`--hover` 把动效写进文件，不需要脚本。`--moving` 只保留部件名，配合 `motion.mjs` 在网页中用脚本播放时加上，不和 `--hover` 同时用。`--icons 文件` 并入另一个文件里的图标，自检、预览和导出都支持。

## 环境

- Node 18 及以上，没有其他依赖。绘制、导出和预览页不需要浏览器。
- 自检需要无头浏览器：Chrome、Chromium 或 Edge。脚本自己查找，也会找 Playwright 下载的浏览器；环境变量 `CHROME` 可指定路径。
- 所有检查在无头模式下运行，不打开可见窗口，也不影响用户正在使用的浏览器。

### 没有可用的浏览器时

脚本以状态码 3 退出，说明试过哪些浏览器，不生成 `findings.md`。这表示没有检查，不是检查通过。按顺序处理：

1. 试一次 `npx --yes playwright install chromium`（Linux 上缺系统库时加 `--with-deps`），再运行自检。
2. 仍不可用，就跳过自检继续交付，不要反复排查浏览器，也不要改动自检脚本。对照规则逐条人工核对图标代码。
3. 照常导出，并在交付说明里写明"自检未运行"和原因，不要写成已通过。

---

Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.

随附的 500 个图标另按 Kubai Isometric Icons License 提供，见 `LICENSE-ISOMETRIC`：可免费用于任何产品，包括商业产品；不能作为图标集或图标库发布。
