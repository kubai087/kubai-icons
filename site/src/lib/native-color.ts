// A color as the native packages take it, shared by the code of an icon and that of a control.

/** A Go package's color field for a hex color, left out when it is the style's default. */
export function goColor(pkg: "mygo" | "nsgo", color: string, defaultHex: string) {
  const hex = color.replace("#", "").toUpperCase();
  if (!/^[0-9A-F]{6}$/.test(hex) || hex === defaultHex) return [];
  return [`Color: ${pkg === "mygo" ? `ui.Hex("#${hex}")` : `core.RGB(0x${hex})`}`];
}

/** The Swift package's color argument for a hex color, left out when it is the style's default. */
export function swiftColor(color: string, defaultHex?: string) {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  if (!m || (defaultHex && color.replace("#", "").toUpperCase() === defaultHex)) return "";
  const [r, g, b] = m.slice(1).map((h) => Number((parseInt(h, 16) / 255).toFixed(3)));
  return `, color: Color(red: ${r}, green: ${g}, blue: ${b})`;
}
