<p align="center">
  <img src="site/src/app/icon.svg" width="72" height="72" alt="" />
</p>

<h1 align="center">Kubai Icons</h1>

<p align="center">
  <strong>An agent skill that draws animated icons in one consistent style.</strong><br />
  It comes with more than 6,000 open-source icons for web and native apps,<br />
  and 500 isometric icons that are free to use in products.
</p>

<p align="center">
  <a href="https://icons.kubai.design/icons/">Browse the icons</a> ·
  <a href="#use-the-icons">Use them in code</a> ·
  <a href="#install-the-skill">Install the skill</a> ·
  <a href="https://icons.kubai.design/docs/">Docs</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hover-dark.webp">
    <source media="(prefers-color-scheme: light)" srcset="assets/hover.webp">
    <img src="assets/hover.webp" alt="Sixteen icons opening one after another on hover: a folder opens, an envelope unseals, a calendar turns a page, a lock springs open, a gear turns">
  </picture>
</p>

<p align="center"><strong>Sponsors</strong></p>

<p align="center">
  <a href="https://www.airfoil.studio/careers?utm_source=kubai-icons" rel="sponsored"><img src="assets/readme/sponsor-airfoil.svg" alt="Airfoil" width="199"></a>
  <a href="https://lody.ai/?utm_source=kubaiicons" rel="sponsored"><img src="assets/readme/sponsor-lody.svg" alt="Lody" width="199"></a>
  <a href="https://icons.kubai.design/#sponsor"><img src="assets/readme/sponsor-open.svg" alt="Your product here" width="199"></a>
  <a href="https://icons.kubai.design/#sponsor"><img src="assets/readme/sponsor-open.svg" alt="Your product here" width="199"></a>
</p>

## Where to start

