# Licensing

This repository holds five things under five licences.

## The icons: MIT

[`licenses/LICENSE-ICONS`](licenses/LICENSE-ICONS) (MIT) covers:

- `icons/` and `badges/`: every icon and badge definition;
- `icons-duotone/`: the two-tone icons, imported from the skill's style as plain layer data;
- `icons-line/`: the line icons, imported from the skill's line style as plain layer data;
- `packages/`, except `packages/style/`: `kubai-icons`, `kubai-icons-react`, `kubai-icons-vue`, `kubai-icons-svelte`, `kubai-icons-solid`, `kubai-icons-react-native`, `kubai-icons-static`, the Swift package `KubaiIcons` (`packages/swift`), the Flutter package `kubai_icons` (`packages/flutter`), the Rust crates `kubai-icons` (`packages/rust`) and `kubai-icons-nsh` (`packages/nsh`), and the Go packages Kubai Icons for MyGo (`packages/mygo`) and Kubai Icons for NSGo (`packages/nsgo`) with their generator and shared code (`packages/go`), including their built and generated files. The Go packages and `packages/go` also carry the notice of yldm-tech, under whose MIT licence the MyGo port was first published.

Use, change and redistribute these freely, in commercial work or not. Keep the copyright notice with the source; credit in the products you ship is welcome but not required.

## The style engine: Kubai Style Engine License

[`licenses/LICENSE-ENGINE`](licenses/LICENSE-ENGINE) (source-available) covers `packages/style/`, published as `kubai-icons-style`, including its built files and the drawing code and drawings of `styles/line/` built into them, also where the website runs them. It is the one package that is not under MIT. You may run it for any product, commercial or not. You may not publish the restyled icons as an icon library, or use the engine in another icon library or icon tool. The icons themselves stay under MIT.

## The isometric icons: Kubai Isometric Icons License

[`licenses/LICENSE-ISOMETRIC`](licenses/LICENSE-ISOMETRIC) covers the 2.5D icons drawn in `styles/isometric/`, in all their styles, also where the website shows and exports them. You may use them in any product, commercial or not, without credit. You may not publish them as an icon set, pack or library. The code that draws them belongs to the skill, below.

## The website: all rights reserved

[`licenses/LICENSE-SITE`](licenses/LICENSE-SITE) covers `site/`, `tools/`, `tests/` and `docs/`, along with the text, design and layout of [icons.kubai.design](https://icons.kubai.design/). You may read the source and run it locally to prepare a contribution here. Copying, hosting or redistributing it needs written permission. The icons shown on the site keep their own licences: MIT, or the Kubai Isometric Icons License for the isometric ones. The preview images in `site/public/friends/` are share cards or screenshots of friends' sites. They belong to those sites and are not covered by these licenses.

## The skill: Kubai Icons License

[`LICENSE`](LICENSE) (source-available) covers the skill: `SKILL.md`, `PROMPT.md`, `src/`, `index.html`, `scripts/`, `history/`, the two-tone style in `styles/duotone/`, the line style in `styles/line/` and the isometric style in `styles/isometric/` (each is also released on its own, as the `kubai-duotone`, `kubai-line` and `kubai-icons-isometric` skills, under the same licence), and the README media in `assets/`. You may install and run the skill for any work, and the icons you draw with it are yours. You may not publish or sell them as a general-purpose icon set, pack or library; an icon set for your own product, brand or design system is fine. See the licence for the rest.

## Third-party notices

The line icons are drawn with this project's own code. Many of their names follow [Lucide](https://lucide.dev), and some resemble the Lucide icon of the same object; part of Lucide derives from [Feather](https://feathericons.com). [`licenses/THIRD-PARTY-NOTICES.txt`](licenses/THIRD-PARTY-NOTICES.txt) carries the copyright and permission notices of both projects (ISC and MIT) for any material of theirs in the line icons. Every package and the skill ship a copy. Keep it when you redistribute the line icons as an icon set or library.

## Names and logos

The Kubai and Lumno names and logos are covered by none of these licences.

## Contributions

Contributions to the icons and the MIT packages are accepted under the MIT License. Contributions to the style engine are accepted under section 6 of the Kubai Style Engine License. Contributions to the website are accepted under the terms in `licenses/LICENSE-SITE`. Contributions to the skill are accepted under section 8 of the Kubai Icons License.
