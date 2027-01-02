// The two tables of a comparison page. What they say about Kubai Icons is written once, here, so that
// every page says the same; a page brings the other library's side of each row.
// They are plain functions, not components, so that translateTree finds the text of their cells.
import { Fragment } from "react";

/** A row's label and the Kubai side of it, in English and Chinese. */
type Ours = { label: [string, string]; text: [string, string] };

const FACTS = {
  style: { label: ["Style", "风格"], text: ["Line, two-tone solid and layered color icons that share names, and a separate isometric set in five styles", "线性、双色面性和分层彩色图标，三者共用名称；另有一套 2.5D 图标，分五种风格"] },
  grid: { label: ["Grid & stroke", "网格与描边"], text: ["Line: 24 grid, rounded strokes, 2 wide by default. Two-tone: 16 grid, solid", "线性：24 网格，圆角描边，默认粗细 2。双色：16 网格，实心"] },
  icons: { label: ["Icons", "图标数量"], text: ["1,770 line, 934 two-tone, 1,096 layered (3,352 with badged and slashed versions) and 500 isometric", "线性 1,770 个，双色 934 个，分层 1,096 个（含角标与斜线变体共 3,352 个），2.5D 500 个"] },
  variants: { label: ["Variants", "变体"], text: ["Line: outline, line-duo, fill and solid-tint. Layered: color and soft", "线性：outline、line-duo、fill 和 solid-tint。分层：color 和 soft"] },
  color: { label: ["Color", "颜色"], text: ["One accent color; light tones, fill tints and gradients are derived from it", "一个主色，浅色、填充色和渐变都由它派生"] },
  motion: { label: ["Animation", "动效"], text: ["A hover motion in every icon, which code can also start or turn off", "每个图标都有悬停动效，也可以由代码触发或关闭"] },
  size: { label: ["Sizing", "尺寸"], text: ["A size prop in pixels, or CSS", "以像素为单位的 size prop，或使用 CSS"] },
  packages: { label: ["Packages", "软件包"], text: ["React, Vue, Svelte, Solid, plain JavaScript, a web component, static SVG, React Native, SwiftUI, Flutter, Rust and Go. The isometric icons are copied as files", "React、Vue、Svelte、Solid、原生 JavaScript、Web Component、静态 SVG、React Native、SwiftUI、Flutter、Rust 和 Go。2.5D 图标以文件形式复制使用"] },
  license: { label: ["License", "许可证"], text: ["MIT for the icon packages. The isometric icons have a license of their own: free in any product, but not for an icon library", "图标软件包为 MIT。2.5D 图标使用单独的许可证：可以用在任何产品里，不能做成图标库"] },
} satisfies Record<string, Ours>;

const NEEDS = {
  fill: { label: ["Filled icons", "填充图标"], text: ["`variant=\"fill\"` on every line icon, and the two-tone style", "每个线性图标都可以设 `variant=\"fill\"`，另有双色风格"] },
  weight: { label: ["Line weight", "线条粗细"], text: ["Any stroke width above 0 in the line style, set with a prop", "线性风格可取大于 0 的任意值，通过 prop 设置"] },
  small: { label: ["Small sizes", "小尺寸"], text: ["The two-tone style is drawn on a 16 grid", "双色风格在 16 网格上绘制"] },
  brands: { label: ["Brand logos", "品牌图标"], text: ["Not included", "没有"] },
  font: { label: ["Icon font", "图标字体"], text: ["Not included; plain HTML uses the web component or SVG files", "没有，纯 HTML 可使用 Web Component 或 SVG 文件"] },
  frameworks: { label: ["Angular, Preact & Astro", "Angular、Preact 和 Astro"], text: ["Through the web component", "通过 Web Component 使用"] },
  code: { label: ["Code per icon", "每个图标的代码量"], text: ["About 4 KB for the first icon, with the motion runtime, then about 0.6 KB for each (minified and gzipped)", "第一个图标连同动效运行时约 4 KB，之后每个约 0.6 KB（压缩并 gzip 后）"] },
  design: { label: ["Design tools", "设计工具"], text: ["SVG and PNG files from the site; line and two-tone icons also through Iconify's Figma plugin", "从网站获取 SVG 和 PNG 文件；线性和双色图标也可以通过 Iconify 的 Figma 插件使用"] },
  missing: { label: ["An icon that is missing", "缺少需要的图标"], text: ["A coding agent can draw it with the skill; requests are taken on GitHub", "编程 Agent 可以用 Skill 绘制，也可以在 GitHub 上提需求"] },
} satisfies Record<string, Ours>;

type Side<K extends string> = Partial<Record<K, string>>;

/** Text with `code` spans, as elements. */
const inline = (text: string) => text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>));

/** A row shows when the page fills in the other library's side of it. */
function table(rows: Record<string, Ours>, name: string, theirs: Side<string>, zh?: boolean) {
  const lang = zh ? 1 : 0;
  return (
    <table>
      <thead><tr><th /><th>Kubai Icons</th><th>{name}</th></tr></thead>
      <tbody>
        {Object.entries(rows).filter(([key]) => theirs[key]).map(([key, { label, text }]) => (
          <tr key={key}><td className="font-semibold text-foreground lg:whitespace-nowrap">{label[lang]}</td><td>{inline(text[lang])}</td><td>{inline(theirs[key]!)}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

/** What each library is. */
export const factsTable = (name: string, theirs: Side<keyof typeof FACTS>, zh?: boolean) => table(FACTS, name, theirs, zh);
/** What each library offers for a need a project may have. */
export const needsTable = (name: string, theirs: Side<keyof typeof NEEDS>, zh?: boolean) => table(NEEDS, name, theirs, zh);
