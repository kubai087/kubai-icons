import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import type { Locale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import { Faq } from "@/learn/faq";
import { IsoSample } from "@/learn/iso-sample";
import { learnMeta, learnPage } from "@/learn/pages";

const HREF = "/docs/guides/isometric/";
export const metadata = learnMeta(HREF, "en");

export default function Page({ locale = "en" }: { locale?: Locale } = {}) {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="Everyday objects drawn in isometric view, for feature sections, empty states and slides. Each icon comes in five styles and any color, and moves when pointed at.">
        {page.title}
      </Title>
      <IsoSample />
      <p>Open <Link href="/icons/isometric/">Isometric</Link> in the icon browser to search them, and to switch the style, color and size of all of them at once.</p>
      <h2>Choose a style</h2>
      <table className="stack-phone">
        <thead><tr><th>Style</th><th>Look</th><th>Suits</th><th>Adjustable</th></tr></thead>
        <tbody>
          <tr><td>Draft</td><td>Thin lines on light gray, with one pale accent</td><td>Documentation and dense pages</td><td>Saturation, inner lines, outline</td></tr>
          <tr><td>Accent</td><td>Cool grays with one main color and a shadow on the ground</td><td>Dashboards, hardware and industry</td><td>Saturation, inner lines, highlights, shadow</td></tr>
          <tr><td>Soft</td><td>Studio light, soft shadows and a little clear acrylic</td><td>Product and feature pages</td><td>Saturation, inner lines, highlights</td></tr>
          <tr><td>Facet</td><td>Square corners and hard edges</td><td>Technical and data products</td><td>Saturation, inner lines</td></tr>
          <tr><td>Sticker</td><td>One gradient inside a dark outline</td><td>Places that need to stand out</td><td>Saturation, inner lines, outline</td></tr>
        </tbody>
      </table>
      <p>Every style takes any color. To use one, pick it above the icons, put its name in an image address, or name it when you ask the skill for an icon.</p>
      <p>The advanced settings above the icons change how strong the colors are and how heavy the lines. Each style keeps its own color and settings, so a change to one leaves the others as they are.</p>
      <p><strong>Use in project</strong>, beside these settings, gives you code that follows them: an image to put on a web page, and a prompt that has the skill export the icons.</p>
      <p>Keep to one style in a product. The icons are made for 64 to 200 pixels; below 48, use a <Link href="/docs/guides/duotone/">two-tone</Link> or <Link href="/docs/guides/line/">line</Link> icon.</p>
      <h2>Get an icon</h2>
      <p>Click an icon to open its panel, and set the style, color, line weights and size. There is no package to install. The panel gives you:</p>
      <ul>
        <li><strong>Copy SVG</strong>: a still vector file to paste into code or a design tool.</li>
        <li><strong>Copy animated SVG</strong>: the same file with the hover motion inside.</li>
        <li><strong>Copy image address</strong>: a link that returns the icon as an SVG.</li>
        <li>SVG and PNG downloads, the PNG also at two and three times the size.</li>
      </ul>
      <p>The Accent style has a shadow on the ground. The Shadow switch in the advanced settings turns it off, also in what you copy and download.</p>
      <h2>Animated SVG</h2>
      <p>The motion is CSS inside the SVG, so it needs no script and runs in any framework. Paste the code into the page itself: in an <code>{"<img>"}</code> the icon stands still.</p>
      <p>The icon moves while the pointer is on it, or on the link or button around it. To start it from a card, add <code>data-hover</code> to the card:</p>
      <Code lang="html" code={`<div class="card" data-hover>
  <svg>…</svg>
  <h3>Cloud storage</h3>
</div>`} />
      <p>In React, save the code as a file and import it as text, so that its styles are kept as they are:</p>
      <Code lang="tsx" code={`import cloud from "./cloud.svg?raw"; // Vite

<div data-hover dangerouslySetInnerHTML={{ __html: cloud }} />`} />
      <p>It stays still for visitors who prefer reduced motion.</p>
      <h2>Image address</h2>
      <p>Each icon has an address in every style, for pages without a build step, slides, and agents that place images by link:</p>
      <Code lang="text" code={`${SITE_URL}/api/isometric/soft/cloud.svg?color=7C4DFF&size=256`} />
      <ul>
        <li>The style: <code>draft</code>, <code>accent</code>, <code>soft</code>, <code>facet</code> or <code>sticker</code>.</li>
        <li><code>color</code>: the main color, as a six-digit hex value. Without it, the style uses its own.</li>
        <li><code>saturation</code>: how strong the colors are, in percent, from 0 to 150. Default: 100.</li>
        <li><code>size</code>: width and height in pixels, from 16 to 1024. Default: 128. Lines are drawn to suit the size, so ask for the one you show.</li>
        <li><code>inner</code>: how heavy the lines within the icon are, in percent, from 25 to 200. Default: 100.</li>
        <li><code>edge</code>: the same for the highlights along the edges, in the accent and soft styles.</li>
        <li><code>outer</code>: the same for the outline, in the draft and sticker styles.</li>
        <li><code>dark=1</code>: for dark pages, in the soft style.</li>
        <li><code>shadow=0</code>: no shadow on the ground, in the accent style.</li>
      </ul>
      <p>The names of all icons are in <a href={`${SITE_URL}/data/isometric.json`}>isometric.json</a>.</p>
      <p>For a busy site, save the file and serve it yourself.</p>
      <h2>Apps and other tools</h2>
      <table className="stack-phone">
        <thead><tr><th>Where</th><th>What to use</th></tr></thead>
        <tbody>
          <tr><td>React, Vue, Svelte and plain HTML</td><td>Animated SVG in the page, or a still SVG as an image</td></tr>
          <tr><td>iOS, macOS, Android and Flutter</td><td>PNG at one, two and three times the size. Their SVG readers may leave out the blurs and masks these icons use.</td></tr>
          <tr><td>Figma and Sketch</td><td>Copy SVG and paste it</td></tr>
          <tr><td>PowerPoint, Keynote and email</td><td>PNG</td></tr>
        </tbody>
      </table>
      <h2>Draw your own</h2>
      <p>The icons are drawn with the <Link href="/skill/isometric/">Kubai Icons Isometric skill</Link> for coding agents. Name an object and it draws the icon in all five styles, with its motion.</p>
      <h2>License</h2>
      <p>The isometric icons are free to use in any product, commercial or not, without credit. They are not under the MIT License: they may not be published as an icon set, pack or library. The <Link href="/license/">license page</Link> has the details.</p>
      <Faq
        heading="Questions"
        items={[
          { q: "Is there an npm package?", a: "No. Copy the icons you need, or use their image addresses. The package icons, in the layered, two-tone and line styles, are separate." },
          { q: "Can I use them in a template or a product I sell?", a: "Yes, as part of it. What you may not do is offer the icons themselves, as a set, a library or an icon tool." },
          { q: "Can I change an icon?", a: "Yes. Edit the SVG, or have the skill change the drawing so that every style follows." },
        ]}
      />
    </Prose>
  );
}
