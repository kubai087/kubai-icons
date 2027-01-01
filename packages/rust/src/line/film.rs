//! The change of an icon with two states from one to the other. The web's state
//! engine plays it while the package is generated, and `tools/line-film.mjs`
//! keeps what it draws as tracks, which are read here at any time.

use std::borrow::Cow;

use serde::Deserialize;
use serde_json::value::Value;

use super::effect::smooth;
use super::{nearest, Look, Scene, Variant};
use crate::data::unpack;
use crate::markup::{number, Paint};
use crate::pose::{Layers, Pose};

/// How long what is left of a hover motion takes to die away under a change.
const FADE: f64 = 200.0;
/// The stroke widths the films are made for, the regular one first.
const GEOMETRIES: [(usize, f64); 3] = [(1, 2.0), (0, 1.5), (2, 2.5)];
const IDENTITY: [f64; 6] = [1.0, 0.0, 0.0, 1.0, 0.0, 0.0];

/// The scenes of an icon.
pub(super) type Scenes = Cow<'static, [Scene]>;

/// The two states of an icon and the films of its changes.
#[derive(Debug, Clone)]
pub(super) struct Toggle {
    /// The scenes of the off state and of the on state.
    states: [Scenes; 2],
    data: Data,
}

#[derive(Debug, Clone, Deserialize)]
struct Data {
    /// The scenes of a state whose hover motion is not its icon's own.
    #[serde(default)]
    rest: [Option<Vec<Scene>>; 2],
    /// How each state is drawn: `line` is never filled, `fill` always is.
    #[serde(default)]
    v: [String; 2],
    /// The angle the on state is turned by.
    #[serde(default)]
    turn: f64,
    #[serde(default)]
    back: f64,
    #[serde(rename = "t")]
    tracks: Vec<Vec<f64>>,
    #[serde(rename = "d")]
    shapes: Vec<Vec<Stretch>>,
    /// By variant, stroke width and the state the change comes from.
    #[serde(rename = "f")]
    films: [[[Film; 2]; 3]; 4],
}

#[derive(Debug, Clone, Deserialize)]
pub(super) struct Film {
    /// How long it runs.
    #[serde(rename = "l")]
    pub(super) length: f64,
    /// When it looks finished.
    #[serde(rename = "c")]
    pub(super) calm: f64,
    /// 1 when the new state then plays its hover motion.
    #[serde(rename = "o", default)]
    own: u8,
    #[serde(rename = "v")]
    views: Vec<View>,
}

/// One of the two states during a change, or lines that fly off.
#[derive(Debug, Clone, Deserialize)]
struct View {
    /// 2 for lines that fly off, which never run backwards.
    s: u8,
    #[serde(rename = "m")]
    matrix: Option<usize>,
    #[serde(rename = "a")]
    alpha: Option<usize>,
    #[serde(rename = "c")]
    clip: Option<usize>,
    #[serde(rename = "i")]
    items: Vec<Item>,
}

/// A path of a layer.
#[derive(Debug, Clone, Deserialize)]
struct Item {
    #[serde(rename = "k", default)]
    layer: String,
    #[serde(rename = "d")]
    shape: usize,
    #[serde(rename = "m")]
    matrix: Option<usize>,
    #[serde(rename = "a")]
    alpha: Option<usize>,
    /// The share of its stroke that is drawn.
    #[serde(rename = "w")]
    drawn: Option<usize>,
    /// What its stroke width is multiplied by.
    #[serde(rename = "x")]
    wider: Option<usize>,
    #[serde(rename = "f")]
    fill: Option<Ink>,
    #[serde(rename = "s")]
    stroke: Option<Ink>,
    /// The stroke width `b[0]·s + b[1]` for an icon stroke width `s`.
    #[serde(default)]
    b: [f64; 2],
    #[serde(rename = "e", default)]
    even_odd: u8,
    #[serde(rename = "u", default)]
    butt: u8,
    #[serde(rename = "j", default)]
    miter: u8,
    /// The masks it is drawn through, from the outside in.
    #[serde(rename = "q", default)]
    masks: Vec<Vec<Item>>,
}

/// From a time on, a shape with these commands, which goes from its first
/// numbers to the second ones as the track says.
#[derive(Debug, Clone, Deserialize)]
struct Stretch(
    f64,
    String,
    Vec<f64>,
    #[serde(default)] Option<Vec<f64>>,
    #[serde(default)] Option<usize>,
);

