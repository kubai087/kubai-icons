import Link from "next/link";
import { Banner, Code, Prose, Title } from "@/components/docs/prose";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Animated Solid icons", path: "/docs/solid/", description: "Install kubai-icons-solid and use animated SVG components in Solid 1.9+ and SolidStart." });

export default function Page() {
  return (
    <Prose>
      <Banner name="solid" />
      <Title lead={<><code>kubai-icons-solid</code> provides animated SVG components for Solid 1.9+ and SolidStart.</>}>
        Solid
      </Title>
      <h2>Install</h2>
      <Code lang="bash" code="npm install kubai-icons-solid" />

      <h2>Usage</h2>
      <Code lang="tsx" code={`import { Folder } from "kubai-icons-solid";

<Folder size={28} color="#6366F1" />`} />

      <h2>Styles and import paths</h2>
      <div data-scrollbar className="overflow-x-auto">
        <table>
          <thead><tr><th>Style</th><th>Import path</th></tr></thead>
          <tbody>
            <tr><td>Layered</td><td><code>kubai-icons-solid</code></td></tr>
            <tr><td><Link href="/docs/guides/duotone/">Two-tone</Link></td><td><code>kubai-icons-solid/duotone</code></td></tr>
            <tr><td><Link href="/docs/guides/line/">Line</Link></td><td><code>kubai-icons-solid/line</code></td></tr>
          </tbody>
        </table>
      </div>
      <p>Append <code>/icons/&lt;name&gt;</code> to any style path for a single default export. Line icons also support <code>strokeWidth</code>.</p>

      <h2>Motion and server rendering</h2>
      <p>Named icons render SVG on the server and attach hover motion in the browser. Use <code>trigger="parent"</code> or <code>trigger="auto"</code> to play the motion from a surrounding button, or control it with <code>hover</code>. Toggle icons support <code>active</code> and <code>onActiveChange</code>.</p>
      <p>Append <code>/dynamic</code> to an import path to use <code>DynamicIcon</code> when the name is known at runtime. It renders its fallback on the server and loads the icon in the browser.</p>
      <Code lang="tsx" code={`import { DynamicIcon } from "kubai-icons-solid/dynamic";

<DynamicIcon name="folder" size={28} />`} />
      <h2 id="states">Icons with two states</h2>
      <p>Some line icons turn into another one: a heart fills in, a microphone gets a slash, and Play becomes Pause.</p>
      <p>Import them from <code>kubai-icons-solid/line/toggles</code>. Your app keeps the state, and the icon shows it through <code>active</code>:</p>
      <Code lang="tsx" code={`import { createSignal } from "solid-js";
import { MicToggle } from "kubai-icons-solid/line/toggles";

export function MicButton() {
  const [on, setOn] = createSignal(true);
  return (
    <button type="button" aria-label="Microphone" aria-pressed={on()} onClick={() => setOn(!on())}>
      <MicToggle active={on()} trigger="parent" />
    </button>
  );
}`} />
      <p>Change the state once per click, in the button&apos;s click handler or through <code>onActiveChange</code>. If both change it, the icon stays as it was.</p>
      <p>An icon that reports a finished action, such as <code>CopyToggle</code>, needs no state. It shows a check when the button is pressed and goes back after about 1.6 seconds:</p>
      <Code lang="tsx" code={`<button type="button" aria-label="Copy link" onClick={copyLink}>
  <CopyToggle trigger="parent" />
</button>`} />
      <p>The <Link href="/icons/?style=line&category=states">icon browser</Link> has the code for every icon with two states. <Link href="/docs/guides/using-icons/#states">Using icons</Link> explains when to use them and how to name the button.</p>
    </Prose>
  );
}
