# Kubai Icons for Rust

The line and two-tone styles of [Kubai Icons](https://icons.kubai.design/) with their hover motion, for any Rust program that can draw SVG. The crate works out the pose of each part at a time and writes the frame as a standalone SVG string. It runs no JavaScript and depends on no UI toolkit.

## Installing

The crate is not on crates.io. Add it from this repository:

```toml
[dependencies]
kubai-icons = { git = "https://github.com/kubai087/kubai-icons" }
```

`Cargo.lock` keeps the commit it finds until you run `cargo update`. To choose the commit yourself, add `rev = "<commit>"`, or `tag = "<tag>"` for a release that has this package. It needs Rust 1.82 or later.

## Drawing

```rust
use kubai_icons::{duotone, line};

let ink = [0x5A, 0x76, 0xF2];

let trash = line::trash().look(line::Variant::Outline, 2.0);
let still = trash.svg(&line::paint(ink));             // at rest
let moving = trash.svg_at(120.0, &line::paint(ink));  // 120 ms into its motion

let camera = duotone::camera();
let held = camera.svg_at(camera.span(), &duotone::paint(ink));
```

- **Icons.** `line` and `duotone` have a function for each icon: `folder-search` is `line::folder_search()`, and a name that is taken gets a trailing `_`, as in `line::type_()`. An executable holds only the icons it names. `line::ALL` and `duotone::ALL` list them by name.
- **Looks.** A line icon has the variants `Outline`, `LineDuo`, `Fill` and `SolidTint`. The stroke width picks the nearest geometry, as on the web. A two-tone icon has one look.
- **Colours.** `line::paint` and `duotone::paint` mix the light tones from one colour, as on the web. Set the fields of `Paint` for others. `line::Icon::tone` is the colour of what a corner badge means, such as green for a plus: put it in `Paint::badge`.
- **Part of a drawing.** `elements` and `elements_at` leave out the `<svg>` element.
- **Several icons in one document.** Masks and clips have ids, which are global to an SVG document and to an HTML page with SVG inlined in it. Give each icon there a prefix of its own in `Paint::ids`, also when it is the same icon twice:

  ```rust
  use kubai_icons::{line, Paint};

  let paint = line::paint([0x5A, 0x76, 0xF2]);
  let look = line::trash().look(line::Variant::Fill, 2.0);
  let first = look.svg(&Paint { ids: "first-".into(), ..paint.clone() });
  let second = look.svg_at(120.0, &Paint { ids: "second-".into(), ..paint });
  ```

## Motion

`line::Player` and `duotone::Player` keep the state of one icon on screen. Tell the player when the hover changes and ask it for a frame. It also says whether another frame follows, so an icon at rest costs nothing.

```rust
use kubai_icons::duotone;

let icon = duotone::camera();
let paint = duotone::paint([0x5A, 0x76, 0xF2]);
let mut player = duotone::Player::default();
player.hover(icon, true, 0.0);                      // milliseconds on your clock
let (svg, more) = player.frame(icon, 16.0, &paint); // draw it, and ask again if `more`
```

- A line icon plays its motion once and comes back to rest. A looping one stops at the end of a cycle after the hover is over.
- A two-tone icon goes to a pose and holds it while it is hovered. When the hover is over it goes back from wherever it is.

The crate does not read the system's setting for less motion. When it is on, keep a line icon still and use `duotone::Player::jump`.

## Renderers

Some icons cut a gap with an SVG `<mask>`, so the renderer has to support masks. While a stroke is being drawn, its dashes have to start again at each subpath, as SVG 2 says. `resvg` does both.

The layered style is not in this package yet.
