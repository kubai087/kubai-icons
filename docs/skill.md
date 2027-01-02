# The skill's files and scripts

What the skill contains, and how to run its checks and exports by hand. An agent that uses the
skill runs them on its own. To install the skill, see the [README](../README.md#install-the-skill).

The scripts need Node.js 18 or later. The self-checks also need Chrome, Chromium or Edge, run
headless; the exports work without a browser (the layered style then needs `npm install jsdom`).

## Layered style

| Part | What it does for the model |
| --- | --- |
| [`PROMPT.md`](../PROMPT.md) | The rules, each one a hard requirement: canvas and keylines, layers, corners and outlines, light, color, marks and motion. |
| [`src/engine.js`](../src/engine.js) | Color derivation, outside outlines, gradients, shadows, interpolation and palettes, already built. New icons reuse them instead of reinventing them. |
| [`src/icons.js`](../src/icons.js) | The worked examples. Each new icon starts from the closest one in structure. |
| [`scripts/check.mjs`](../scripts/check.mjs) | A headless self-check: rest, hover, every moment in between, 24px, 28px and every palette, plus a list of findings against the rules that can be measured ([`scripts/measure.js`](../scripts/measure.js)). |

`index.html` opens a local gallery of these examples. The full library is on the [website](https://icons.kubai.design/icons/).

### Self-check

```bash
node scripts/check.mjs --only 剪刀,地图 --with 文件夹,邮件,下载
```

| Option | What it does |
| --- | --- |
| `--only` | Checks only these icons. Without it, the whole set. |
| `--with` | Adds existing icons beside them for comparison. |
| `--accent #F59E0B` | Paints every icon in one accent color, to check marks on light accents. |
| `--scale 3` | Renders every sheet at 3×, to look for seams. |
| `--out dir` | Writes the screenshots somewhere other than `check-out/`. |

Besides the screenshots it writes `findings.md`: each icon measured against the rules that can be measured, such as motion that stops dead or jumps, size and centring, line widths, thin gaps, outlines that peek out or meet in a spike, and edges with no outline. Each finding points at a likely problem to confirm on the screenshots.

`CHROME` overrides the browser path.

### Export static SVG

This exports the skill's own icons, whose names and palettes are in Chinese. For the library, download from the [website](https://icons.kubai.design/icons/) or use [`kubai-icons-static`](../packages/static).

```bash
node scripts/export.mjs --only 文件夹,日历 --palette 薄荷 --out icons/
```

| Option | What it does |
| --- | --- |
| `--palette` | 彩色 (default), 蓝灰, 青瓷, 薄荷, 薰衣草, 杏色 or 黑色. |
| `--accent #hex` | Paints every icon in one accent color. |
| `--state hover` | Exports the end of the hover instead of the rest pose. |
| `--size 96` | Width and height in pixels. |
| `--pad 2.5` | Room around the canvas, in icon units, so the shadow is not cut off. |
| `--out dir` | Where the files go; `export/` by default. |

## Two-tone style

Everything for this style is in [`styles/duotone/`](../styles/duotone): the rules, the geometry kit, 934 examples with their hover motion (48 of them variants with a badge: plus, minus, check, x, sparkle or an off slash), a self-check and an export script. Names are in English. [`CHANGELOG.md`](../styles/duotone/CHANGELOG.md) records each change and the problem behind it.

It is also a skill of its own, `kubai-duotone`, for installing this style alone; the [README](../README.md#other-skills) links the download. It is not needed when the whole repository is installed as `kubai-icons`, because that skill sends two-tone requests to the same files.

```bash
node styles/duotone/check.mjs --only mail --with folder,lock     # sheets and findings.md in styles/duotone/check-out/
node styles/duotone/export.mjs --only folder,lock --size 24 --out icons/
node styles/duotone/export.mjs --primary '#0EA5E9' --out icons/   # another brand colour; the light tone follows it
```

The self-check measures what the rules can measure: whether each icon fills its keyline, how much of it is the primary colour, whether it uses both tones, and whether neighbouring parts touch or keep a gap of exactly 1.

## Line style

Everything for this style is in [`styles/line/`](../styles/line): the rules, the geometry kit, the style engine (`styles.mjs`), 1,770 examples with their hover motion, the four variants, a self-check and an export script. Names are in English. [`CATALOG.md`](../styles/line/CATALOG.md) lists the icons with the Kubai Icons and SF Symbols names they match, and [`CHANGELOG.md`](../styles/line/CHANGELOG.md) records each change and the problem behind it.

It is also a skill of its own, `kubai-line`, for installing this style alone; the [README](../README.md#other-skills) links the download. It is not needed when the whole repository is installed as `kubai-icons`, because that skill sends line requests to the same files.

```bash
node styles/line/check.mjs --only lock --out check-out/lock    # sheets and findings.md
node styles/line/check.mjs --changed                           # only the icons changed since they last passed
node styles/line/export.mjs --only lock,camera --stroke 1.5 --out icons/
node styles/line/export.mjs --variant line-duo --color '#0EA5E9' --out icons/   # the light tone follows the colour
```

The self-check draws every icon at each stroke width from 1.5 to 2.5 and measures what the rules can measure: the keyline it fills, the canvas, gaps between parts, how much ink each part carries, stroke widths, whether straight edges fall on whole pixels at the regular width, the optical centre, and whether the motion leaves the canvas.

## Isometric style

Everything for this style is in [`styles/isometric/`](../styles/isometric): the rules, the geometry and material kit, the five styles, 500 examples with their hover motion, a self-check, an export script and a preview page. Names are in English. [`CHANGELOG.md`](../styles/isometric/CHANGELOG.md) records each change and the problem behind it.

It is only a skill of its own: installing the whole repository as `kubai-icons` does not add it.

```bash
node styles/isometric/check.mjs --only cloud --with lock       # sheets and findings.md in styles/isometric/check-out/
node styles/isometric/export.mjs --style soft --only cloud,lock --size 128 --out icons/
node styles/isometric/export.mjs --style all --only cloud --primary '#0FBF8C' --out icons/   # one folder for each style
node styles/isometric/export.mjs --hover --only cloud,lock --out icons/   # SVG files that play the hover motion without a script
node styles/isometric/preview.mjs --style all --only cloud,lock --out preview/   # hover.html, to try the motion
```
