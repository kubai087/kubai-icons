//! The line and two-tone styles of [Kubai Icons](https://icons.kubai.design/),
//! with their motion, as SVG for any renderer.
//!
//! [`line`](mod@line) and [`duotone`] each have a function for every icon of the style,
//! and a `Player` that keeps the motion of one icon on screen. The styles move
//! differently: a line icon plays its motion once or in a loop and comes back
//! to rest, and a two-tone icon goes to a pose, holds it while it is hovered
//! and then goes back.

mod data;
pub mod duotone;
pub mod line;
mod markup;
mod pose;

pub use markup::Paint;

#[cfg(test)]
mod reference;
