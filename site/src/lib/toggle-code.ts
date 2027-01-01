// Code for a control with a two-state line icon, ready to paste. The button keeps the state and the
// icon shows it; an icon that reports something done keeps its own, and goes back by itself.
import { dartCase, goName, pascal, rustCase, swiftCase, type LineToggle } from "./icons";
import { goColor, swiftColor } from "./native-color";

export const TOGGLE_LANGS = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "svelte", label: "Svelte" },
  { value: "solid", label: "Solid" },
  { value: "js", label: "JS" },
  { value: "react-native", label: "React Native" },
  { value: "swift", label: "Swift" },
  { value: "flutter", label: "Flutter" },
  { value: "rust", label: "Rust" },
  { value: "nsh", label: "NSH (TSX)" },
  { value: "nsh-rust", label: "NSH (Rust)" },
  { value: "mygo", label: "MyGo" },
  { value: "nsgo", label: "NSGo" },
] as const;
/** Where the browser keeps the framework last chosen for code. */
export const LANG_KEY = "kubai-icons:code";
export type ToggleLang = (typeof TOGGLE_LANGS)[number]["value"];

/** Kinds whose button is named after what it does now; the others keep one name and report being pressed. */
export const swapsName = (kind: LineToggle["kind"]) => kind === "mode" || kind === "add" || kind === "done";

type Look = { size?: number; color?: string; strokeWidth?: number; variant?: string };
type Options = { component: string; kind: LineToggle["kind"]; off: string; on: string; look?: Look };

/** A hex color's six digits, unless it is the black that line icons are drawn in anyway. */
const hexOf = (color = "") => { const hex = color.replace("#", "").toUpperCase(); return /^[0-9A-F]{6}$/.test(hex) && hex !== "000000" ? hex : ""; };
const float = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
/** A double-quoted string in Dart, where a dollar sign would begin a value. */
const dart = (s: string) => JSON.stringify(s).replace(/\$/g, "\\$");

/** A value inside a double-quoted attribute. */
const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
/** A single-quoted string inside such an attribute. */
const quoted = (s: string) => `'${attr(s.replace(/\\/g, "\\\\").replace(/'/g, "\\'"))}'`;

/** The settings that differ from the defaults, as attributes: `num` writes the ones that take a number. */
const lookOf = ({ size, color, strokeWidth, variant }: Look, num: (name: string, value: number) => string) => [
  size && size !== 24 ? num("size", size) : "",
  color ? `color="${color}"` : "",
  strokeWidth && strokeWidth !== 2 ? num("strokeWidth", strokeWidth) : "",
  variant && variant !== "outline" ? `variant="${variant}"` : "",
].filter(Boolean).map((s) => ` ${s}`).join("");

