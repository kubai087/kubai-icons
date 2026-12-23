//! The line icons, a function each.

use std::sync::LazyLock;

use crate::Icon;

// Formatting would only wrap the data.
#[rustfmt::skip]
#[allow(clippy::type_complexity)]
mod icons_gen {
    use super::*;
    include!("icons_gen.rs");
}
pub use icons_gen::*;

/// Reads the scenes the generator packed for one icon: JSON, deflated, in
/// base64.
fn unpack(data: &str) -> Icon {
    let json = miniz_oxide::inflate::decompress_to_vec(&base64(data)).expect("generated data");
    serde_json::from_slice(&json).expect("generated scenes")
}

fn base64(data: &str) -> Vec<u8> {
    let mut out = Vec::with_capacity(data.len() / 4 * 3);
    let (mut bits, mut held) = (0u32, 0);
    for byte in data.bytes() {
        let value = match byte {
            b'A'..=b'Z' => byte - b'A',
            b'a'..=b'z' => byte - b'a' + 26,
            b'0'..=b'9' => byte - b'0' + 52,
            b'+' => 62,
            b'/' => 63,
            _ => break,
        };
        bits = bits << 6 | u32::from(value);
        held += 6;
        if held >= 8 {
            held -= 8;
            out.push((bits >> held) as u8);
        }
    }
    out
}