/// A colour by name, or a mix of two that a track says the share of. It is
/// read as [`Track`](crate::data::Track) is.
#[derive(Debug, Clone, Deserialize)]
#[serde(try_from = "Value")]
enum Ink {
    Plain(String),
    Mixed(String, String, usize),
}

impl TryFrom<Value> for Ink {
    type Error = serde_json::Error;

    fn try_from(value: Value) -> Result<Ink, Self::Error> {
        match value {
            Value::String(name) => Ok(Ink::Plain(name)),
            _ => serde_json::from_value(value).map(|(a, b, share)| Ink::Mixed(a, b, share)),
        }
    }
}

impl Toggle {
    /// `data` holds the films, `off` and `on` are the icons it changes between.
    pub(super) fn packed(data: &str, off: Scenes, on: Scenes) -> Result<Toggle, String> {
        let json = unpack(data)?;
        let mut data: Data = serde_json::from_str(&json).map_err(|e| e.to_string())?;
        let mut states = [off, on];
        for (state, own) in states.iter_mut().zip(std::mem::take(&mut data.rest)) {
            if let Some(scenes) = own {
                *state = Cow::Owned(scenes);
            }
        }
        Ok(Toggle { states, data })
    }

    pub(super) fn back(&self) -> f64 {
        self.data.back
    }

    /// The state `on` at rest, as it looks in an icon drawn in `variant`.
    pub(super) fn look(&self, on: bool, variant: Variant, width: f64) -> Look<'_> {
        let drawn = match (self.data.v[usize::from(on)].as_str(), variant) {
            ("line", Variant::Fill) => Variant::Outline,
            ("fill", _) => Variant::Fill,
            _ => variant,
        };
        Look {
            scene: nearest(&self.states[usize::from(on)], drawn, width),
            width,
            toggle: Some((self, variant)),
            turn: if on { self.data.turn } else { 0.0 },
        }
    }

    /// The change from the state `from`.
    pub(super) fn film(&self, from: bool, variant: Variant, width: f64) -> &Film {
        let mut best = GEOMETRIES[0];
        for geometry in GEOMETRIES {
            if (geometry.1 - width).abs() < (best.1 - width).abs() {
                best = geometry;
            }
        }
        let variant = match variant {
            Variant::Outline => 0,
            Variant::LineDuo => 1,
            Variant::Fill => 2,
            Variant::SolidTint => 3,
        };
        &self.data.films[variant][best.0][usize::from(from)]
    }

    /// The values of a track at `ms`, or `rest` where there is none.
    fn read<const N: usize>(&self, track: Option<usize>, ms: f64, rest: [f64; N]) -> [f64; N] {
        let Some(track) = track.and_then(|track| self.data.tracks.get(track)) else {
            return rest;
        };
        let mut keys = track.chunks_exact(N + 1);
        let Some(mut from) = keys.next() else {
            return rest;
        };
        for to in keys {
            if ms < to[0] {
                let u = ((ms - from[0]) / (to[0] - from[0])).max(0.0);
                return std::array::from_fn(|i| from[i + 1] + (to[i + 1] - from[i + 1]) * u);
            }
            from = to;
        }
        std::array::from_fn(|i| from[i + 1])
    }

    fn value(&self, track: Option<usize>, ms: f64) -> f64 {
        self.read(track, ms, [1.0])[0]
    }

    /// The commands and the numbers of a shape at `ms`.
    fn outline(&self, shape: usize, ms: f64) -> (&str, Vec<f64>) {
        let Some(stretches) = self.data.shapes.get(shape) else {
            return ("", Vec::new());
        };
        let later = stretches.iter().skip(1);
        let begun = later.take_while(|stretch| stretch.0 <= ms).count();
        let Some(Stretch(_, commands, from, to, track)) = stretches.get(begun) else {
            return ("", Vec::new());
        };
        let Some(to) = to else {
            return (commands.as_str(), from.clone());
        };
        let u = self.value(*track, ms);
        let numbers = from.iter().zip(to).map(|(a, b)| a + (b - a) * u);
        (commands.as_str(), numbers.collect())
    }
}

impl Film {
    /// Whether the new state plays its hover motion at the end.
    pub(super) fn plays_on(&self) -> bool {
        self.own == 1
    }
}

/// Where a change stands.
#[derive(Debug, Clone, Copy)]
pub(super) struct Moment {
    /// The state it comes from.
    pub(super) from: bool,
    /// How far into the film it is.
    pub(super) at: f64,
    /// How long ago it began.
    pub(super) age: f64,
    /// How far into its hover motion the old state was when the change cut it
    /// short.
    pub(super) cut: Option<f64>,
}

