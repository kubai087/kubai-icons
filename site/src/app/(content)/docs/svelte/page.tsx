import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Banner, Prose, Title, Code } from "@/components/docs/prose";

export const metadata = pageMeta({ title: "Animated Svelte icons", path: "/docs/svelte/", description: "Install kubai-icons-svelte and use animated SVG icons as Svelte 5 components, with hover motion, color and badge options." });

export default function Page() {
  return (
    <Prose>
      <Banner name="svelte" />
      <Title lead={<><code>kubai-icons-svelte</code> provides each icon as a Svelte component. It requires Svelte 5.20 or later.</>}>Svelte</Title>
      <h2>Install</h2>
      <Code lang="bash" code="npm install kubai-icons-svelte" />
      <h2>Usage</h2>
      <p>Import an icon by name and use it in a template:</p>
      <Code lang="svelte" code={`<script>
  import { Folder, BellOff } from "kubai-icons-svelte";
</script>

<Folder size={28} color="#6366F1" />
<BellOff variant="soft" title="Muted" />`} />
      <h2>Props</h2>
      <p>Svelte icons use the same props as the <Link href="/docs/react/#props">React props table</Link>, with <code>class</code> for CSS classes. Toggle icons support <code>active</code>, <code>defaultActive</code> and <code>onActiveChange</code>.</p>
      <Code lang="svelte" code={`<script>
  import { Bookmark } from "kubai-icons-svelte";
  let active = $state(false);
</script>

<Bookmark bind:active />`} />
      <p>To decide whether a toggle goes through, bind a getter and a setter instead. The icon calls the setter on each toggle and only changes when the value does:</p>
      <Code lang="svelte" code={`<script>
  import { Bookmark } from "kubai-icons-svelte";
  let active = $state(false);
  let locked = $state(false);
</script>

<Bookmark bind:active={() => active, (value) => { if (!locked) active = value; }} />`} />
      <h2>Styles and import paths</h2>
      <p>Import layered icons from the package root, two-tone icons from <code>/duotone</code>, and line icons from <code>/line</code>. Line icons also support <code>strokeWidth</code>.</p>
      <Code lang="svelte" code={`<script>
  import { Folder } from "kubai-icons-svelte";
  import { Folder as TwoToneFolder } from "kubai-icons-svelte/duotone";
  import { Folder as LineFolder } from "kubai-icons-svelte/line";
</script>

<Folder />
<TwoToneFolder />
<LineFolder strokeWidth={1.75} variant="line-duo" />`} />
      <h2>Trigger from a parent</h2>
      <p>To play the motion when a whole button is hovered or receives keyboard focus, add <code>data-kubai-trigger</code> to the button and <code>trigger=&quot;parent&quot;</code> to the icon:</p>
      <Code lang="svelte" code={`<script>
  import { Trash } from "kubai-icons-svelte";
</script>

<button data-kubai-trigger>
  <Trash size={18} trigger="parent" />
  Delete
</button>`} />
      <p>To skip the marker, set <code>trigger=&quot;auto&quot;</code>: the icon plays from the closest button, link, tab, menu item, switch or listbox option around it. See <Link href="/docs/guides/button-hover/#auto">Play from a button</Link> for the icons it leaves still.</p>
      <h2 id="states">Icons with two states</h2>
      <p>Some line icons turn into another one: a heart fills in, a microphone gets a slash, and Play becomes Pause.</p>
      <p>Import them from <code>kubai-icons-svelte/line/toggles</code>. Your app keeps the state, and the icon shows it through <code>active</code>:</p>
      <Code lang="svelte" code={`<script>
  import { MicToggle } from "kubai-icons-svelte/line/toggles";
  let on = $state(true);
</script>

<button type="button" aria-label="Microphone" aria-pressed={on} onclick={() => (on = !on)}>
  <MicToggle active={on} trigger="parent" />
</button>`} />
      <p>Change the state once per click, in the button&apos;s click handler or through <code>bind:active</code>. If both change it, the icon stays as it was.</p>
      <p>An icon that reports a finished action, such as <code>CopyToggle</code>, needs no state. It shows a check when the button is pressed and goes back after about 1.6 seconds:</p>
      <Code lang="svelte" code={`<button type="button" aria-label="Copy link" onclick={copyLink}>
  <CopyToggle trigger="parent" />
</button>`} />
      <p>The <Link href="/icons/?style=line&category=states">icon browser</Link> has the code for every icon with two states. <Link href="/docs/guides/using-icons/#states">Using icons</Link> explains when to use them and how to name the button.</p>
      <h2>Icons by name</h2>
      <p>Append <code>/dynamic</code> to any style path for <code>DynamicIcon</code>. It renders an empty placeholder on the server and loads the icon in the browser.</p>
      <Code lang="svelte" code={`<script>
  import { DynamicIcon } from "kubai-icons-svelte/dynamic";
  let { name } = $props();
</script>

<DynamicIcon {name} />`} />
      <h2>Server rendering</h2>
      <p>In SvelteKit, named icons render SVG on the server and attach hover motion in the browser. No client-only wrapper is needed.</p>
      <h2>Deep imports</h2>
      <p>Append <code>/icons/&lt;name&gt;</code> to any style path to import one icon as a default export:</p>
      <Code lang="js" code={`import Folder from "kubai-icons-svelte/icons/folder";
import LineFolder from "kubai-icons-svelte/line/icons/folder";`} />
      <p>The Svelte package was contributed by <a href="https://github.com/smile-alive">smile-alive</a>.</p>
    </Prose>
  );
}
