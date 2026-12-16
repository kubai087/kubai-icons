<p align="center"><img src="assets/logo.png" width="128" alt="" /></p>

# Kubai Icons for MyGo

[![CI](https://github.com/kubai087/kubai-icons/actions/workflows/ci.yml/badge.svg)](https://github.com/kubai087/kubai-icons/actions/workflows/ci.yml)
[![Go Reference](https://pkg.go.dev/badge/github.com/kubai087/kubai-icons/packages/mygo/kubai.svg)](https://pkg.go.dev/github.com/kubai087/kubai-icons/packages/mygo/kubai)

English · [简体中文](README.zh-CN.md)

The 3,100+ layered icons of [Kubai Icons](https://icons.kubai.design/) for [MyGo](https://github.com/egoist/mygo) native UI, moving on hover as they do on the web: a folder opens, an envelope unseals, a calendar turns to the next day. MyGo draws them itself, with no web view.

![Icons playing their hover motion, drawn by MyGo](assets/motion.gif)

Written by [@houko](https://github.com/houko) (小莫) as [yldm-tech/mygo-kubai-icons](https://github.com/yldm-tech/mygo-kubai-icons), the first Go port of the icons, and now part of the Kubai Icons repository, next to [Kubai Icons for NSGo](../nsgo). See [Credits](#credits).

## Line and Duotone

```go
import (
    "github.com/kubai087/kubai-icons/packages/mygo/line"
    "github.com/kubai087/kubai-icons/packages/mygo/duotone"
)
```

```go
outline := line.Camera().View(c, line.Options{Size: 24})
filled := line.Camera().View(c, line.Options{Size: 24, Fill: true})
twoTone := duotone.Camera().View(c, duotone.Options{Size: 24})
```

Both packages animate on hover. Line supports regular weight (stroke width 2) in outline and fill. Set `Color` for the primary color. Duotone derives a lighter tint unless you set `Light`. Use `Still: true` to disable automatic hover or `SVG(options, false)` for a static icon.

## Install

```sh
go get github.com/kubai087/kubai-icons/packages/mygo/kubai@latest
```

Requires Go 1.27.3 and MyGo v0.8.3 or later, as MyGo does. The module's versions are those of the npm packages (tags `packages/mygo/vX.Y.Z`), so a version holds the icons of the same Kubai Icons release; `go get` the module `@latest` again to upgrade.

## Use

Each icon is a function returning a shared `*kubai.Icon`. `View` shows it and plays its motion while the pointer is over it:

```go
import (
	"github.com/egoist/mygo/ui"
	"github.com/kubai087/kubai-icons/packages/mygo/kubai"
)

func sidebar(c *ui.Context) {
	ui.Row(c).Gap(8).Children(func() {
		kubai.Folder().View(c, kubai.Options{Size: 24})
		ui.Text(c, "Documents")
	})
}
```

Names follow upstream's ids in MixedCaps: `folder-plus` is `FolderPlus`, `wifi-off` is `WifiOff`. Every base icon is followed by its badged composites (`FolderCheck`, `BellX`) and, where upstream has one, a slashed `-off` version.

### Options

| Field | Effect |
|---|---|
| `Size` | Side of the icon's canvas in DIPs, 24 by default. The shadow reaches a little past it. |
| `Color` | The accent every colour of the icon derives from, `kubai.DefaultColor` (#5393FF) by default. |
| `Variant` | `kubai.Color`, or `kubai.Soft` for the clear look. |
| `BadgeColor`, `SemanticBadge` | Ink of a corner badge's disc, or each badge's own colour: green for add, red for remove. |
| `Hovered` | Plays the motion as if hovered, so a parent can drive it: `Options{Hovered: row.Hovered()}`. |
| `Still` | Ignores the pointer. |
| `Active` | The toggled state of an icon a click toggles (`Icon.Tap()`), such as a saved bookmark. |
| `NoShadow` | Leaves out the drop shadow. |
| `Label` | Names the icon for assistive technology; without one it is a decoration. |

Motion follows MyGo's reduced-motion preference.

For places that take an SVG rather than an element, such as a menu or tray icon, `Icon.SVG(options, hovered)` returns a `*ui.SVG` of the rest pose or the end of the hover, without the shadow.

### Binary size

Unused icons are left out of the executable. A base icon and its composites share one compressed blob, 1.2 KB at the median and under 16 KB at most, decoded the first time one of them is shown. Package `all` lists every icon by name for galleries and pickers; importing it keeps all of them, which made a test program 3.3 MB larger.

## Gallery

Run the gallery example natively:

```sh
go run github.com/kubai087/kubai-icons/packages/mygo/examples/gallery@latest
```

It starts on the base icons, with each one's badged and slashed versions in its details; a search looks through every version, and the switch shows them all in the grid. Browse by category, search by name (Chinese names too, `all.Entry.Zh`), pick an accent, the soft look and a size, and hover an icon to play it. The icons in view also play on their own, one after another, and choosing one, with a click, a tap or the arrows, plays it once. Click one for a large preview that plays its motion on its own, its Go code with those settings and its badged and slashed versions. It speaks Chinese or English after the system or browser, and holds still where the system asks for less motion. It also builds for the browser (`GOOS=js GOARCH=wasm`), where a link can open an icon or a search: `?icon=folder-plus`, `?q=文件夹`, `?soft`, `?size=48`, `?all` for every version.

![The gallery example](assets/gallery.png)

## How it works

Upstream icons are JavaScript: each declares its layers, a rest and a hover target, and a `draw()` that recomputes its geometry from numbers interpolated between the two. Rather than translate nearly a thousand `draw()` functions, [`packages/go/generate.mjs`](../go/generate.mjs) runs upstream's own renderer at keyframes along each motion and stores the markup as a template with numeric slots. Keyframes are placed adaptively: an interval is split until interpolating its numbers in a straight line stays within 0.04 canvas units (about 0.06 px at 48 px) of what `draw()` gives, so a simple slide needs five keyframes and a damped shake about forty. Swings and pulses, which upstream plays only on the way in, get a separate track for the way back.

At run time, `View` moves progress along upstream's curve (460 ms, `cubic-bezier(.22, 1, .36, 1)`) as it paints, in 64 steps, and asks only to be painted again while it moves (`Painter.AnimationFrame`): an icon playing does not build the view again for each frame, however much else the window holds, and a motion playing again finds the bitmaps it drew before. It interpolates the slots, resolves the colours with a port of upstream's colour derivation and draws the markup with MyGo's SVG renderer. A frame the cache does not hold takes about 0.08 ms to build and parse.

## Differences from upstream

MyGo's SVG renderer draws no filters and no text, so:

- The drop shadow is cast from the whole icon's silhouette, where upstream casts it from the parts it marks: blurred, at upstream's offset and opacity, and drawn with the icon into one bitmap per pose, so that a screen of icons costs one texture each. It is close, not identical.
- The faint inner highlight along the top edge of bodies is left out.
- The text in a few dozen icons (such as `calendar`, `languages`, `quiz` and `ruby-text`, and their composites) is drawn as glyph outlines from Go Bold, which differs a little from the system font upstream uses; the CJK glyphs, 文 and 字, are drawn by hand in strokes of the same weight.
- Keyboard focus does not play the motion by itself; pass `Hovered` from the focused control.

To compare the two, `internal/compare/compare.sh` renders icons with upstream's code through `rsvg-convert` and with this port through MyGo, side by side.

## Layout

| Path | What it holds |
|---|---|
| `kubai/` | The package: the runtime (`kubai.go`, `shadow.go`, and `data_gen.go` and `color_gen.go`, copied from [`packages/go/shared`](../go/shared), which the NSGo package shares) and the generated icons (`icons_gen.go`). |
| `all/` | Every icon by name, for galleries and pickers. |
| `examples/gallery/` | The native gallery. |
| `gen/glyphs/` | Writes the glyph table, [`packages/go/glyphs.json`](../go/glyphs.json). |
| `internal/compare/` | Scripts that render this port and upstream side by side, and the motion GIF. |
| `internal/brand/` | Draws the logo and the social preview with this package into `assets/`: `go run ./internal/brand`. |
| `licenses/` | Licences of the icons and the Go fonts. |

## Regenerate

From the repository's root:

```sh
node packages/go/generate.mjs --target mygo
(cd packages/mygo && go test ./...)
```

The icons are generated from the icons in this repository. A pull request that changes icons need not commit the generated files: CI generates them afresh and tests them, and each release's version pull request commits them. `go run ./gen/glyphs > ../go/glyphs.json` rebuilds the glyph table; a character an icon uses that the table lacks fails the generator.

## Release

The package is released with the npm packages: when a release is published, the repository's release workflow tags `packages/mygo/vX.Y.Z` at the npm version, which is all a Go module needs.

## License

MIT for this module's code ([LICENSE](LICENSE)). The icons are from Kubai Icons, MIT licensed by Kubai087 and the Kubai Icons contributors ([licenses/kubai-icons.txt](licenses/kubai-icons.txt)). The glyph outlines come from the Go fonts by Bigelow & Holmes ([licenses/go-fonts.txt](licenses/go-fonts.txt)).

## Credits

Kubai Icons for MyGo was written by [@houko](https://github.com/houko) (小莫, [@suzukaze_haduki](https://x.com/suzukaze_haduki)): the generator that renders every icon with the library's own code at keyframes along its motion, the runtime, the shadow, the glyph table and the gallery. Its history up to the move is kept in this repository. You can [sponsor houko](https://github.com/sponsors/houko) on GitHub.

## Related

- [Kubai Icons](https://icons.kubai.design/): the original icons, for React, Vue and SVG.
- [MyGo](https://mygo.run/): desktop apps in Go, with native UI or a web frontend.
- [Awesome MyGo](https://awesomemygo.dev/): apps, UI components, plugins and docs for MyGo.
- [AI Logo](https://ailogo.yldm.ai/): AI and service brand icons for React, Go and CDN.
