//! The line style of [Kubai Icons](https://icons.kubai.design/), with its
//! motion, as SVG for any renderer.

mod effect;
pub mod line;
mod markup;
mod player;

use std::collections::HashMap;

use serde::Deserialize;

use effect::Effect;
use markup::Markup;
pub use markup::Paint;
pub use player::Player;

/// The stroke width the icons are drawn for.
pub const REGULAR_WIDTH: f64 = 2.0;

/// How a line icon is drawn.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum Variant {
    /// Lines in one colour.
    #[default]
    Outline,
    /// The inner and key parts in the light tone, under the dark lines.
    LineDuo,
    /// Closed shapes filled, with their details knocked out.
    Fill,
    /// Dark lines over areas filled in a light tone.
    SolidTint,
}

/// One icon: a scene for each variant at each stroke width it was drawn at.
///
/// Deserialize it from the list of scenes the generator wrote for the icon.
#[derive(Debug, Clone, Deserialize)]
#[serde(try_from = "Vec<Scene>")]
pub struct Icon {
    scenes: Vec<Scene>,
}

impl TryFrom<Vec<Scene>> for Icon {
    type Error = &'static str;

    fn try_from(scenes: Vec<Scene>) -> Result<Icon, &'static str> {
        if scenes.is_empty() {
            return Err("an icon needs a scene");
        }
        Ok(Icon { scenes })
    }
}

impl Icon {
    /// Reads the scenes the generator wrote for one icon.
    pub fn from_json(json: &str) -> Result<Icon, serde_json::Error> {
        serde_json::from_str(json)
    }

    /// The icon in `variant` at stroke width `width`, drawn from whichever of
    /// its geometries is nearest: the first of two as near, as on the web.
    /// A variant the icon has no scene for falls back to its first scene's.
    pub fn look(&self, variant: Variant, width: f64) -> Look<'_> {
        let width = if width > 0.0 && width.is_finite() {
            (width * 1000.0).round() / 1000.0
        } else {
            REGULAR_WIDTH
        };
        let variant = if self.scenes.iter().any(|scene| scene.variant == variant) {
            variant
        } else {
            self.scenes[0].variant
        };
        let mut best: Option<&Scene> = None;
        for scene in self.scenes.iter().filter(|scene| scene.variant == variant) {
            if best.is_none_or(|b| (scene.geometry - width).abs() < (b.geometry - width).abs()) {
                best = Some(scene);
            }
        }
        Look {
            scene: best.unwrap_or(&self.scenes[0]),
            width,
        }
    }
}

/// An [`Icon`] in one variant at one stroke width.
#[derive(Debug, Clone, Copy)]
pub struct Look<'a> {
    scene: &'a Scene,
    width: f64,
}

impl Look<'_> {
    /// How long the motion takes, in milliseconds: one cycle, if it loops.
    pub fn span(&self) -> f64 {
        self.scene.span
    }

    /// Whether the motion repeats while the icon is hovered.
    pub fn loops(&self) -> bool {
        self.scene.loops
    }

    /// The icon at rest.
    pub fn svg(&self, paint: &Paint) -> String {
        document(&self.elements(paint))
    }

    /// The icon `ms` milliseconds into its motion. A motion that does not loop
    /// is at rest from its end on.
    pub fn svg_at(&self, ms: f64, paint: &Paint) -> String {
        document(&self.elements_at(ms, paint))
    }

    /// What [`Look::svg`] draws on its 24 by 24 grid, without the `<svg>`
    /// element around it: for a drawing the icon is a part of. An element with
    /// `fill="none"` has to hold it.
    pub fn elements(&self, paint: &Paint) -> String {
        self.draw(&self.scene.rest(), paint)
    }

    /// What [`Look::svg_at`] draws, as [`Look::elements`] gives it.
    pub fn elements_at(&self, ms: f64, paint: &Paint) -> String {
        self.draw(&self.scene.pose_at(ms), paint)
    }

    fn draw(&self, layers: &Layers, paint: &Paint) -> String {
        self.scene.markup.write(layers, paint, self.width)
    }
}

fn document(elements: &str) -> String {
    format!(
        r#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">{elements}</svg>"#
    )
}

#[derive(Debug, Clone, Deserialize)]
struct RawScene {
    svg: String,
    #[serde(default)]
    fx: Vec<Effect>,
    #[serde(default)]
    ghost: Vec<String>,
    #[serde(rename = "v", default)]
    variant: Variant,
    #[serde(rename = "g", default = "regular_width")]
    geometry: f64,
}

fn regular_width() -> f64 {
    REGULAR_WIDTH
}

