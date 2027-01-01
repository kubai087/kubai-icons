//! The line icons, a function each.

mod effect;
mod film;
mod player;

use std::borrow::Cow;
use std::sync::LazyLock;

use serde::Deserialize;

use crate::data::unpack;
use crate::markup::{self, Markup, Paint};
use crate::pose::Layers;
use effect::Effect;
use film::{Moment, Toggle};
pub use player::Player;

// Formatting would only wrap the data.
#[rustfmt::skip]
#[allow(clippy::type_complexity)]
mod icons_gen {
    use super::*;
    include!("icons_gen.rs");
}
pub use icons_gen::*;

/// The stroke width the icons are drawn for.
pub const REGULAR_WIDTH: f64 = 2.0;

/// How a line icon is drawn.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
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

impl Variant {
    /// The variant the generator calls `name`.
    fn named(name: &str) -> Option<Variant> {
        Some(match name {
            "outline" => Variant::Outline,
            "line-duo" => Variant::LineDuo,
            "fill" => Variant::Fill,
            "solid-tint" => Variant::SolidTint,
            _ => return None,
        })
    }
}

/// One icon: a scene for each variant at each stroke width it was drawn at, or
/// two states that have such scenes, and the changes between them.
#[derive(Debug, Clone)]
pub struct Icon {
    scenes: Vec<Scene>,
    toggle: Option<Box<Toggle>>,
}

impl Icon {
    fn unpack(data: &str) -> Icon {
        Icon::packed(data).expect("a generated icon")
    }

    /// Reads an icon that changes from the icon `off` to the icon `on`.
    fn unpack_toggle(data: &str, off: &'static Icon, on: &'static Icon) -> Icon {
        let [off, on] = [off, on].map(|icon| Cow::Borrowed(icon.scenes.as_slice()));
        Icon::changing(Toggle::packed(data, off, on).expect("a generated icon"))
    }

    fn changing(toggle: Toggle) -> Icon {
        Icon {
            scenes: Vec::new(),
            toggle: Some(Box::new(toggle)),
        }
    }

    /// Reads an icon from the packed data the package of a web framework or a
    /// UI toolkit carries for it. That of an icon with two states is followed
    /// by those of the icons it changes between, with spaces between them. The
    /// functions of this module are the way to an icon in Rust.
    #[doc(hidden)]
    pub fn packed(data: &str) -> Result<Icon, String> {
        let Some((films, states)) = data.split_once(' ') else {
            return Icon::from_json(&unpack(data)?);
        };
        let (off, on) = states.split_once(' ').ok_or("a state is missing")?;
        let (off, on) = (Icon::packed(off)?, Icon::packed(on)?);
        let [off, on] = [off, on].map(|icon| Cow::Owned(icon.scenes));
        Toggle::packed(films, off, on).map(Icon::changing)
    }

    /// Reads the list of scenes the generator wrote for an icon.
    fn from_json(json: &str) -> Result<Icon, String> {
        let scenes: Vec<Scene> = serde_json::from_str(json).map_err(|e| e.to_string())?;
        if scenes.is_empty() {
            return Err("an icon needs a scene".into());
        }
        Ok(Icon {
            scenes,
            toggle: None,
        })
    }

    /// The colour that stands for what the icon's corner badge means, as green
    /// for a plus and red for a minus. `None` without such a badge. To use it,
    /// put it in [`Paint::badge`].
    pub fn tone(&self) -> Option<&str> {
        self.scenes.first()?.tone.as_deref()
    }

    /// Whether the icon has an on state, as a microphone that listens or is
    /// muted has, which [`Player::select`] turns on.
    pub fn toggles(&self) -> bool {
        self.toggle.is_some()
    }

    /// How many milliseconds an icon that says something is done, such as a
    /// copy, is meant to stay on for. `None` for any other.
    pub fn back(&self) -> Option<f64> {
        let back = self.toggle.as_ref()?.back();
        (back > 0.0).then_some(back)
    }

