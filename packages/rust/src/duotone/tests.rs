use std::collections::BTreeMap;

use super::*;
use crate::reference::{near, numbers, read, report, Frame};

/// A layer that turns, and one that only shows while the icon is hovered.
const CHECK: &str = r##"[{"svg":"<g@{a}/><path stroke=\"@ink\"@d{b;4}/><g@{b}/>",
    "moves":{"a":{"r":[20,-10],"o":[8,2]},"b":{"rest":{"w":0,"a":0},"w":1,"a":1}}}]"##;

fn icon(json: &str) -> Icon {
    Icon::from_json(json).expect("icon")
}

fn ink() -> Paint {
    Paint::solid("#fff")
}

#[test]
fn an_icon_holds_its_pose_until_the_hover_is_over() {
    let icon = icon(CHECK);
    assert_eq!(icon.span(), 590.0);
    let rest = icon.svg(&ink());
    assert!(rest.contains(r#"viewBox="0 0 16 16""#) && !rest.contains("transform"));
    assert!(rest.contains(r#"opacity="0" stroke-opacity="0""#));
    let held = icon.svg_at(icon.span(), &ink());
    assert!(held.contains("rotate(-10)") && !held.contains("opacity"));

    let mut player = Player::default();
    assert_eq!(player.frame(&icon, 0.0, &ink()), (rest.clone(), false));
    player.hover(&icon, true, 100.0);
    assert_eq!(player.frame(&icon, 100.0, &ink()), (rest.clone(), true));
    assert_eq!(player.frame(&icon, 9000.0, &ink()), (held.clone(), false));
    player.hover(&icon, false, 9000.0);
    assert_eq!(player.frame(&icon, 9000.0, &ink()), (held, true));
    assert_eq!(player.frame(&icon, 9360.0, &ink()), (rest, false));
}

#[test]
fn a_change_of_the_hover_starts_from_where_the_icon_is() {
    let icon = icon(CHECK);
    let mut player = Player::default();
    player.hover(&icon, true, 0.0);
    let before = player.frame(&icon, 150.0, &ink()).0;
    player.hover(&icon, false, 150.0);
    assert_eq!(player.frame(&icon, 150.0, &ink()).0, before);
    assert_ne!(player.frame(&icon, 200.0, &ink()).0, before);
}

#[test]
fn less_motion_goes_straight_to_the_pose() {
    let icon = icon(CHECK);
    let mut player = Player::default();
    player.jump(true);
    let held = icon.svg_at(icon.span(), &ink());
    assert_eq!(player.frame(&icon, 0.0, &ink()), (held, false));
    player.jump(false);
    assert_eq!(player.frame(&icon, 0.0, &ink()), (icon.svg(&ink()), false));
}

#[test]
fn a_definition_the_runtime_cannot_play_is_refused() {
    for json in [
        "[]",
        r#"[{"svg":"@what"}]"#,
        r#"[{"svg":"","ms":0}]"#,
        r#"[{"svg":"","moves":{"a":{"x":"far"}}}]"#,
    ] {
        assert!(Icon::from_json(json).is_err(), "{json}");
    }
}

#[test]
fn the_light_tone_is_the_ink_over_white() {
    assert_eq!(paint([0x5A, 0x76, 0xF2]).light, "#BDC8FA");
}

#[derive(Deserialize)]
struct Recording {
    duration: f64,
    scenarios: BTreeMap<String, Scenario>,
}

#[derive(Deserialize)]
struct Scenario {
    events: Vec<(f64, bool)>,
    frames: Vec<Frame>,
}

#[test]
fn every_frame_matches_the_web() {
    let Some(recordings) = read::<BTreeMap<String, Recording>>("motion-reference.json") else {
        return;
    };
    assert_eq!(recordings.len(), ALL.len());
    let mut failures = Vec::new();
    let mut compared = 0;
    for (name, icon) in ALL {
        let (icon, recording) = (icon(), &recordings[name]);
        assert_eq!(icon.span(), recording.duration, "{name}");
        for (scenario, Scenario { events, frames }) in &recording.scenarios {
            let mut player = Player::default();
            let mut events = events.iter().peekable();
            for frame in frames {
                while let Some((at, hovered)) = events.next_if(|(at, _)| *at <= frame.t) {
                    player.hover(icon, *hovered, *at);
                }
                let layers = icon.layers(&player.held(icon, frame.t));
                for (layer, web) in &frame.layers {
                    let pose = layers[layer];
                    let transform = vec![
                        pose.origin[0] + pose.x,
                        pose.origin[1] + pose.y,
                        pose.rotate,
                        pose.scale * pose.scale_x,
                        pose.scale * pose.scale_y,
                    ];
                    for (attribute, ours) in [
                        ("transform", transform),
                        ("opacity", pose.alpha.into_iter().collect()),
                        ("stroke-dasharray", pose.drawn.into_iter().collect()),
                    ] {
                        // The web writes them from the first motion on.
                        let Some(web) = web.get(attribute).map(|text| numbers(text)) else {
                            continue;
                        };
                        let clamped = |x: f64| match attribute {
                            "transform" => x,
                            _ => x.clamp(0.0, 1.0),
                        };
                        compared += 1;
                        if ours.is_empty()
                            || !ours.iter().zip(&web).all(|(a, b)| near(clamped(*a), *b))
                        {
                            failures.push(format!(
                                "{name} {scenario} t={} {layer} {attribute}: web {web:?} here {ours:?}",
                                frame.t
                            ));
                        }
                    }
                }
            }
        }
    }
    println!("{compared} values of {} icons", recordings.len());
    report(&failures);
}
