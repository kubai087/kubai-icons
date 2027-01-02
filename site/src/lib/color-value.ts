// Reads a colour value as people paste it from design tools and code: #FF5A1F, FF5A1F, #F51, 0xFF5A1F, rgb(255, 90, 31), 255, 90, 31,
// hsl(16 100% 56%), hsb(16, 88%, 100%), oklch(0.68 0.21 38). Icons are drawn in solid colours, so transparency is left out.

/** Where the value stands in the text, and the same colour as #RRGGBB. */
export type ColorValue = { from: number; to: number; hex: string };

const clamp = (n: number, max = 1) => Math.min(max, Math.max(0, n));
const toHex = (rgb: number[]) => `#${rgb.map((c) => Math.round(clamp(c) * 255).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

/** Full-width signs, as Chinese and Japanese keyboards type them. Each stands for one character, so places stay the same. */
const WIDE: Record<string, string> = { "＃": "#", "（": "(", "）": ")", "，": ",", "、": ",", "％": "%", "．": "." };
export const narrow = (text: string) => text.replace(/[＃（），、％．]/g, (c) => WIDE[c]);

const hslToRgb = (h: number, s: number, l: number) => [0, 8, 4].map((n) => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); });
const hsbToRgb = (h: number, s: number, b: number) => [5, 3, 1].map((n) => { const k = (n + h / 60) % 6; return b - b * s * Math.max(0, Math.min(k, 4 - k, 1)); });
function oklchToRgb(l: number, c: number, h: number) {
  const a = c * Math.cos((h * Math.PI) / 180), b = c * Math.sin((h * Math.PI) / 180);
  const [x, y, z] = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map((v) => v ** 3);
  return [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z]
    .map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
}

/** The colour a function names, from its parts as written. */
function fromParts(model: string, parts: string[]): string | null {
  const [a, b, c] = parts.map(parseFloat), percent = (at: number) => parts[at].endsWith("%");
  if (parts.length < 3 || parts.length > 4 || [a, b, c].some(Number.isNaN)) return null;
  const hue = (n: number) => ((n % 360) + 360) % 360;
  if (model === "rgb") return toHex([a, b, c].map((n, i) => n / (percent(i) ? 100 : 255)));
  if (model === "oklch") return toHex(oklchToRgb(clamp(percent(0) ? a / 100 : a), percent(1) ? b * 0.004 : b, hue(c)));
  // Some tools leave the percent signs out.
  return toHex((model === "hsl" ? hslToRgb : hsbToRgb)(hue(a), clamp(b / 100), clamp(c / 100)));
}

const CALL = /(^|\s)(rgb|hsl|hsb|hsv|oklch)a?\s*\(([^()]*)\)(?=\s)/i;
const LIST = /(^|\s)(\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3})(?=\s)/;
const MARKED = /(^|\s)(?:#|0x)([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?=\s)/i;
const BARE = /(^|\s)([0-9a-f]{8}|[0-9a-f]{6})(?=\s)/gi;
/** Words written with the letters A to F alone. */
const SPELLED = new Set(["facade", "decade", "accede", "efface", "deface", "beaded", "bedded", "faded", "dabbed", "cabbed"]);
/** Whether digits without a # are a colour: letters and digits together, pairs as in 333333 and FFCC00, or letters in capitals. 123456 and "facade" are not. */
const looksHex = (raw: string) => {
  const low = raw.toLowerCase();
  if (SPELLED.has(low)) return false;
  if (/\d/.test(low) && /[a-f]/.test(low)) return true;
  return raw.length === 6 && (/^(.)\1(.)\2(.)\3$/.test(low) || /^[A-F]+$/.test(raw));
};
const long = (digits: string) => `#${(digits.length < 6 ? [...digits].map((d) => d + d).join("") : digits).slice(0, 6)}`.toUpperCase();

/** The first colour value in a text that has a space after it. */
export function findColorValue(text: string): ColorValue | null {
  const at = (m: RegExpMatchArray, hex: string): ColorValue => ({ from: m.index! + m[1].length, to: m.index! + m[0].length, hex });
  const call = text.match(CALL);
  if (call) {
    const model = call[2].toLowerCase().replace("hsv", "hsb"), hex = fromParts(model, call[3].split(/[\s,/]+/).filter(Boolean));
    return hex ? at(call, hex) : null;
  }
  const marked = text.match(MARKED);
  if (marked) return at(marked, long(marked[2]));
  const list = text.match(LIST);
  if (list) { const parts = list[2].split(/\s*,\s*/); if (parts.every((p) => Number(p) <= 255)) return at(list, fromParts("rgb", parts)!); }
  for (const bare of text.matchAll(BARE)) if (looksHex(bare[2])) return at(bare, long(bare[2]));
  return null;
}