export function toggleCode(lang: ToggleLang, { component: C, kind, off, on, look = {} }: Options): string {
  const base = C.replace(/Toggle$/, ""), swaps = swapsName(kind), done = kind === "done", nav = kind === "select";
  // (a feature is on until it is switched off)
  const start = kind === "switch", id = base.replace(/([a-z0-9])(?=[A-Z])/g, "$1-").toLowerCase();
  const jsx = lookOf(look, (k, v) => `${k}={${v}}`);

  if (lang === "react" || lang === "solid") {
    const solid = lang === "solid", get = solid ? "on()" : "on", from = `import { ${C} } from "kubai-icons-${lang}/line/toggles";`;
    if (nav) {
      const current = solid ? "props.current" : "current";
      return `${from}\n\nexport function ${base}(${solid ? "props" : "{ current }"}: { current: boolean }) {\n  return (\n    <a href="/" aria-current={${current} ? "page" : undefined}>\n      <${C} active={${current}} trigger="parent"${jsx} />\n      ${attr(on).replace(/</g, "&lt;").replace(/[{}]/g, (c) => `{"${c}"}`)}\n    </a>\n  );\n}`;
    }
    if (done) return `${from}\n\nexport function ${base}Button(${solid ? "props" : "{ onClick }"}: { onClick: () => void }) {\n  return (\n    <button type="button" aria-label="${attr(off)}" onClick={${solid ? "() => props.onClick()" : "onClick"}}>\n      <${C} trigger="parent"${jsx} />\n    </button>\n  );\n}`;
    const name = swaps ? `aria-label={${get} ? ${JSON.stringify(on)} : ${JSON.stringify(off)}}` : `aria-label="${attr(on)}" aria-pressed={${get}}`;
    return `import { ${solid ? "createSignal" : "useState"} } from "${solid ? "solid-js" : "react"}";\n${from}\n\nexport function ${base}Button() {\n  const [on, setOn] = ${solid ? "createSignal" : "useState"}(${start});\n  return (\n    <button type="button" ${name} onClick={() => setOn(!${get})}>\n      <${C} active={${get}} trigger="parent"${jsx} />\n    </button>\n  );\n}`;
  }

  if (lang === "vue") {
    const vue = lookOf(look, (k, v) => `:${k === "strokeWidth" ? "stroke-width" : k}="${v}"`), from = `import { ${C} } from "kubai-icons-vue/line/toggles";`;
    if (nav) return `<script setup>\n${from}\n\ndefineProps({ current: Boolean });\n</script>\n\n<template>\n  <a href="/" :aria-current="current ? 'page' : undefined">\n    <${C} :active="current" trigger="parent"${vue} />\n    ${attr(on).replace(/</g, "&lt;")}\n  </a>\n</template>`;
    if (done) return `<script setup>\n${from}\n</script>\n\n<template>\n  <button type="button" aria-label="${attr(off)}">\n    <${C} trigger="parent"${vue} />\n  </button>\n</template>`;
    const name = swaps ? `:aria-label="on ? ${quoted(on)} : ${quoted(off)}"` : `aria-label="${attr(on)}" :aria-pressed="on"`;
    return `<script setup>\nimport { ref } from "vue";\n${from}\n\nconst on = ref(${start});\n</script>\n\n<template>\n  <button type="button" ${name} @click="on = !on">\n    <${C} :active="on" trigger="parent"${vue} />\n  </button>\n</template>`;
  }

  if (lang === "svelte") {
    const from = `  import { ${C} } from "kubai-icons-svelte/line/toggles";`;
    if (nav) return `<script>\n${from}\n  let { current } = $props();\n</script>\n\n<a href="/" aria-current={current ? "page" : undefined}>\n  <${C} active={current} trigger="parent"${jsx} />\n  ${attr(on).replace(/</g, "&lt;").replace(/[{}]/g, (c) => `{"${c}"}`)}\n</a>`;
    if (done) return `<script>\n${from}\n  let { onclick } = $props();\n</script>\n\n<button type="button" aria-label="${attr(off)}" {onclick}>\n  <${C} trigger="parent"${jsx} />\n</button>`;
    const name = swaps ? `aria-label={on ? ${JSON.stringify(on)} : ${JSON.stringify(off)}}` : `aria-label="${attr(on)}" aria-pressed={on}`;
    return `<script>\n${from}\n  let on = $state(${start});\n</script>\n\n<button type="button" ${name} onclick={() => (on = !on)}>\n  <${C} active={on} trigger="parent"${jsx} />\n</button>`;
  }

  if (lang === "react-native") {
    const from = `import ${C} from "kubai-icons-react-native/line/toggles/${id}";`, label = `accessibilityLabel="${attr(off)}"`;
    if (nav) return `import { Pressable } from "react-native";\n${from}\n\nexport function ${base}({ current, onPress }: { current: boolean; onPress: () => void }) {\n  return (\n    <Pressable accessibilityRole="tab" accessibilityLabel="${attr(on)}" accessibilityState={{ selected: current }} onPress={onPress}>\n      <${C} active={current}${jsx} />\n    </Pressable>\n  );\n}`;
    if (done) return `import { Pressable } from "react-native";\nimport { KubaiMotionArea } from "kubai-icons-react-native";\n${from}\n\nexport function ${base}Button({ onPress }: { onPress: () => void }) {\n  return (\n    <KubaiMotionArea>\n      <Pressable accessibilityRole="button" ${label} onPress={onPress}>\n        <${C}${jsx} />\n      </Pressable>\n    </KubaiMotionArea>\n  );\n}`;
    const name = swaps ? `accessibilityRole="button" accessibilityLabel={on ? ${JSON.stringify(on)} : ${JSON.stringify(off)}}` : `accessibilityRole="togglebutton" accessibilityLabel="${attr(on)}" accessibilityState={{ checked: on }}`;
    return `import { useState } from "react";\nimport { Pressable } from "react-native";\n${from}\n\nexport function ${base}Button() {\n  const [on, setOn] = useState(${start});\n  return (\n    <Pressable ${name} onPress={() => setOn(!on)}>\n      <${C} active={on}${jsx} />\n    </Pressable>\n  );\n}`;
  }

  const { size: side, color: ink, strokeWidth: stroke, variant: drawn } = look;
  const sized = side && side !== 24 ? side : 0, wide = stroke && stroke !== 2 ? stroke : 0, shape = drawn && drawn !== "outline" ? drawn : "";
  const toggle = `${id}-toggle`, state = done ? "done" : nav ? "current" : "on";

  if (lang === "swift") {
    const icon = (value: string) => `KubaiLineIcon(.${swiftCase(toggle)}, isOn: ${value}${sized ? `, size: ${sized}` : ""}${wide ? `, strokeWidth: ${wide}` : ""}${shape ? `, variant: .${swiftCase(shape)}` : ""}${ink ? swiftColor(ink, "000000") : ""})`;
    const view = (name: string, fields: string, tap: string, value: string, label: string, more: string[]) => `import SwiftUI\nimport KubaiIcons\n\nstruct ${name}: View {\n${fields}\n\n    var body: some View {\n        Button {\n            ${tap}\n        } label: {\n            ${icon(value)}\n        }\n        .accessibilityLabel(${label})${more.map((m) => `\n        ${m}`).join("")}\n    }\n}`;
    const chosen = (value: string) => `.accessibilityAddTraits(${value} ? .isSelected : [])`;
    if (nav) return view(`${base}Button`, "    let isCurrent: Bool\n    let action: () -> Void", "action()", "isCurrent", JSON.stringify(on), [chosen("isCurrent")]);
    if (done) return view(`${base}Button`, "    let action: () -> Void\n    @State private var isDone = false", "action()\n            isDone = true", "isDone", JSON.stringify(off), [".task(id: isDone) {", "    guard isDone else { return }", "    try? await Task.sleep(for: .seconds(1.6))", "    isDone = false", "}"]);
    return view(`${base}Button`, `    @State private var isOn = ${start}`, "isOn.toggle()", "isOn", swaps ? `isOn ? ${JSON.stringify(on)} : ${JSON.stringify(off)}` : JSON.stringify(on), swaps ? [] : [chosen("isOn")]);
  }

  if (lang === "flutter") {
    const hex = hexOf(ink), args = [...(sized ? [`size: ${sized}`] : []), ...(hex ? [`color: const Color(0xFF${hex})`] : []), ...(wide ? [`strokeWidth: ${wide}`] : []), ...(shape ? [`variant: KubaiLineVariant.${dartCase(shape)}`] : [])];
    const icon = (value?: string) => `KubaiLineIcon(${[`KubaiLineToggles.${dartCase(id)}`, ...(value ? [`selected: ${value}`] : []), ...args].join(", ")})`;
    const from = "import 'package:flutter/material.dart';\nimport 'package:kubai_icons/kubai_icons.dart';";
    const still = (name: string, fields: string[], body: string) => `${from}\n\nclass ${name} extends StatelessWidget {\n  const ${name}({super.key, ${fields.map((f) => `required this.${f.split(" ").pop()}`).join(", ")}});\n\n${fields.map((f) => `  final ${f};`).join("\n")}\n\n  @override\n  Widget build(BuildContext context) => ${body};\n}`;
    if (nav) return still(`${base}Button`, ["bool current", "VoidCallback onPressed"], `IconButton(\n    isSelected: current,\n    tooltip: ${dart(on)},\n    onPressed: onPressed,\n    icon: ${icon("current")},\n  )`);
    if (done) return still(`${base}Button`, ["VoidCallback onPressed"], `KubaiMotionArea(\n    child: IconButton(\n      tooltip: ${dart(off)},\n      onPressed: onPressed,\n      icon: ${icon()},\n    ),\n  )`);
    const name = `${base}Button`;
    return `${from}\n\nclass ${name} extends StatefulWidget {\n  const ${name}({super.key});\n\n  @override\n  State<${name}> createState() => _${name}State();\n}\n\nclass _${name}State extends State<${name}> {\n  bool on = ${start};\n\n  @override\n  Widget build(BuildContext context) => IconButton(\n    ${swaps ? "" : "isSelected: on,\n    "}tooltip: ${swaps ? `on ? ${dart(on)} : ${dart(off)}` : dart(on)},\n    onPressed: () => setState(() => on = !on),\n    icon: ${icon("on")},\n  );\n}`;
  }

  // The app draws the button in the other packages: the code is the icon in the state the app keeps.
  if (lang === "rust") {
    const digits = (hexOf(ink) || "000000").match(/../g)!.map((c) => `0x${c}`).join(", ");
    return `use kubai_icons::line;\n\nlet icon = line::${rustCase(toggle)}();\nlet look = icon.look(line::Variant::${pascal(shape || "outline")}, ${float(stroke ?? 2)});\nlet paint = line::paint([${digits}]);\nlet mut player = line::Player::default();\n\n// For each frame, with your clock in milliseconds.\nplayer.select(look, ${state}, now);\nlet (svg, more) = player.frame(look, now, &paint);`;
  }
  const again = done ? "// Set done to false again 1.6 seconds later.\n" : "";
  if (lang === "nsh") return `import { LineIcon, ${C} } from "kubai-icons-nsh/line";\n\n${again}<LineIcon icon={${C}} active={${state}()}${jsx} />`;
  if (lang === "nsh-rust") {
    const hex = hexOf(ink), calls = [`icon(line::${rustCase(toggle)}())`, `active(${state})`, ...(sized ? [`size(${float(sized)})`] : []), ...(wide ? [`stroke_width(${float(wide)})`] : []), ...(shape ? [`variant(LineVariant::${pascal(shape)})`] : []), ...(hex ? [`color(Some(Hsla::from(rgb(0x${hex}))))`] : [])];
    return `use kubai_icons_nsh::{${shape ? "LineVariant, " : ""}line, line_icon};\nuse nsh_core::prelude::*;\n\n${again}${["line_icon()", ...calls].join("\n    .")}`;
  }
  if (lang === "mygo" || lang === "nsgo") {
    const fields = [`Active: ${lang === "mygo" ? state : `func() bool { return ${state} }`}`, ...(sized ? [`Size: ${sized}`] : []), ...goColor(lang, ink ?? "", "000000"), ...(shape ? [`Variant: line.${goName(shape)}`] : []), ...(wide ? [`StrokeWidth: ${wide}`] : [])];
    return `import "github.com/kubai087/kubai-icons/packages/${lang}/line"\n\n${again}line.${goName(toggle)}().View(${lang === "mygo" ? "c, " : ""}line.Options{${fields.join(", ")}})`;
  }

  // Without a framework the icon turns by itself on a click, and says so.
  const { size, color, strokeWidth, variant } = look;
  const fields = [
    ...(nav ? ['active: link.getAttribute("aria-current") === "page"'] : start ? ["active: true"] : []),
    'trigger: "parent"',
    ...(size && size !== 24 ? [`size: ${size}`] : []), ...(color ? [`color: "${color}"`] : []),
    ...(strokeWidth && strokeWidth !== 2 ? [`strokeWidth: ${strokeWidth}`] : []), ...(variant && variant !== "outline" ? [`variant: "${variant}"`] : []),
    ...(nav || done ? [] : [swaps ? `onActiveChange: (on) => button.setAttribute("aria-label", on ? ${JSON.stringify(on)} : ${JSON.stringify(off)})` : 'onActiveChange: (on) => button.setAttribute("aria-pressed", String(on))']),
  ];
  const host = nav ? "link" : "button";
  return `import { createIcon } from "kubai-icons";\nimport { ${C} } from "kubai-icons/line/toggles";\n\nconst ${host} = document.querySelector("#${id}");\n${host}.prepend(createIcon(${C}, {\n${fields.map((f) => `  ${f},`).join("\n")}\n}));`;
}
