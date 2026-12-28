//! The icon data the generator packed.

use std::collections::HashMap;

use serde::de::DeserializeOwned;
use serde_json::value::RawValue;

/// Reads the scenes of one icon: JSON, deflated, in base64.
pub(crate) fn unpack<T: DeserializeOwned>(data: &str) -> T {
    serde_json::from_slice(&inflate(data)).expect("generated scenes")
}

/// Reads one icon of several that are packed together, by its name.
pub(crate) fn unpack_one<T: DeserializeOwned>(data: &str, name: &str) -> T {
    let json = inflate(data);
    let icons: HashMap<&str, &RawValue> = serde_json::from_slice(&json).expect("generated icons");
    serde_json::from_str(icons[name].get()).expect("a generated icon")
}

fn inflate(data: &str) -> Vec<u8> {
    miniz_oxide::inflate::decompress_to_vec(&base64(data)).expect("generated data")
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
