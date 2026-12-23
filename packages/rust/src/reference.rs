//! The motion of the web runtime, as `tools/swift-reference.mjs` records it.

use std::collections::BTreeMap;

use serde::de::DeserializeOwned;
use serde::Deserialize;

/// The tolerance of the other ports.
const TOLERANCE: f64 = 0.0015;

/// Layers by name, and their attributes by name.
pub(crate) type Drawn = BTreeMap<String, BTreeMap<String, String>>;

#[derive(Deserialize)]
pub(crate) struct Frame {
    pub(crate) t: f64,
    pub(crate) layers: Drawn,
}

/// Reads a recording, or `None` when `KUBAI_MOTION_REFERENCE` names no place
/// to look.
pub(crate) fn read<T: DeserializeOwned>(file: &str) -> Option<T> {
    let directory = std::env::var("KUBAI_MOTION_REFERENCE").ok()?;
    let json = std::fs::read_to_string(format!("{directory}/{file}")).expect("reference file");
    Some(serde_json::from_str(&json).expect("recordings"))
}

pub(crate) fn numbers(text: &str) -> Vec<f64> {
    text.split(|c: char| !(c.is_ascii_digit() || matches!(c, '.' | '-')))
        .filter_map(|number| number.parse().ok())
        .collect()
}

pub(crate) fn near(a: f64, b: f64) -> bool {
    (a - b).abs() < TOLERANCE
}

pub(crate) fn report(failures: &[String]) {
    assert!(
        failures.is_empty(),
        "{} differ, such as\n{}",
        failures.len(),
        failures[..failures.len().min(20)].join("\n")
    );
}
