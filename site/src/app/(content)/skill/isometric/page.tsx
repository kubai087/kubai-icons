import Link from "next/link";
import { Banner, Code, Prose, Title } from "@/components/docs/prose";
import { CubeIcon } from "@/components/kit/ui-icons";
import type { Locale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { askIsoSkillPrompt, installIsoSkillPrompt, ISO_SKILL } from "@/lib/site";

export const metadata = pageMeta({ title: "Agent skill for isometric icons", path: "/skill/isometric/", description: "An agent skill for Claude Code and Codex that draws isometric SVG icons: one drawing in five styles, in any color, still or moving on hover." });

export default function Page({ locale = "en" }: { locale?: Locale } = {}) {
  return (
    <Prose>
      <Banner name="isometric" />
      <Title icon={<CubeIcon strokeWidth={2.5} />} lead="Draws new isometric icons that match the ones in the library. Works with Claude Code, Codex and other coding agents.">
        Kubai Icons Isometric skill
      </Title>
      <h2>Overview</h2>
      <p>The skill picks an everyday object for each feature, draws it once in isometric view, and renders that drawing in five styles. Every style can take your own color, and each icon has a light hover motion.</p>
      <p>All the <Link href="/icons/isometric/">isometric icons</Link> of this site come with it as examples. If the object you need is already there, copy it from the icon browser; the <Link href="/docs/guides/isometric/">isometric icons guide</Link> explains how. For flat icons, use the <Link href="/skill/">Kubai Icons skill</Link>.</p>
      <h2>Install</h2>
      <p>The skill is a separate folder, <a href={ISO_SKILL}>styles/isometric</a>, and works without the Kubai Icons skill. It needs Node 18 or later, and Chrome, Chromium or Edge for its self-check. Paste the following into your agent:</p>
      <Code lang="prompt" code={installIsoSkillPrompt(locale)} />
      <h2>Ask for icons</h2>
      <p>Name the objects, or let the agent read your project and choose them. For example:</p>
      <Code lang="prompt" code={askIsoSkillPrompt(locale)} />
      <p>It helps to say:</p>
      <ul>
        <li><strong>Style</strong>: one of the five below. Without one, the agent suggests a style and asks.</li>
        <li><strong>Color</strong>: one main color. The other colors follow from it. Without one, each style uses its own.</li>
        <li><strong>Size</strong>: the size the icons are shown at, from 64 to 200 pixels. Line weights follow the size.</li>
        <li><strong>Motion</strong>: still, or moving on hover.</li>
      </ul>
      <p>Box-shaped objects with a clear outline work best. For an abstract feature, name the object that should stand for it.</p>
      <h2>Choose a style</h2>
      <table className="stack-phone">
        <thead><tr><th>Style</th><th>Name in commands</th><th>Look</th><th>Suits</th></tr></thead>
        <tbody>
          <tr><td>Draft</td><td><code>draft</code></td><td>Thin lines on light gray, with one pale accent</td><td>Documentation and dense pages</td></tr>
          <tr><td>Accent</td><td><code>accent</code></td><td>Cool grays with one main color and a shadow on the ground</td><td>Dashboards, hardware and industry</td></tr>
          <tr><td>Soft</td><td><code>soft</code></td><td>Studio light, soft shadows and a little clear acrylic</td><td>Product and feature pages</td></tr>
          <tr><td>Facet</td><td><code>facet</code></td><td>Square corners and hard edges</td><td>Technical and data products</td></tr>
          <tr><td>Sticker</td><td><code>sticker</code></td><td>One gradient inside a dark outline</td><td>Places that need to stand out</td></tr>
        </tbody>
      </table>
      <p>Keep to one style in a product. The styles share one drawing, so you can change the style later without drawing the icons again.</p>
      <h2>Export</h2>
      <p>The agent exports the icons for you. To do it yourself, run the script in the skill&apos;s folder:</p>
      <Code lang="bash" code={`node export.mjs --style soft --only cloud,lock --primary "#0FBF8C" --size 128 --out ./icons`} />
      <ul>
        <li><code>--style</code>: one style, several separated by commas, or <code>all</code>. Several styles go into a folder each.</li>
        <li><code>--only</code>: the names of the icons. Without it, every icon is exported.</li>
        <li><code>--saturation</code>: how strong the colors are, from 0 to 1.5. Default: 1.</li>
        <li><code>--inner</code>, <code>--edge</code> and <code>--outer</code>: the weight of the inner lines, the bright edges and the outline, from 0.25 to 2. Bright edges are in Accent and Soft, outlines in Draft and Sticker.</li>
        <li><code>--dark</code>: for dark pages, Soft only.</li>
        <li><code>--no-shadow</code>: without the shadow on the ground, Accent only.</li>
      </ul>
      <p>The script writes still SVG files. For icons that move on hover, ask the agent for animated SVG: the motion is CSS inside the file and needs no script on your page.</p>
      <h2>Check</h2>
      <p>The skill checks its own work: color balance, shadows, the range of the motion, and whether anything leaves the canvas. It also takes screenshots for the agent to look through. Without a browser the check can&apos;t run, and the agent says so when it delivers the icons.</p>
      <p>To try the motion yourself, build a preview page and open <code>hover.html</code> from the folder you chose:</p>
      <Code lang="bash" code={`node preview.mjs --style all --only cloud,lock --out ./preview`} />
      <h2>License</h2>
      <p>The skill is source-available under the <Link href="/license/">Kubai Icons License</Link>. Icons drawn with it belong to their author. They may not be published as a general-purpose icon library.</p>
      <p>The icons that come with the skill are free to use in any product, but may not be published as an icon set or library.</p>
    </Prose>
  );
}