    /// The icon in `variant` at stroke width `width`, drawn from whichever of
    /// its geometries is nearest: the first of two as near, as on the web.
    /// A variant the icon has no scene for falls back to its first scene's. An
    /// icon with two states looks as its off state does.
    pub fn look(&self, variant: Variant, width: f64) -> Look<'_> {
        let width = if width > 0.0 && width.is_finite() {
            (width * 1000.0).round() / 1000.0
        } else {
            REGULAR_WIDTH
        };
        if let Some(toggle) = &self.toggle {
            return toggle.look(false, variant, width);
        }
        Look {
            scene: nearest(&self.scenes, variant, width),
            width,
            toggle: None,
            turn: 0.0,
        }
    }
}

/// The scene to draw in `variant` at stroke width `width`, of at least one.
fn nearest(scenes: &[Scene], variant: Variant, width: f64) -> &Scene {
    let variant = if scenes.iter().any(|scene| scene.variant == variant) {
        variant
    } else {
        scenes[0].variant
    };
    let mut best: Option<&Scene> = None;
    for scene in scenes.iter().filter(|scene| scene.variant == variant) {
        if best.is_none_or(|b| (scene.geometry - width).abs() < (b.geometry - width).abs()) {
            best = Some(scene);
        }
    }
    best.unwrap_or(&scenes[0])
}

/// An [`Icon`] in one variant at one stroke width.
#[derive(Debug, Clone, Copy)]
pub struct Look<'a> {
    scene: &'a Scene,
    width: f64,
    /// The icon with two states this is one of, and the variant asked for.
    toggle: Option<(&'a Toggle, Variant)>,
    /// The angle it is turned by.
    turn: f64,
}

impl<'a> Look<'a> {
    /// The on state, or the off state, of an icon that has them.
    fn state(self, on: bool) -> Look<'a> {
        match self.toggle {
            Some((toggle, variant)) => toggle.look(on, variant, self.width),
            None => self,
        }
    }

    /// The change from the state `from` at a moment.
    fn changing(self, moment: Moment, paint: &Paint) -> String {
        markup::document(24, &film::draw(self, moment, paint))
    }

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
        markup::document(24, &self.elements(paint))
    }

    /// The icon `ms` milliseconds into its motion. A motion that does not loop
    /// is at rest from its end on.
    pub fn svg_at(&self, ms: f64, paint: &Paint) -> String {
        markup::document(24, &self.elements_at(ms, paint))
    }

    /// What [`Look::svg`] draws on its 24 by 24 grid, without the `<svg>`
    /// element around it: for a drawing the icon is a part of. An element with
    /// `fill="none"` has to hold it, and [`Paint::ids`] keeps its ids apart from
    /// those of other icons there.
    pub fn elements(&self, paint: &Paint) -> String {
        self.draw(&self.scene.rest(), paint)
    }

    /// What [`Look::svg_at`] draws, as [`Look::elements`] gives it.
    pub fn elements_at(&self, ms: f64, paint: &Paint) -> String {
        self.draw(&self.scene.pose_at(ms), paint)
    }

    fn draw(&self, layers: &Layers, paint: &Paint) -> String {
        let elements = self.scene.markup.write(layers, paint, self.width);
        if self.turn == 0.0 {
            return elements;
        }
        let turn = self.turn;
        format!(r#"<g transform="rotate({turn} 12 12)">{elements}</g>"#)
    }
}

/// The colours of an icon in `ink`, given as red, green and blue: its light
/// tone and its fill are the ink mixed toward white as on the web.
pub fn paint(ink: [u8; 3]) -> Paint {
    Paint {
        light: markup::mixed(ink, 42),
        fill: markup::mixed(ink, 20),
        ..Paint::solid(markup::mixed(ink, 100))
    }
}

#[derive(Debug, Clone, Deserialize)]
struct RawScene {
    svg: String,
    #[serde(default)]
    fx: Vec<Effect>,
    #[serde(default)]
    ghost: Vec<String>,
    #[serde(rename = "v")]
    variant: Option<String>,
    #[serde(rename = "g", default = "regular_width")]
    geometry: f64,
    tone: Option<String>,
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
    tone: Option<String>,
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
            variant: match raw.variant {
                Some(name) => Variant::named(&name).ok_or("unknown variant")?,
                None => Variant::Outline,
            },
            geometry: raw.geometry,
            tone: raw.tone,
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

#[cfg(test)]
mod tests;