#[derive(Debug, Clone, Deserialize)]
#[serde(try_from = "RawScene")]
struct Scene {
    markup: Markup,
    effects: Vec<Effect>,
    /// Layers hidden unless an effect shows them.
    ghosts: Vec<String>,
    variant: Variant,
    geometry: f64,
    span: f64,
    loops: bool,
}

impl TryFrom<RawScene> for Scene {
    type Error = String;

    fn try_from(raw: RawScene) -> Result<Scene, String> {
        for effect in &raw.fx {
            effect.check()?;
        }
        Ok(Scene {
            markup: Markup::parse(&raw.svg)?,
            span: raw.fx.iter().map(Effect::span).fold(0.0, f64::max),
            loops: raw.fx.iter().any(Effect::loops),
            effects: raw.fx,
            ghosts: raw.ghost,
            variant: raw.variant,
            geometry: raw.geometry,
        })
    }
}

impl Scene {
    fn rest(&self) -> Layers {
        self.hide_ghosts(Layers::new())
    }

    /// Each effect runs on its own clock, even in the second cycle of a
    /// composite.
    fn pose_at(&self, ms: f64) -> Layers {
        if !self.loops && ms >= self.span {
            return self.rest();
        }
        let mut layers = Layers::new();
        for effect in &self.effects {
            let groups = effect.groups();
            for (index, group) in groups.iter().enumerate() {
                let mut pose = effect.pose(ms, index, groups.len());
                if self.variant == Variant::Fill {
                    pose.grow_instead_of_drawing();
                }
                for layer in group {
                    layers
                        .entry(layer.to_string())
                        .or_default()
                        .compose(&pose, effect.origin());
                }
            }
        }
        self.hide_ghosts(layers)
    }

    fn hide_ghosts(&self, mut layers: Layers) -> Layers {
        for ghost in &self.ghosts {
            let pose = layers.entry(ghost.clone()).or_default();
            pose.alpha.get_or_insert(0.0);
        }
        layers
    }
}

type Layers = HashMap<String, Pose>;

/// Where one layer is.
#[derive(Debug, Clone, Copy, PartialEq)]
struct Pose {
    x: f64,
    y: f64,
    rotate: f64,
    scale: f64,
    scale_x: f64,
    scale_y: f64,
    /// Scales the path coordinates instead of the group, so the stroke keeps
    /// its width while the shape turns.
    bend_x: f64,
    bend_y: f64,
    alpha: Option<f64>,
    /// How much of the stroke is drawn, from 0 to 1.
    drawn: Option<f64>,
    clip_x: Option<f64>,
    clip_y: Option<f64>,
    origin: [f64; 2],
}

const CENTRE: [f64; 2] = [12.0, 12.0];

impl Default for Pose {
    fn default() -> Pose {
        Pose {
            x: 0.0,
            y: 0.0,
            rotate: 0.0,
            scale: 1.0,
            scale_x: 1.0,
            scale_y: 1.0,
            bend_x: 1.0,
            bend_y: 1.0,
            alpha: None,
            drawn: None,
            clip_x: None,
            clip_y: None,
            origin: CENTRE,
        }
    }
}

fn least(a: Option<f64>, b: Option<f64>) -> Option<f64> {
    match (a, b) {
        (Some(a), Some(b)) => Some(a.min(b)),
        (a, b) => a.or(b),
    }
}

impl Pose {
    fn compose(&mut self, other: &Pose, origin: Option<[f64; 2]>) {
        self.x += other.x;
        self.y += other.y;
        self.rotate += other.rotate;
        self.scale *= other.scale;
        self.scale_x *= other.scale_x;
        self.scale_y *= other.scale_y;
        self.bend_x *= other.bend_x;
        self.bend_y *= other.bend_y;
        self.alpha = match (self.alpha, other.alpha) {
            (Some(a), Some(b)) => Some(a * b),
            (a, b) => a.or(b),
        };
        self.drawn = least(self.drawn, other.drawn);
        self.clip_x = least(self.clip_x, other.clip_x);
        self.clip_y = least(self.clip_y, other.clip_y);
        if let Some(origin) = origin {
            self.origin = origin;
        }
    }

    /// A filled shape has no stroke to draw on: it fades and grows in.
    fn grow_instead_of_drawing(&mut self) {
        if let Some(drawn) = self.drawn {
            *self = Pose {
                alpha: Some(drawn),
                scale: 0.7 + 0.3 * drawn,
                ..Pose::default()
            };
        }
    }

    fn moves(&self) -> bool {
        self.x != 0.0
            || self.y != 0.0
            || self.rotate != 0.0
            || self.scale * self.scale_x != 1.0
            || self.scale * self.scale_y != 1.0
    }
}

#[cfg(test)]
mod tests;
