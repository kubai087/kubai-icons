import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { factsTable, needsTable } from "@/learn/compare";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";
import { pascal } from "@/lib/icons";

const HREF = "/docs/compare/bootstrap-icons/";
export const metadata = learnMeta(HREF, "en");

const FACTS = {
  style: "Outline icons, about a third of them also filled",
  grid: "16 grid, with a fixed line weight",
  icons: "More than 2,000, counting filled forms",
  variants: "A `-fill` icon where one exists",
  color: "One color, through currentColor",
  motion: "None built in; icons are static SVG",
  packages: "An icon font with CSS, an SVG sprite and SVG files; community packages wrap them for frameworks",
  license: "MIT",
};

const NEEDS = {
  fill: "Separate icons, for part of the set",
  weight: "Fixed",
  small: "Every icon is drawn on a 16 grid",
  brands: "Included, such as `github` and `slack`",
  font: "Included, with CSS classes",
  frameworks: "Through the icon font or SVG files",
  code: "One small SVG each, or an icon font with its stylesheet",
  design: "A Figma community file",
  missing: "Icons are usually added by the maintainer only",
};

// The Bootstrap Icons name and the Kubai line icon.
const NAMES: [string, string][] = [
  ["house", "home"], ["search", "search"], ["gear", "settings"], ["person", "user"], ["people", "users"],
  ["envelope", "mail"], ["bell", "bell"], ["calendar", "calendar"], ["clock", "clock"], ["trash", "trash"],
  ["folder", "folder"], ["folder2-open", "folder-open"], ["file-text", "file-text"], ["download", "download"], ["upload", "upload"],
  ["heart", "heart"], ["star", "star"], ["bookmark", "bookmark"], ["lock", "lock"], ["unlock", "lock-open"],
  ["key", "key"], ["eye", "eye"], ["eye-slash", "eye-off"], ["camera", "camera"], ["image", "image"],
  ["telephone", "phone"], ["chat", "message-circle"], ["send", "send"], ["share", "share"], ["geo-alt", "map-pin"],
  ["globe", "globe"], ["cart", "shopping-cart"], ["credit-card", "credit-card"], ["gift", "gift"], ["sun", "sun"],
  ["moon", "moon"], ["cloud", "cloud"], ["terminal", "terminal"], ["database", "database"], ["list", "menu"],
  ["funnel", "filter"], ["link", "link"], ["pencil", "pencil"], ["copy", "copy"], ["box-arrow-right", "log-out"],
  ["check-circle", "circle-check"], ["info-circle", "info"], ["rocket", "rocket"], ["three-dots", "more-horizontal"], ["exclamation-triangle", "triangle-alert"],
];

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="Bootstrap Icons is the icon set of the Bootstrap project, drawn on a 16 grid and used as an icon font, a sprite or SVG files. It works with or without Bootstrap. Kubai Icons has line, two-tone and layered color icons with hover motion. This page lists what each offers, and how to move a project from Bootstrap Icons to Kubai Icons.">
        {page.title}
      </Title>
      <h2>At a glance</h2>
      {factsTable("Bootstrap Icons", FACTS)}
      <h2>By need</h2>
      {needsTable("Bootstrap Icons", NEEDS)}
      <h2>Switching from Bootstrap Icons</h2>
      <p>Install the package for your framework. Here it is React:</p>
      <Code lang="bash" code="npm install kubai-icons-react" />
      <p>Bootstrap Icons are most often used as a font, so a switch replaces each <code>&lt;i&gt;</code> with a component. Import from the <code>line</code> path; a <code>-fill</code> icon becomes the same icon with a variant:</p>
      <Code lang="tsx" code={`// Before
<i className="bi bi-house" style={{ fontSize: 24 }} />
<i className="bi bi-heart-fill text-danger" style={{ fontSize: 20 }} />

// After
import { Home, Heart } from "kubai-icons-react/line";

<Home size={24} />
<Heart size={20} variant="fill" className="text-danger" />`} />
      <table>
        <thead><tr><th>Bootstrap Icons</th><th>kubai-icons-react/line</th></tr></thead>
        <tbody>
          <tr><td><code>font-size</code></td><td><code>size</code>, in pixels, default 24</td></tr>
          <tr><td>CSS <code>color</code></td><td><code>color</code>, default <code>currentColor</code>, so the text color still applies</td></tr>
          <tr><td><code>bi-…-fill</code></td><td><code>variant=&quot;fill&quot;</code> on the same icon</td></tr>
          <tr><td><code>aria-label</code></td><td><code>title</code>; without it the icon is hidden from screen readers</td></tr>
        </tbody>
      </table>
      <p>In plain HTML, the web component replaces the <code>&lt;i&gt;</code>: <code>&lt;kubai-icon name=&quot;home&quot; icon-style=&quot;line&quot;&gt;</code>; see <Link href="/docs/guides/no-build/">No build step</Link>. At 16 pixels, compare the line icons with the <Link href="/docs/guides/duotone/">two-tone style</Link>, which is drawn on the same 16 grid as Bootstrap Icons.</p>
      <h2>What has no direct equivalent</h2>
      <ul>
        <li><strong>Brand logos.</strong> Keep the Bootstrap Icons logos for those, or use each brand&apos;s own SVG.</li>
        <li><strong>Text formatting and shapes.</strong> Some of its icons for editors, file types and plain shapes have no match.</li>
        <li><strong>Objects outside the line set.</strong> Search the <Link href="/icons/?style=line">line icons</Link>; if the object is missing, use the layered or two-tone icon of the same name, or draw it with the <Link href="/skill/">kubai-line skill</Link>.</li>
      </ul>
      <h2>Name table</h2>
      <p>The closest Kubai line icon for common Bootstrap Icons. The <code>-fill</code> forms map to the same icons with <code>variant=&quot;fill&quot;</code>.</p>
      <table>
        <thead><tr><th>Bootstrap Icons</th><th>kubai-icons-react/line</th></tr></thead>
        <tbody>
          {NAMES.map(([other, kubai]) => (
            <tr key={other}><td><code>{`bi-${other}`}</code></td><td><Link href={`/icons/?style=line&icon=${kubai}`}><code>{pascal(kubai)}</code></Link></td></tr>
          ))}
        </tbody>
      </table>
      <p>For anything else, search the <Link href="/icons/?style=line">icon library</Link> by name or meaning.</p>
      <Faq
        heading="Questions"
        items={[
          { q: "Can I use Bootstrap Icons and Kubai Icons in the same project?", a: "Yes. The packages are independent, so you can switch one screen at a time. The two styles look different side by side, so mixing them in one toolbar is best avoided." },
          { q: "How much does an icon add to the bundle?", a: "Minified and gzipped, the first Kubai icon adds about 4 KB including the shared runtime, and each further icon about 0.6 KB. Icons you do not import are removed." },
          { q: "Do Kubai icons need Bootstrap?", a: "No. They work with any CSS. In a Bootstrap project, text color classes such as `text-danger` set their color, because icons follow `currentColor`." },
          { q: "Can I use Kubai Icons in commercial projects?", a: "Yes. Like Bootstrap Icons, Kubai Icons is MIT licensed, which allows commercial use as long as the license notice is kept." },
        ]}
      />
    </Prose>
  );
}