| You want to | Start here |
| --- | --- |
| Add ready-made icons to an app or a website | [Use the icons](#use-the-icons) |
| Have Claude Code, Codex or another agent draw the icons your product needs | [Install the skill](#install-the-skill) |
| Find a single icon, recolor it and download it as SVG or PNG | [Icon browser](https://icons.kubai.design/icons/), in 16 languages |
| Illustrate a product page with larger icons | [Isometric icons](#isometric-icons) |

## Styles

| Style | Icons | Looks | Common sizes |
| --- | --- | --- | --- |
| [Layered](#layered) | 3,300+ | Front and back pieces with outlines and soft shadows | 24 to 96px |
| [Two-tone](#two-tone) | 900+ | Solid shapes with a light body and accents in the main color | 16 to 48px |
| [Line](#line) | 1,700+ | Strokes of any width, with corners from round to sharp | 16 to 32px |
| [Isometric](#isometric-icons) | 500 | Objects with depth, in five styles of their own | 64 to 200px |

Every style takes any color and has a hover motion that acts out what the icon shows: a folder opens, an envelope unseals, a calendar turns to the next day. The counts include versions with a badge, such as `folder-plus`, and slashed "off" versions, such as `bell-off`. [Choose a style](https://icons.kubai.design/docs/guides/styles/) compares the first three.

### Layered

Every icon is a back piece, optional white content and a front piece, like a folder holding a sheet of paper. Its gradients, outlines and shadows all derive from one accent color, so a single value repaints the whole icon.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/palettes-dark.webp">
    <source media="(prefers-color-scheme: light)" srcset="assets/palettes.webp">
    <img src="assets/palettes.webp" alt="Eight icons moving through seven palettes: one color per icon, five clear tones, and black">
  </picture>
</p>

### Two-tone

Solid icons on a 16 grid, made for navigation, buttons and lists. The image shows a selection.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/duotone-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/duotone-light.png">
    <img src="assets/readme/duotone-light.png" alt="Sixty-four two-tone solid icons in four rows, from a folder, a calendar and a camera to a rocket, a flask and a planet, and variants with a plus, a check, a sparkle or an off slash">
  </picture>
</p>

### Line

Line icons on a 24 grid, made to sit beside text. One drawing gives four variants, from top to bottom: line, line two-tone, solid and solid tint.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/line-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/line-light.png">
    <img src="assets/readme/line-light.png" alt="Sixteen line icons, among them a house, a gear, a calendar, a map pin and a rocket, each in four variants: line, line two-tone, solid and solid tint">
  </picture>
</p>

### Isometric icons

Each object is drawn once and rendered in five styles, shown from top to bottom:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/isometric-dark.webp">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/isometric-light.webp">
    <img src="assets/readme/isometric-light.webp" alt="Eight isometric icons playing their hover motion in five rows, one for each style: a cloud with an arrow, a shield, a database, a laptop, a credit card, a camera, a server rack and a conveyor belt">
  </picture>
</p>

| Style | Looks | Suits |
| --- | --- | --- |
| Draft | Thin lines on light gray, with a touch of color | Docs and pages full of content |
| Accent | Cool gray with one main color, and a shadow on the ground | Dashboards, hardware and industrial products |
| Soft (default) | Studio light and soft shadows | Product pages and feature introductions |
| Facet | Square corners and hard edges | Technical and data products |
| Sticker | A dark outline around a single gradient | Places that need to stand out |

Pick an icon in the [icon browser](https://icons.kubai.design/icons/isometric/) and copy it as SVG, animated SVG or PNG, or link to its image address:

```html
<img src="https://icons.kubai.design/api/isometric/soft/cloud.svg?color=7C4DFF&size=256" width="256" height="256" alt="Cloud">
```

Isometric icons are not part of the npm packages, and they have a [license of their own](#license). The [guide](https://icons.kubai.design/docs/guides/isometric/) covers every option. An agent can draw more of them with the [isometric skill](#other-skills).

## Use the icons

```bash
npm i kubai-icons-react
```

```tsx
import { Folder, CalendarCheck } from "kubai-icons-react";

// 24px, follows the text color
<Folder />

// Any CSS color, the soft look, a green badge
<CalendarCheck size={32} color="#22C55E" variant="soft" badgeColor="semantic" />

// Plays when the button is hovered
<button data-kubai-trigger>
  <Folder size={18} trigger="parent" /> Open
</button>

// Plays from the closest button, link, tab or menu item; stays still elsewhere
<a href="/files">
  <span><Folder size={18} trigger="auto" /></span> Files
</a>
```

Without a build step, one script tag loads any icon on demand:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/kubai-icons@0/dist/cdn/element.js"></script>
<kubai-icon name="folder-plus" size="32" color="#6366F1"></kubai-icon>
```

Each icon is an ES module of its own, so a page loads only the icons it uses. They render on the server, and the small runtime works only while an icon is moving.

### Packages

| For | Package | Docs |
| --- | --- | --- |
| React 18+, Next.js | [`kubai-icons-react`](packages/react) | [React](https://icons.kubai.design/docs/react/) |
| Vue 3.3+, Nuxt | [`kubai-icons-vue`](packages/vue) | [Vue](https://icons.kubai.design/docs/vue/) |
| Svelte 5.20+, SvelteKit | [`kubai-icons-svelte`](packages/svelte) | [Svelte](https://icons.kubai.design/docs/svelte/) |
| Solid 1.9+, SolidStart | [`kubai-icons-solid`](packages/solid) | [Solid](https://icons.kubai.design/docs/solid/) |
| Any web page, as JavaScript or `<kubai-icon>` | [`kubai-icons`](packages/core) | [JavaScript](https://icons.kubai.design/docs/javascript/) |
| SVG files for `<img>`, design tools and CDNs | [`kubai-icons-static`](packages/static) | [Static SVG](https://icons.kubai.design/docs/static/) |
| React Native 0.79+, Expo | [`kubai-icons-react-native`](packages/react-native) | [React Native](https://icons.kubai.design/docs/react-native/) |
| SwiftUI on every Apple platform | [`KubaiIcons`](packages/swift) (Swift Package) | [Swift](https://icons.kubai.design/docs/swift/) |
| Flutter 3.32+ | [`kubai_icons`](packages/flutter) (pub.dev) | [Flutter](https://icons.kubai.design/docs/flutter/) |
| Rust programs that draw SVG | [`kubai-icons`](packages/rust) (crates.io) | [Rust](https://icons.kubai.design/docs/rust/) |
| [Native Shell](https://github.com/longbridge/nsh) apps in Rust and TSX | [`kubai-icons-nsh`](packages/nsh) (crates.io) | [NSH](https://icons.kubai.design/docs/nsh/) |
| [MyGo](https://github.com/egoist/mygo) native UI | [`packages/mygo`](packages/mygo) (Go module) | [MyGo](https://icons.kubai.design/docs/mygo/) |
| [NSGo](https://github.com/nsgo-dev/nsgo) native UI | [`packages/nsgo`](packages/nsgo) (Go module) | [NSGo](https://icons.kubai.design/docs/nsgo/) |

All of them include the layered, two-tone and line styles. The native packages draw the icons and their motion without a web view.

### More ways to use them

- **Figma, Tailwind CSS and UnoCSS.** The line and two-tone icons are on Iconify as [`kubai-line`](https://icon-sets.iconify.design/kubai-line/) and [`kubai-duotone`](https://icon-sets.iconify.design/kubai-duotone/), without motion. See the [Iconify guide](https://icons.kubai.design/docs/guides/iconify/).
- **Rounder or sharper line icons.** Run `npx kubai-icons-style@latest sharp` in your project root to redraw the line icons you import, anywhere from `round` to `sharp`. See the [style engine guide](https://icons.kubai.design/docs/guides/style-engine/).

<details>
<summary><strong>Keep icons sharp on 1x screens</strong></summary>

<br />

High-density screens show every size sharply. On 1x screens, where one CSS pixel is one device pixel, three choices keep edges crisp:

- **Line icons at 24px.** They are drawn on a 24 grid, so at 24px with the default stroke width their straight strokes land on whole pixels. At 16 and 20px the strokes fall between pixels and look softer.
- **Layered icons at 20px and up.** Icons with many small parts, such as dashed routes, lose their detail at 16px.
- **No fractional transforms on the icon or its parents.** Layout (flexbox, grid, margins) is snapped to whole pixels, but transforms are not: `translate(-50%)` on an odd-sized box, `scale()`, or a transition that stops between pixels leaves the icon on a half pixel. A 24px line icon moved half a pixel this way loses about a third of its fully solid pixels. Center icons with flexbox, grid or margins instead.

</details>

## Install the skill

Send the following prompt to your agent:

```text
Install the Kubai Icons skill for me:
clone https://github.com/kubai087/kubai-icons into your skills folder as kubai-icons
(~/.claude/skills in Claude Code, ~/.agents/skills in Codex;
if it's already there, pull the latest version instead),
make sure SKILL.md exists in that folder, and tell me when it's ready.
```

Restart the agent to load the skill. An agent without skill support can read `SKILL.md` from the cloned folder and follow it.

> [!TIP]
> The skill requires careful geometry and several rounds of reviewing its own screenshots, so it needs a capable model that can read images. We recommend **Claude Opus 5.6** or **Claude Opus 5.5**; the skill was developed and blind-tested with Opus 5.5. Other models, such as GPT in Codex, can use the same skill. In Claude Code, run `claude --model claude-opus-5-6` or `claude --model claude-opus-5-5`.

<details>
<summary><strong>Manual installation</strong></summary>

<br />

Clone the repository into your skills folder. In Codex, use `~/.agents/skills` instead.

```bash
git clone https://github.com/kubai087/kubai-icons.git ~/.claude/skills/kubai-icons
```

Alternatively, download `kubai-icons-v*.zip` from the [skill release](https://github.com/kubai087/kubai-icons/releases/tag/v3.14.0) and unzip it there:

```bash
unzip kubai-icons-v*.zip -d ~/.claude/skills/
```

For a skill marketplace that requires a version and display names in `SKILL.md`, upload `kubai-icons-v*-platform.zip` from the same release.

</details>

### Ask for icons

Describe the icons you need in plain language. The skill does not have to be named, and it asks which style to use when the request does not make it clear. For example:

- "Read this repository and draw dynamic icons for its main features."
- "We need an icon for Export that matches the others."
- "Draw two-tone solid icons for our app's tab bar."
- "Draw line icons for our toolbar, at a stroke width of 1.5."
- "Give me static SVG files I can drop into Figma."

The agent picks an everyday object for each feature, draws it after the closest of 66 worked examples, then checks its own screenshots beside existing icons and repeats until the checklist passes. The result is animated SVG with JavaScript, or static SVG.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/skill-dark.webp">
    <source media="(prefers-color-scheme: light)" srcset="assets/skill.webp">
    <img src="assets/skill.webp" alt="Six icons on hover: an alarm clock rings, a notebook opens, a scan line sweeps a QR code, a door opens to an exit arrow, a calculator key presses, a compass needle settles north">
  </picture>
</p>

<p align="center"><sub>Drawn in a blind test by a new Claude session given only <code>SKILL.md</code> and <code>PROMPT.md</code>. Gaps found in each blind test are then closed in the rules.</sub></p>

The rules are in [`PROMPT.md`](PROMPT.md). The scripts that check and export icons are described in [docs/skill.md](docs/skill.md).

### Other skills

`kubai-icons` draws the layered, two-tone and line styles. Three smaller skills draw one kind of icon each:

| Skill | Draws | Download |
| --- | --- | --- |
| `kubai-duotone` | Two-tone icons only | [Skill release](https://github.com/kubai087/kubai-icons/releases/tag/v3.14.0) |
| `kubai-line` | Line icons only | [Skill release](https://github.com/kubai087/kubai-icons/releases/tag/v3.14.0) |
| `kubai-icons-isometric` | Isometric icons, which `kubai-icons` does not include | [Isometric releases](https://github.com/kubai087/kubai-icons/releases?q=kubai-icons-isometric) |

<details>
<summary><strong>Install the isometric skill with a prompt</strong></summary>

<br />

```text
Install the Kubai Icons Isometric skill for me:
copy the folder styles/isometric from https://github.com/kubai087/kubai-icons
into your skills folder as kubai-icons-isometric
(~/.claude/skills in Claude Code, ~/.agents/skills in Codex;
if it's already there, replace it with the latest version),
make sure SKILL.md exists in that folder, and tell me when it's ready.
```

</details>

## Contributing

- **Request an icon.** Open an [icon request](https://github.com/kubai087/kubai-icons/issues/new?template=icon-request.yml) with the object and what it should do on hover.
- **Submit an icon.** The [submission page](https://icons.kubai.design/icons/submit/) checks your files and prepares an issue. You can also add a module to `icons/` and open a pull request. Merged icons are credited to you on the website.
- **Improve the skill.** Report an unclear rule, run a blind test in a new session, or fix a script. Rule changes start from an issue.

[CONTRIBUTING.md](CONTRIBUTING.md) explains the setup, the checks and the rules for pull requests. See also the [code of conduct](CODE_OF_CONDUCT.md) and the [security policy](SECURITY.md).

## Contributors

Special thanks to [@houko](https://github.com/houko) (小莫) for the first port of the icons to Go, first published as [yldm-tech/mygo-kubai-icons](https://github.com/yldm-tech/mygo-kubai-icons), and to everyone who has contributed code and icons:

- [@houko](https://github.com/houko): Kubai Icons for MyGo, the Go port for MyGo native UI, whose generator also builds the NSGo package ([packages/mygo](packages/mygo))
- [@Peek-A-Booo](https://github.com/Peek-A-Booo): the two-tone and line icons for MyGo and NSGo, with the library's motion code ported to Go ([#243](https://github.com/kubai087/kubai-icons/pull/243))
- [@ahonn](https://github.com/ahonn): Kubai Icons for Rust, the `kubai-icons` crate, on which the NSH package is built ([#325](https://github.com/kubai087/kubai-icons/pull/325))
- [@Innei](https://github.com/Innei): `trigger="auto"`, which plays an icon from the button or link around it ([#211](https://github.com/kubai087/kubai-icons/pull/211))
- [@smile-alive](https://github.com/smile-alive): the Svelte and Solid packages, `kubai-icons-svelte` and `kubai-icons-solid` ([#172](https://github.com/kubai087/kubai-icons/pull/172), [#170](https://github.com/kubai087/kubai-icons/pull/170))
- [@yuyinws](https://github.com/yuyinws): search by sketch on the website ([#297](https://github.com/kubai087/kubai-icons/pull/297), merged in [#333](https://github.com/kubai087/kubai-icons/pull/333))
- [@oneo-me](https://github.com/oneo-me): support for NSGo 0.7 and 0.8 ([#267](https://github.com/kubai087/kubai-icons/pull/267), [#404](https://github.com/kubai087/kubai-icons/pull/404))
- [@Visualizeit](https://github.com/Visualizeit): `trigger="auto"` for the options of a list box ([#228](https://github.com/kubai087/kubai-icons/pull/228))
- [@douxc](https://github.com/douxc): the rotation center of two line icons ([#154](https://github.com/kubai087/kubai-icons/pull/154))
- [@GptsApp](https://github.com/GptsApp): finding Chrome on Windows in the skill scripts ([#46](https://github.com/kubai087/kubai-icons/pull/46))
- [@xiaokunshi5-lang](https://github.com/xiaokunshi5-lang): the `vernier-caliper` icon ([#331](https://github.com/kubai087/kubai-icons/pull/331))
- [@hissincn](https://github.com/hissincn): the `file-pdf` icon ([#213](https://github.com/kubai087/kubai-icons/pull/213))
- [@LukiPrince](https://github.com/LukiPrince): the shipping label, cars, car crash, control unit and crash sensor icons ([#61](https://github.com/kubai087/kubai-icons/pull/61), merged in [#62](https://github.com/kubai087/kubai-icons/pull/62))

## License

| Part | License | Summary |
| --- | --- | --- |
| Icons (`icons/`, `badges/`) and the icon packages | [MIT](licenses/LICENSE-ICONS) | Use, change and redistribute them in any project, commercial or not. |
| The isometric icons (drawn in `styles/isometric/`) | [Kubai Isometric Icons License](licenses/LICENSE-ISOMETRIC) | Free to use in any product, commercial or not, but not to be published as an icon set, pack or library. Not open source. |
| The style engine (`kubai-icons-style`) | [Kubai Style Engine License](licenses/LICENSE-ENGINE) | Free to use in any product, but not in another icon library or icon tool. |
| The skill | [Kubai Icons License](LICENSE) | Source-available. See below. |
| Website (`site/`, `tools/`, `tests/`, `docs/`) | [All rights reserved](licenses/LICENSE-SITE) | You may read the source and run it to prepare a contribution, but not copy or host it. |

The skill is under the Kubai Icons License. In short:

- **You own the icons you make with the skill**, for any use including commercial, with no credit required.
- **Do not publish or sell them as a general-purpose icon set, pack or library**, paid or free. Icons inside your product, work for clients, and an icon set for your own product, brand or design system are fine.
- **Share the skill only as exact, unmodified copies, for free.** You may change it for your own use, but not distribute a modified or translated version of its rules, sell it, or present it as your own work.

The [Kubai Icons License](LICENSE) has the full terms, including how to ship the engine with your own icon set. [LICENSING.md](LICENSING.md) lists which file falls under which license. See also the [third-party notices](licenses/THIRD-PARTY-NOTICES.txt). The Kubai and Lumno names and logos are not licensed for reuse.

Credit is welcome, never required: a line such as `Icons by Kubai Icons (icons.kubai.design)` is enough. The construction of the layered icons comes from the bookmark folder icon in [Lumno](https://github.com/kubai087/lumno-extension).