/// What a change shows at a moment, without the `<svg>` element around it.
pub(super) fn draw(look: Look<'_>, moment: Moment, paint: &Paint) -> String {
    let Some((toggle, variant)) = look.toggle else {
        return look.elements(paint);
    };
    let (from, age) = (moment.from, moment.age);
    let mut frame = Frame {
        toggle,
        paint,
        width: look.width,
        ms: moment.at,
        poses: Layers::new(),
        defs: String::new(),
        count: 0,
    };
    let old = look.state(from).scene;
    let left = 1.0 - smooth(age / FADE);
    let cut = moment.cut.filter(|_| age < FADE);
    let over = cut.map(|cut| old.pose_at(cut + age));
    if let Some(layers) = &over {
        for (layer, pose) in layers {
            if !old.ghosts.contains(layer) {
                frame.poses.insert(layer.clone(), pose.faded(left));
            }
        }
    }
    let mut body = String::new();
    for view in &toggle.film(from, variant, look.width).views {
        if view.s == 2 {
            frame.ms = age;
            let poses = std::mem::take(&mut frame.poses);
            body.push_str(&frame.view(view));
            frame.poses = poses;
        } else {
            frame.ms = moment.at;
            body.push_str(&frame.view(view));
        }
    }
    // What shows on hover only goes as the rest of that motion does.
    if let Some(layers) = over.filter(|_| !old.ghosts.is_empty()) {
        let markup = &old.markup;
        let ghosts = markup.write_only(&layers, paint, look.width, Some(&old.ghosts));
        body.push_str(&format!(r#"<g opacity="{}">{ghosts}</g>"#, number(left)));
    }
    if frame.defs.is_empty() {
        body
    } else {
        format!("<defs>{}</defs>{body}", frame.defs)
    }
}

/// Writes one frame of a film.
struct Frame<'a> {
    toggle: &'a Toggle,
    paint: &'a Paint,
    width: f64,
    ms: f64,
    /// What is left of the hover motion that the change cut short.
    poses: Layers,
    defs: String,
    /// How many ids are taken.
    count: usize,
}

/// A colour, and the one laid over it with an opacity of `share`.
struct Coat {
    under: String,
    over: String,
    share: Option<f64>,
}

impl Coat {
    fn plain(colour: &str) -> Coat {
        Coat {
            under: colour.into(),
            over: colour.into(),
            share: None,
        }
    }
}

impl Frame<'_> {
    fn id(&mut self) -> String {
        self.count += 1;
        format!("{}film{}", self.paint.ids, self.count)
    }

    fn view(&mut self, view: &View) -> String {
        let all = self.poses.get("all").copied().unwrap_or_default();
        let alpha = self.toggle.value(view.alpha, self.ms) * all.alpha.unwrap_or(1.0);
        let alpha = alpha.clamp(0.0, 1.0);
        if alpha == 0.0 {
            return String::new();
        }
        let mut out = String::from("<g");
        if view.matrix.is_some() {
            out.push_str(&transform(self.toggle.read(view.matrix, self.ms, IDENTITY)));
        }
        out.push_str(&opacity(alpha));
        if let Some(clip) = view.clip {
            let id = self.id();
            let path = path(&self.subpaths(clip, &Pose::default()));
            let clip = format!(r#"<clipPath id="{id}"><path d="{path}"/></clipPath>"#);
            self.defs.push_str(&clip);
            out.push_str(&format!(r#" clip-path="url(#{id})""#));
        }
        out.push('>');
        if all.moves() {
            out.push_str(&format!("<g{}>", transform(all.matrix())));
        }
        for item in &view.items {
            let mut content = self.item(item);
            if content.is_empty() {
                continue;
            }
            for mask in &item.masks {
                content = self.through(mask, &content);
            }
            out.push_str(&content);
        }
        if all.moves() {
            out.push_str("</g>");
        }
        out + "</g>"
    }

    /// Shows `content` where the mask is white.
    fn through(&mut self, mask: &[Item], content: &str) -> String {
        let shapes: String = mask.iter().map(|item| self.item(item)).collect();
        if shapes.is_empty() {
            return content.to_string();
        }
        let id = self.id();
        let mask = format!(
            r##"<mask id="{id}" maskUnits="userSpaceOnUse" x="-6" y="-6" width="36" height="36"><rect x="-6" y="-6" width="36" height="36" fill="#fff"/>{shapes}</mask>"##
        );
        self.defs.push_str(&mask);
        format!(r#"<g mask="url(#{id})">{content}</g>"#)
    }

    /// A path, or nothing where it does not show.
    fn item(&self, item: &Item) -> String {
        let value = |track| self.toggle.value(track, self.ms);
        let pose = self.poses.get(&item.layer).copied().unwrap_or_default();
        let alpha = (value(item.alpha) * pose.alpha.unwrap_or(1.0)).clamp(0.0, 1.0);
        let drawn = value(item.drawn).min(pose.drawn.unwrap_or(1.0));
        // A round cap would leave a dot where a stroke has yet to start.
        let stroke = item.stroke.as_ref().filter(|_| drawn >= 0.01);
        let width = (item.b[0] * self.width + item.b[1]) * value(item.wider);
        let stroke = stroke.filter(|_| width >= 0.0005);
        if alpha < 0.0005 || (item.fill.is_none() && stroke.is_none()) {
            return String::new();
        }

        let subpaths = self.subpaths(item.shape, &pose);
        let mut shape = format!(r#"<path d="{}""#, path(&subpaths));
        if item.even_odd == 1 {
            shape.push_str(r#" fill-rule="evenodd""#);
        }
        if stroke.is_some() {
            let join = if item.miter == 1 { "miter" } else { "round" };
            shape.push_str(&format!(
                r#" stroke-width="{}" stroke-linejoin="{join}""#,
                number(width)
            ));
            if item.butt != 1 {
                shape.push_str(r#" stroke-linecap="round""#);
            }
            if drawn < 1.0 {
                let length: f64 = subpaths.iter().map(|subpath| length(subpath)).sum();
                shape.push_str(&format!(
                    r#" stroke-dasharray="{} {}""#,
                    number(drawn * length),
                    number(length + 1.0)
                ));
            }
        }

        let mut matrix = self.toggle.read(item.matrix, self.ms, IDENTITY);
        if pose.moves() {
            matrix = times(pose.matrix(), matrix);
        }
        let place = if matrix == IDENTITY {
            String::new()
        } else {
            transform(matrix)
        };
        let place = place + &opacity(alpha);
        let (fill, stroke) = (self.coat(item.fill.as_ref()), self.coat(stroke));
        let under = format!(r#" fill="{}" stroke="{}""#, fill.under, stroke.under);
        let Some(share) = fill.share.or(stroke.share) else {
            return format!("{shape}{under}{place}/>");
        };
        let over = format!(r#" fill="{}" stroke="{}""#, fill.over, stroke.over);
        let share = opacity(share);
        format!("<g{place}>{shape}{under}/>{shape}{over}{share}/></g>")
    }

    /// The points of each subpath, which the layer's pose may bend.
    fn subpaths(&self, shape: usize, pose: &Pose) -> Vec<Subpath> {
        let (commands, numbers) = self.toggle.outline(shape, self.ms);
        let ([x, y], [across, down]) = (pose.origin, [pose.bend_x, pose.bend_y]);
        let bent = |p: &[f64]| [x + (p[0] - x) * across, y + (p[1] - y) * down];
        let mut points = numbers.chunks_exact(2).map(bent);
        let mut out: Vec<Subpath> = Vec::new();
        for command in commands.chars() {
            let count = match command {
                'Z' => 0,
                'C' => 3,
                _ => 1,
            };
            if command == 'M' {
                out.push(Subpath::new());
            }
            if let Some(subpath) = out.last_mut() {
                subpath.push((command, points.by_ref().take(count).collect()));
            }
        }
        out
    }

    fn coat(&self, ink: Option<&Ink>) -> Coat {
        let (from, to, share) = match ink {
            None => return Coat::plain("none"),
            Some(Ink::Plain(name)) => return Coat::plain(self.colour(name)),
            Some(Ink::Mixed(from, to, share)) => (self.colour(from), self.colour(to), *share),
        };
        let share = self.toggle.value(Some(share), self.ms).clamp(0.0, 1.0);
        let (Some(a), Some(b)) = (rgb(from), rgb(to)) else {
            // Colours that are not known are mixed by laying one over the other.
            return Coat {
                under: from.into(),
                over: to.into(),
                share: Some(share),
            };
        };
        let mixed = |i: usize| {
            let (a, b) = (f64::from(a[i]), f64::from(b[i]));
            (a + (b - a) * share).round() as u8
        };
        let [r, g, b] = [mixed(0), mixed(1), mixed(2)];
        Coat::plain(&format!("#{r:02X}{g:02X}{b:02X}"))
    }

    fn colour(&self, name: &str) -> &str {
        match name {
            "l" => &self.paint.light,
            "a" => &self.paint.fill,
            "k" => "#000",
            "w" => "#fff",
            _ => match name.strip_prefix('b') {
                Some(_) if self.paint.badge != self.paint.ink => &self.paint.badge,
                Some(under) => self.colour(under),
                None => &self.paint.ink,
            },
        }
    }
}

fn rgb(colour: &str) -> Option<[u8; 3]> {
    let digits = colour.strip_prefix('#').filter(|hex| hex.len() == 6)?;
    let [_, r, g, b] = u32::from_str_radix(digits, 16).ok()?.to_be_bytes();
    Some([r, g, b])
}

fn opacity(alpha: f64) -> String {
    if alpha < 1.0 {
        format!(r#" opacity="{}""#, number(alpha))
    } else {
        String::new()
    }
}

fn transform(matrix: [f64; 6]) -> String {
    let [a, b, c, d, e, f] = matrix.map(|v| (v * 1e5).round() / 1e5 + 0.0);
    format!(r#" transform="matrix({a} {b} {c} {d} {e} {f})""#)
}

/// The matrix that does what `inner` does and then what `outer` does.
fn times(outer: [f64; 6], inner: [f64; 6]) -> [f64; 6] {
    let ([a, b, c, d, e, f], [g, h, i, j, k, l]) = (outer, inner);
    [
        a * g + c * h,
        b * g + d * h,
        a * i + c * j,
        b * i + d * j,
        a * k + c * l + e,
        b * k + d * l + f,
    ]
}

/// A command with its points.
type Step = (char, Vec<[f64; 2]>);
type Subpath = Vec<Step>;

fn path(subpaths: &[Subpath]) -> String {
    let mut out = String::new();
    for (command, points) in subpaths.iter().flatten() {
        out.push(*command);
        for (index, [x, y]) in points.iter().enumerate() {
            if index > 0 {
                out.push(' ');
            }
            out.push_str(&format!("{} {}", number(*x), number(*y)));
        }
    }
    out
}

/// How long a stroke along the subpath is.
fn length(subpath: &[Step]) -> f64 {
    /// How many straight lines a curve is measured as.
    const STEPS: usize = 48;
    let mut length = 0.0;
    let (mut start, mut at) = ([0.0; 2], [0.0; 2]);
    let mut to = |at: &mut [f64; 2], point: [f64; 2]| {
        length += (point[0] - at[0]).hypot(point[1] - at[1]);
        *at = point;
    };
    for (command, points) in subpath {
        match (command, points.as_slice()) {
            ('M', [point]) => (start, at) = (*point, *point),
            ('C', [a, b, c]) => {
                let from = at;
                for step in 1..=STEPS {
                    let u = step as f64 / STEPS as f64;
                    let v = 1.0 - u;
                    let [p, q, r, s] = [v * v * v, 3.0 * v * v * u, 3.0 * v * u * u, u * u * u];
                    let point = |i: usize| p * from[i] + q * a[i] + r * b[i] + s * c[i];
                    to(&mut at, [point(0), point(1)]);
                }
            }
            ('Z', _) => to(&mut at, start),
            (_, [point]) => to(&mut at, *point),
            _ => {}
        }
    }
    length
}

#[cfg(test)]
impl Toggle {
    /// What `tools/line-film-reference.mjs` records of a film at `ms`.
    pub(super) fn numbers(&self, [variant, geometry, from]: [usize; 3], ms: f64) -> Vec<f64> {
        let mut out = Vec::new();
        for view in &self.data.films[variant][geometry][from].views {
            let ms = if view.s == 2 { ms + 20.0 } else { ms };
            out.push(f64::from(view.s));
            out.extend(self.read(view.matrix, ms, IDENTITY));
            out.push(self.value(view.alpha, ms));
            for item in &view.items {
                self.item_numbers(item, ms, &mut out);
            }
        }
        out
    }

    fn item_numbers(&self, item: &Item, ms: f64, out: &mut Vec<f64>) {
        out.extend(self.read(item.matrix, ms, IDENTITY));
        let (_, numbers) = self.outline(item.shape, ms);
        let weighed = numbers.iter().enumerate();
        let sum: f64 = weighed.map(|(i, v)| v * (i % 7 + 1) as f64).sum();
        let tracks = [item.alpha, item.drawn, item.wider];
        out.extend(tracks.map(|track| self.value(track, ms)));
        out.extend([numbers.len() as f64, sum]);
        for item in item.masks.iter().flatten() {
            self.item_numbers(item, ms, out);
        }
    }
}
