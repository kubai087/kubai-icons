use std::collections::{BTreeMap, BTreeSet};

use super::*;
use crate::pose::Pose;
use crate::reference::{differences, read, report, Frame};

fn icon(json: &str) -> Icon {
    Icon::from_json(json).expect("icon")
}

fn ink() -> Paint {
    Paint::solid("#fff")
}

const LID: &str = r##"[{"svg":"<g data-l=\"lid\"@{lid}><path d=\"M4 6H20\" stroke=\"@ink\" stroke-width=\"@sw{1;0}\"/></g>",
    "fx":[{"t":"keys","on":["lid"],"r":[-12],"o":[20,6]}],"g":2,"v":"outline"}]"##;

#[test]
fn an_icon_at_rest_carries_no_motion() {
    let icon = icon(LID);
    let look = icon.look(Variant::Outline, 2.0);
    let svg = look.svg(&ink());
    assert!(svg.contains(r##"<g data-l="lid"><path d="M4 6H20" stroke="#fff" stroke-width="2"/>"##));
    assert_eq!(look.svg_at(look.span(), &ink()), svg);
    assert_ne!(look.svg_at(150.0, &ink()), svg);
    let inside = svg.strip_suffix("</svg>").unwrap();
    assert!(inside.ends_with(&look.elements(&ink())));
}

#[test]
fn the_nearest_geometry_is_drawn_at_the_width_asked_for() {
    let icon = icon(
        r##"[{"svg":"a@sw{1;0}","g":2},{"svg":"b@sw{1;0}","g":1.5},{"svg":"c@sw{1;0}","g":2.5}]"##,
    );
    let drawn = |width| icon.look(Variant::Outline, width).svg(&ink());
    assert!(drawn(1.0).contains("b1<"));
    assert!(drawn(2.25).contains("a2.25<"), "the first of two as near");
    assert!(drawn(3.0).contains("c3<"));
    assert!(drawn(f64::NAN).contains("a2<"));
}

#[test]
fn a_ghost_shows_only_while_an_effect_says_so() {
    let icon = icon(
        r##"[{"svg":"<g@{line}/>","ghost":["line"],
        "fx":[{"t":"scan","on":["line"]}]}]"##,
    );
    let look = icon.look(Variant::Outline, 2.0);
    assert!(look.svg(&ink()).contains(r#"opacity="0""#));
    assert!(!look.svg_at(200.0, &ink()).contains(r#"opacity="0""#));
}

/// The ids an icon's elements have, and those they refer to.
fn ids(svg: &str) -> (BTreeSet<&str>, BTreeSet<&str>) {
    let after = |start, end| {
        svg.split(start)
            .skip(1)
            .filter_map(move |rest: &str| rest.split(end).next())
            .collect()
    };
    (after(" id=\"", '"'), after("url(#", ')'))
}

#[test]
fn every_id_takes_the_prefix() {
    let plain = paint([0; 3]);
    let prefixed = Paint {
        ids: "__".into(),
        ..plain.clone()
    };
    let check = |name: &str, plain: String, prefixed: String| {
        let (had, _) = ids(&plain);
        let (has, used) = ids(&prefixed);
        let expected: BTreeSet<_> = had.iter().map(|id| format!("__{id}")).collect();
        assert!(has.iter().eq(expected.iter()), "{name}: {has:?}");
        assert!(used.is_subset(&has), "{name}: {used:?} of {has:?}");
        assert_eq!(prefixed.replace("__", ""), plain, "{name}");
        had.len()
    };
    let (mut masked, mut scanned) = (0, 0);
    for (name, icon) in ALL {
        for scene in &icon().scenes {
            let look = Look {
                scene,
                width: 2.0,
                toggle: None,
                turn: 0.0,
            };
            masked += check(name, look.svg(&plain), look.svg(&prefixed));
            let moving = look.svg_at(150.0, &prefixed);
            scanned += usize::from(moving.contains("url(#__scan)"));
            check(name, look.svg_at(150.0, &plain), moving);
        }
    }
    for (name, icon) in TOGGLES {
        let look = icon().look(Variant::Fill, 2.0);
        let mut player = Player::default();
        player.select(look, true, 0.0);
        let svg = |paint| player.frame(look, 150.0, paint).0;
        masked += check(name, svg(&plain), svg(&prefixed));
    }
    for (name, icon) in crate::duotone::ALL {
        masked += check(name, icon().svg(&plain), icon().svg(&prefixed));
    }
    assert!(masked > 0 && scanned > 0);
}

#[test]
fn bending_a_path_scales_its_points_and_turns_its_arcs() {
    let markup = Markup::parse(r#"@[leaf]M6 4h4A2 3 0 0 1 18 9l-1.5.5""#).expect("markup");
    let layers = Layers::from([(
        "leaf".to_string(),
        Pose {
            bend_x: -0.5,
            ..Pose::default()
        },
    )]);
    let svg = markup.write(&layers, &ink(), 2.0);
    assert_eq!(svg, r#"M15 4h-2A1 3 0 0 0 9 9l0.75 0.5""#);
}

#[test]
fn a_definition_the_runtime_cannot_play_is_refused() {
    for json in [
        "[]",
        r#"[{"svg":"@what"}]"#,
        r#"[{"svg":"","fx":[{"t":"spin"}]}]"#,
        r#"[{"svg":"","fx":[{"t":"turn","on":["a","b"],"at":[90]}]}]"#,
        r#"[{"svg":"","fx":[{"t":"keys","on":[]}]}]"#,
    ] {
        assert!(Icon::from_json(json).is_err(), "{json}");
    }
}

#[test]
fn a_motion_plays_to_its_end_after_the_hover_is_over() {
    let icon = icon(LID);
    let look = icon.look(Variant::Outline, 2.0);
    let mut player = Player::default();
    assert_eq!(player.position(look, 0.0), None);
    player.hover(look, true, 1000.0);
    player.hover(look, false, 1100.0);
    assert_eq!(player.position(look, 1200.0), Some(200.0));
    assert_eq!(player.position(look, 1000.0 + look.span()), None);
    player.hover(look, true, 5000.0);
    assert_eq!(player.position(look, 5010.0), Some(10.0));
    player.reset();
    assert_eq!(player.position(look, 5010.0), None);
}

#[test]
fn a_loop_finishes_its_cycle() {
    let icon = icon(r#"[{"svg":"","fx":[{"t":"variable","on":["a","b"]}]}]"#);
    let look = icon.look(Variant::Outline, 2.0);
    assert_eq!((look.span(), look.loops()), (900.0, true));
    let mut player = Player::default();
    player.hover(look, true, 0.0);
    assert_eq!(player.position(look, 2000.0), Some(2000.0));
    player.hover(look, false, 2000.0);
    assert_eq!(player.position(look, 2699.0), Some(2699.0));
    assert_eq!(player.position(look, 2700.0), None);
    player.hover(look, true, 2650.0);
    assert_eq!(player.position(look, 3000.0), Some(3000.0));
}

#[derive(Deserialize)]
struct Recording {
    span: f64,
    loops: bool,
    frames: Vec<Frame>,
}

#[test]
fn every_frame_matches_the_web() {
    let Some(recordings) =
        read::<BTreeMap<String, BTreeMap<String, Recording>>>("line-motion-reference.json")
    else {
        return;
    };
    let icons = BTreeMap::from(ALL);
    assert_eq!(recordings.len(), icons.len());

    let mut failures = Vec::new();
    let mut compared = 0;
    for (name, recording) in &recordings {
        let icon = icons[name.as_str()]();
        for (variant, recording) in recording {
            let drawn = match variant.as_str() {
                "fill" => Variant::Fill,
                _ => Variant::Outline,
            };
            let look = icon.look(drawn, 2.0);
            if (look.span(), look.loops()) != (recording.span, recording.loops) {
                failures.push(format!("{name} {variant}: lasts {}", look.span()));
                continue;
            }
            for frame in &recording.frames {
                compared += 1;
                for difference in differences(&look.svg_at(frame.t, &ink()), &frame.layers) {
                    failures.push(format!("{name} {variant} t={} {difference}", frame.t));
                }
            }
        }
    }
    println!("{compared} frames of {} icons", recordings.len());
    report(&failures);
}

#[derive(Deserialize)]
struct Strokes {
    w: Vec<f64>,
    c: Vec<String>,
}

fn values(svg: &str, attributes: &[&str]) -> BTreeSet<String> {
    attributes
        .iter()
        .flat_map(|attribute| {
            let start = format!(" {attribute}=\"");
            svg.split(&start).skip(1).collect::<Vec<_>>()
        })
        .filter_map(|rest| rest.split('"').next().map(str::to_string))
        .collect()
}

#[test]
fn stroke_widths_and_colours_match_the_web() {
    let Some(recordings) =
        read::<BTreeMap<String, BTreeMap<String, Strokes>>>("line-width-reference.json")
    else {
        return;
    };
    let paint = Paint {
        ink: "#000001".into(),
        light: "#000002".into(),
        fill: "#000003".into(),
        badge: "#000004".into(),
        ids: String::new(),
    };
    let mut failures = Vec::new();
    for (name, icon) in ALL {
        for (look, web) in &recordings[name] {
            let (variant, width) = look.split_once('@').expect("variant@width");
            let variant = Variant::named(variant).expect("variant");
            let svg = icon()
                .look(variant, width.parse().expect("width"))
                .svg(&paint);
            let widths: BTreeSet<_> = web.w.iter().map(f64::to_string).collect();
            let colours: BTreeSet<_> = web.c.iter().cloned().collect();
            let mut ours = values(&svg, &["fill", "stroke"]);
            ours.retain(|colour| colour.len() == 7 && colour.starts_with('#'));
            if values(&svg, &["stroke-width"]) != widths || ours != colours {
                failures.push(format!("{name} {look}: web {widths:?} {colours:?}"));
            }
        }
    }
    report(&failures);
}

#[test]
fn a_badge_can_take_the_colour_of_what_it_means() {
    let tones = ALL.iter().filter_map(|(_, icon)| icon().tone()).count();
    assert!(tones > 0);
    let mut paint = paint([0x5A, 0x76, 0xF2]);
    assert_eq!((&*paint.light, &*paint.fill), ("#BAC5FA", "#DEE4FC"));
    let icon = folder_plus();
    paint.badge = icon.tone().expect("a plus has a tone").into();
    let svg = icon.look(Variant::Outline, 2.0).svg(&paint);
    assert!(svg.contains(&paint.badge) && svg.contains("#5A76F2"));
}

const LOOKS: [Variant; 4] = [
    Variant::Outline,
    Variant::LineDuo,
    Variant::Fill,
    Variant::SolidTint,
];

#[test]
fn the_films_of_the_two_states_read_as_on_the_web() {
    let Some(recordings) = read::<BTreeMap<String, Vec<Vec<f64>>>>("line-toggle-reference.json")
    else {
        return;
    };
    assert_eq!(recordings.len(), TOGGLES.len());
    let mut failures = Vec::new();
    for (name, icon) in TOGGLES {
        let toggle = icon().toggle.as_ref().expect("two states");
        for row in &recordings[name.trim_end_matches("-toggle")] {
            let [variant, geometry, from, ms] = [row[0], row[1], row[2], row[3]];
            let place = [variant, geometry, from].map(|v| v as usize);
            let ours = toggle.numbers(place, ms);
            let same = ours
                .iter()
                .zip(&row[4..])
                .all(|(a, b)| (a - b).abs() < 1e-3);
            if ours.len() != row.len() - 4 || !same {
                failures.push(format!("{name} {place:?} t={ms}"));
            }
        }
    }
    report(&failures);
}

/// A player of an icon that has been on, or off, for long.
fn resting(look: Look<'_>, on: bool) -> Player {
    let mut player = Player::default();
    player.select(look, on, 0.0);
    player.reset();
    player
}

#[test]
fn a_change_ends_in_the_other_state_and_goes_back_the_way_it_came() {
    for (name, icon) in TOGGLES {
        for (variant, from) in LOOKS.into_iter().flat_map(|v| [(v, false), (v, true)]) {
            let look = icon().look(variant, 2.0);
            let paint = paint([0; 3]);
            let still = |on| resting(look, on).frame(look, 0.0, &paint);
            assert!(!still(from).1, "{name} moves at rest");
            let mut player = resting(look, from);
            player.select(look, !from, 0.0);
            assert!(player.frame(look, 120.0, &paint).1, "{name} moves");
            assert_eq!(player.frame(look, 9000.0, &paint), still(!from), "{name}");
            player.select(look, from, 10_000.0);
            player.select(look, !from, 10_090.0);
            assert_eq!(
                player.frame(look, 10_600.0, &paint),
                still(!from),
                "{name} goes back"
            );
        }
    }
}

#[test]
fn a_change_does_not_cut_a_hover_motion_off() {
    let look = bell_toggle().look(Variant::Outline, 2.0);
    let paint = paint([0; 3]);
    let change = |hovered| {
        let mut player = resting(look, true);
        player.hover(look, hovered, 0.0);
        player.select(look, false, 150.0);
        player
    };
    let (mut player, other) = (change(true), change(false));
    let at = |player: &Player, now| player.frame(look, now, &paint);
    assert_ne!(at(&player, 190.0), at(&other, 190.0), "it goes on");
    assert_eq!(at(&player, 400.0), at(&other, 400.0), "it dies away");
    // The pointer was there before, so it sets off no other.
    player.hover(look, true, 4000.0);
    assert!(!at(&player, 4050.0).1);
    player.hover(look, false, 4100.0);
    player.hover(look, true, 4200.0);
    assert!(at(&player, 4250.0).1);
}

#[test]
fn only_an_icon_with_two_states_turns_on() {
    let look = trash().look(Variant::Outline, 2.0);
    let mut player = Player::default();
    player.select(look, true, 0.0);
    assert!(!trash().toggles() && !player.frame(look, 50.0, &ink()).1);
    assert!(mic_toggle().toggles() && mic_toggle().back().is_none());
    assert_eq!(copy_toggle().back(), Some(1600.0));
}

#[test]
fn colours_that_are_not_numbers_mix_too() {
    let paint = Paint {
        light: "silver".into(),
        ..Paint::solid("currentColor")
    };
    for (name, icon) in TOGGLES {
        let look = icon().look(Variant::LineDuo, 2.0);
        let mut player = Player::default();
        player.select(look, true, 0.0);
        let (svg, _) = player.frame(look, 120.0, &paint);
        assert!(
            svg.contains("currentColor") || svg.contains("silver"),
            "{name}"
        );
        assert!(!svg.contains('@') && !svg.contains("NaN"), "{name}");
    }
}
