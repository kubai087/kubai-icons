// What the isometric page remembers in the browser, and the script that applies it before React runs.
import { firstLookTools } from "./first-look";
import { SWATCHES } from "./palette";
import { asset } from "./site";
import { ISO_LINES, sheetSize, WIDE, type IsoLine, type IsoModule, type IsoOptions, type IsoStyle } from "./isometric";

/** The colour that stands for a style's own. */
export const OWN = "own";
export const SIZES = { min: 48, max: 160, step: 8, presets: [64, 96, 128, 160] };
/** How heavy an icon's lines are, in percent. What is missing is as drawn. */
export type IsoLines = Partial<Record<IsoLine, number>>;
export const LINES = { min: 25, max: 200, step: 5 };
/** How strong the colours are, in percent of what is drawn. */
export const SATURATION = { min: 0, max: 150, step: 5 };
/** `colors`, `saturation`, `lines`: each style has its own. What is missing is as drawn. */
export type IsoPrefs = { style: IsoStyle; colors: Partial<Record<IsoStyle, string>>; saturation: Partial<Record<IsoStyle, number>>; size: number; lines: Partial<Record<IsoStyle, IsoLines>>; shadow: boolean };
/** The style that stands on the ground with a shadow, which can be turned off. */
export const SHADED: IsoStyle = "accent";
export const DEFAULTS: IsoPrefs = { style: "draft", colors: {}, saturation: {}, size: 96, lines: {}, shadow: true };
export const KEY = "kubai-icons:isometric";

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const alike = (a: string, b: string) => { const other = channels(b); return channels(a).every((c, i) => Math.abs(c - other[i]) < 30); };
/** The colour that stands in for an accent a style already has as its own. */
const STAND_IN = { name: "Teal", value: "#14B8A6" };
/** The colours offered with a style's own one. An accent that looks the same as that (`same`) is that colour here, and another one stands in its place. */
export const isoColors = (own: string) => {
  const same = SWATCHES.filter((s) => alike(s.value, own)).map((s) => s.value);
  return { same, palette: SWATCHES.map((s) => (same.includes(s.value) ? STAND_IN : s)) };
};

/** The main colour picked for a style, or none where that is its own. */
export const colorOf = ({ id, color }: Pick<IsoModule, "id" | "color">, { colors }: Pick<IsoPrefs, "colors">) => { const picked = colors[id]; return picked && !isoColors(color).same.includes(picked) ? picked : undefined; };
/** What a style is drawn with, apart from the size. Empty where it is as drawn by default. */
export const drawnWith = (style: Pick<IsoModule, "id" | "color">, prefs: Omit<IsoPrefs, "style" | "size">): Omit<IsoOptions, "id" | "size"> => {
  const primary = colorOf(style, prefs), saturation = prefs.saturation[style.id], lines = prefs.lines[style.id] ?? {};
  return {
    ...(primary && { primary }),
    ...(saturation !== undefined && { saturation: saturation / 100 }),
    ...Object.fromEntries(ISO_LINES.flatMap((k) => (lines[k] ? [[k, lines[k] / 100]] : []))),
    ...(style.id === SHADED && !prefs.shadow && { shadow: false }),
  };
};

const picture = (file: string) => asset(`/data/isometric/${file}`);
const shown = ([first, rest]: string[]) => `{--iso-first:url(${picture(first)});--iso-rest:url(${picture(rest)})}`;

/** The pictures of each style's first screen, as rules for the grid. <html> has the last word while isoBoot() speaks for React. */
export const isoFirstCss = (styles: IsoModule[]) => [
  ...styles.flatMap(({ id, sheets, night }) => [
    `.iso-grid[data-iso="${id}"]${shown(sheets)}`,
    ...(night ? [`.dark .iso-grid[data-iso="${id}"]${shown(night)}`] : []),
  ]),
  ...styles.flatMap(({ id, sheets, night }) => [
    `html[data-iso="${id}"] .iso-grid[data-iso]${shown(sheets)}`,
    ...(night ? [`html.dark[data-iso="${id}"] .iso-grid[data-iso]${shown(night)}`] : []),
  ]),
  `html[data-iso="none"] .iso-grid[data-iso]{--iso-first:none;--iso-rest:none}`,
].join("");

/**
 * A script for the page's HTML: until React runs, the controls and the first screen have the style, the colour and the size this browser remembers.
 * The modules that draw are asked for ahead where the sheets do not show what is remembered.
 */
export const isoBoot = (styles: IsoModule[]) => {
  const files = Object.fromEntries(styles.map((s) => [s.id, { first: s.sheets.slice(0, 2).map(picture), ...(s.night && { night: s.night.slice(0, 2).map(picture) }), needs: [s.file, ...s.needs].map(picture) }]));
  const tones = Object.fromEntries(styles.map((s) => { const { same, palette } = isoColors(s.color); return [s.id, { same, all: [s.color, ...palette.map((p) => p.value)] }]; }));
  return `(()=>{${firstLookTools}const d=document.documentElement,f=${JSON.stringify(files)};const s=saved(${JSON.stringify(KEY)}),q=address.get("style"),y=f[q]?q:f[s.style]?s.style:${JSON.stringify(DEFAULTS.style)},o=${JSON.stringify(tones)},t=o[y],c=s.colors?.[y],n=hex(c)?c.toUpperCase():"",i=t.same.includes(n)||!n?0:t.all.indexOf(n,1);d.dataset.iso=address.get("q")||address.get("color")||address.get("category")||i||s.saturation?.[y]>=0||Object.keys(s.lines?.[y]||{}).length||s.shadow===false&&y===${JSON.stringify(SHADED)}?"none":y;if(s.size>=${SIZES.min}&&s.size<=${SIZES.max}){d.style.setProperty("--iso-boot",s.size+"px");if(s.size!==${DEFAULTS.size})number("size",s.size)}
if(y!==${JSON.stringify(DEFAULTS.style)}){pick("style",y);t.all.forEach((c,i)=>{if(c!==o[${JSON.stringify(DEFAULTS.style)}].all[i])add('[data-colors] [data-spot="'+i+'"]{--tone:'+c+'!important;--tone-dark:'+c+'!important}')})}if(i)swatch(i,c);
if(address.get("category"))row(address.get("category"));if(address.get("q"))asked(address.get("q"));done();
const m=()=>{for(const href of f[y].needs)document.head.append(Object.assign(document.createElement("link"),{rel:"modulepreload",href}))},p=(u,k,e)=>{const i=new Image();i.fetchPriority="high";i.onload=()=>{d.dataset[k]="";e&&e()};i.onerror=()=>e&&e();i.src=u};if(d.dataset.iso==="none")m();else{const[a,b]=d.classList.contains("dark")&&f[y].night||f[y].first;p(a,"isoFirst",s.size>(devicePixelRatio>=2?${sheetSize(2)}:${sheetSize(1)}/(devicePixelRatio||1))&&m);if(matchMedia(${JSON.stringify(WIDE)}).matches)p(b,"isoRest")}})()`;
};
