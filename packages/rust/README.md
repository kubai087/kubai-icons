# Kubai Icons for Rust

The line style of [Kubai Icons](https://icons.kubai.design/) with its hover motion, for any Rust program that can draw SVG. The crate works out the pose of each part at a time and writes the frame as a standalone SVG string. It runs no JavaScript and depends on no UI toolkit.

```rust
use kubai_icons::{line, Paint, Variant};

let look = line::trash().look(Variant::Outline, 2.0);
let paint = Paint::solid("#1f2937");
let still = look.svg(&paint);              // at rest
let moving = look.svg_at(120.0, &paint);   // 120 ms into its motion
```

- **Icons.** `line` has a function for each icon: `folder-search` is `line::folder_search()`, and a name Rust reserves takes a trailing `_`, as in `line::type_()`. An executable holds only the icons it names. `line::ALL` lists them by name.
- **Looks.** The variants are `Outline`, `LineDuo`, `Fill` and `SolidTint`. The stroke width picks the nearest geometry, as on the web.
- **Motion.** `Look::span` is how long a motion takes. `Player` keeps the state of one icon on screen: it starts on hover, and it stops a looping motion at the end of a cycle.
- **Part of a drawing.** `Look::elements` and `Look::elements_at` leave out the `<svg>` element.

Some icons cut a gap with an SVG `<mask>`, so the renderer has to support masks. `resvg` does.

The layered and two-tone styles, and a badge's semantic colour, are not in this package yet.
