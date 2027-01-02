import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { factsTable, needsTable } from "@/learn/compare";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";
import { pascal } from "@/lib/icons";

const HREF = "/docs/compare/lucide/";
export const metadata = learnMeta(HREF, "en");

const FACTS = {
  style: "Outline icons drawn with a 2px stroke on a 24×24 grid",
  icons: "More than 2,000",
  variants: "One style, with adjustable stroke width",
  color: "One color for the stroke",
  motion: "None built in; icons are static SVG",
  packages: "React, React Native, Vue, Svelte, Preact, Solid, Angular, Astro, plain JavaScript and static SVG",
  license: "ISC",
};

const NEEDS = {
  fill: "Not drawn; the icons are outlines",
  weight: "Any stroke width, set with a prop",
  brands: "None since version 1; Lucide points to Simple Icons",
  font: "Included in `lucide-static`",
  frameworks: "Packages for all three",
  code: "One small SVG each, with no animation runtime",
  design: "A Figma plugin",
  missing: "Requests and contributed icons are taken on GitHub",
};

// The lucide-react export, the Kubai icon, and the icon's page when the Kubai icon is a badged version.
const NAMES: [string, string, string?][] = [
  ["House", "home"], ["Search", "search"], ["Settings", "settings"], ["User", "user"], ["Users", "users"],
  ["UserPlus", "user-plus", "user"], ["Mail", "mail"], ["Bell", "bell"], ["BellOff", "bell-off", "bell"], ["Calendar", "calendar"],
  ["Clock", "clock"], ["Trash", "trash"], ["Folder", "folder"], ["FolderOpen", "folder-open"], ["FileText", "file-text"],
  ["Download", "download"], ["Heart", "heart"], ["Star", "star"], ["Bookmark", "bookmark"], ["Lock", "lock"],
  ["LockOpen", "lock-open"], ["Key", "key"], ["Eye", "eye"], ["EyeOff", "eye-off", "eye"], ["Camera", "camera"],
  ["Image", "image"], ["Phone", "phone"], ["MessageCircle", "message-circle"], ["Send", "send"], ["Share2", "share"],
  ["MapPin", "map-pin"], ["Globe", "globe"], ["ShoppingCart", "shopping-cart"], ["CreditCard", "credit-card"], ["Gift", "gift"],
  ["Sun", "sun"], ["Moon", "moon"], ["Cloud", "cloud"], ["Terminal", "terminal"], ["Database", "database"],
  ["Menu", "menu"], ["Funnel", "filter"], ["Link", "link"], ["Pencil", "pencil"], ["Copy", "copy"],
  ["LogOut", "log-out"], ["CircleCheck", "circle-check"], ["Info", "info"], ["Rocket", "rocket"], ["Ellipsis", "more-horizontal"],
];

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="Lucide is a community-run set of outline icons on a 24 grid. Kubai Icons has line, two-tone and layered color icons with hover motion. This page lists what each offers, and how to move a project from Lucide to Kubai Icons.">
        {page.title}
      </Title>
      <h2>At a glance</h2>
      {factsTable("Lucide", FACTS)}
      <h2>By need</h2>
      {needsTable("Lucide", NEEDS)}
      <h2>Switching from Lucide</h2>
      <p>Install the package for your framework. Here it is React:</p>
      <Code lang="bash" code="npm install kubai-icons-react" />
      <p>Then change the imports. Many names are the same, because both sets use short English names in PascalCase:</p>
      <Code lang="tsx" code={`// Before
import { House, Bell, Settings } from "lucide-react";

// After (line style on the same 24 grid; omit "/line" for layered color icons)
import { Home, Bell, Settings } from "kubai-icons-react/line";`} />
      <p><code>size</code>, <code>color</code> and <code>strokeWidth</code> work the same way in the line style: <code>size</code> sets the width and height in pixels, <code>color</code> defaults to <code>currentColor</code>, and <code>strokeWidth</code> defaults to 2 (drop <code>absoluteStrokeWidth</code>). For filled or two-tone line looks, set <code>variant</code> to <code>&quot;fill&quot;</code>, <code>&quot;line-duo&quot;</code> or <code>&quot;solid-tint&quot;</code>; for layered color icons, import from <code>kubai-icons-react</code> instead. Other SVG props, such as <code>className</code>, pass through. See the <Link href="/docs/guides/line/">line style</Link> and <Link href="/docs/react/">React props</Link>.</p>
      <h2>Name table</h2>
      <p>The closest Kubai icon for common Lucide icons. Recent lucide-react versions also export older names as aliases, such as <code>AlertTriangle</code>.</p>
      <table>
        <thead><tr><th>lucide-react</th><th>kubai-icons-react</th></tr></thead>
        <tbody>
          {NAMES.map(([other, kubai, base]) => (
            <tr key={other}><td><code>{other}</code></td><td><Link href={`/icons/${base ?? kubai}/`}><code>{pascal(kubai)}</code></Link></td></tr>
          ))}
        </tbody>
      </table>
      <p>For anything else, search the <Link href="/icons/">icon library</Link> by name or meaning.</p>
      <Faq
        heading="Questions"
        items={[
          { q: "Can I use Lucide and Kubai Icons in the same project?", a: "Yes. The packages are independent, so you can switch one screen at a time. The two styles look different side by side, so mixing them in one toolbar is best avoided." },
          { q: "Is there an outline style like Lucide's?", a: "Yes. Import from `kubai-icons-react/line` (or `kubai-icons-vue/line`): rounded strokes on a 24 grid with `strokeWidth` defaulting to 2, plus `line-duo`, `fill` and `solid-tint` variants." },
          { q: "How much does an icon add to the bundle?", a: "Minified and gzipped, the first Kubai icon adds about 4 KB including the shared runtime, and each further icon about 0.6 KB. Icons you do not import are removed." },
          { q: "Can I use Kubai Icons in commercial projects?", a: "Yes. Kubai Icons is MIT licensed and Lucide is ISC licensed. Both allow commercial use as long as the license notice is kept." },
        ]}
      />
    </Prose>
  );
}
