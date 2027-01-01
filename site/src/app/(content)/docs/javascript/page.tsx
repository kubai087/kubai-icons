import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Banner, Prose, Title, Code } from "@/components/docs/prose";

export const metadata = pageMeta({ title: "JavaScript icons & web component", path: "/docs/javascript/", description: "Create animated SVG icons from plain JavaScript or the kubai-icon web component, with no framework and tree-shakable imports." });

export default function Page() {
  return (
    <Prose>
      <Banner name="javascript" />
      <Title lead={<><code>kubai-icons</code> creates icons from plain JavaScript and provides the <code>&lt;kubai-icon&gt;</code> web component.</>}>
        JavaScript
      </Title>
      <h2>Install</h2>
      <Code lang="bash" code="npm install kubai-icons" />
      <h2>Create an element</h2>
      <p><code>createIcon</code> returns an <code>&lt;svg&gt;</code> element that you can add to the page:</p>
      <Code lang="js" code={`import { createIcon, Folder, MailPlus } from "kubai-icons";

document.querySelector("#toolbar").append(
  createIcon(Folder, { size: 24 }),
  createIcon(MailPlus, { color: "#EC4899", trigger: "parent" })
);`} />
      <p>
        <code>trigger: &quot;parent&quot;</code> and <code>trigger: &quot;auto&quot;</code> work only if you add the icon to the page synchronously after creating it, as in this example. To add an icon later, see <a href="#server-rendering">Render on the server</a> and bind it yourself.
      </p>
      <h2>Styles</h2>
      <p>Import layered icons from <code>kubai-icons</code>, <Link href="/docs/guides/duotone/">two-tone icons</Link> from <code>kubai-icons/duotone</code>, and <Link href="/docs/guides/line/">line icons</Link> from <code>kubai-icons/line</code> (which also accept <code>strokeWidth</code> and the four line variants). Line icons in plain JavaScript projects can also be reshaped from round to sharp with the <Link href="/docs/guides/style-engine/">style engine</Link>.</p>
      <h2 id="states">Icons with two states</h2>
      <p>Some line icons turn into another one: a heart fills in, a microphone gets a slash, and Play becomes Pause.</p>
      <p>Import them from <code>kubai-icons/line/toggles</code>. The icon changes when the button is pressed and reports it through <code>onActiveChange</code>:</p>
      <Code lang="js" code={`import { createIcon } from "kubai-icons";
import { MicToggle } from "kubai-icons/line/toggles";

const button = document.querySelector("#mic");
button.prepend(createIcon(MicToggle, {
  active: true,
  trigger: "parent",
  onActiveChange: (on) => button.setAttribute("aria-pressed", String(on)),
}));`} />
      <p>To change the state from your own code, call <code>{"icon.kubai.state({ active: false })"}</code>. Do not call it in the click handler of the same button, or the two changes cancel out.</p>
      <p>An icon that reports a finished action, such as <code>CopyToggle</code>, needs no state. It shows a check when the button is pressed and goes back after about 1.6 seconds:</p>
      <Code lang="js" code={`import { createIcon } from "kubai-icons";
import { CopyToggle } from "kubai-icons/line/toggles";

document.querySelector("#copy").prepend(createIcon(CopyToggle, { trigger: "parent" }));`} />
      <p>The <Link href="/icons/?style=line&category=states">icon browser</Link> has the code for every icon with two states. <Link href="/docs/guides/using-icons/#states">Using icons</Link> explains when to use them and how to name the button.</p>
      <h2>Replace placeholders</h2>
      <p>Add an element with <code>data-kubai</code> wherever you want an icon, then call <code>replaceIcons</code> to replace each element with its SVG. List every icon you use in the <code>icons</code> option. This example assumes a bundler:</p>
      <Code lang="html" code={`<i data-kubai="folder" data-size="32"></i>
<i data-kubai="calendar-check" data-color="#22C55E"></i>

<script type="module">
  import { replaceIcons, Folder, CalendarCheck } from "kubai-icons";
  replaceIcons({ icons: { Folder, CalendarCheck } });
</script>`} />
      <h2>Use the web component</h2>
      <p>
        Add one script tag to load the component from a CDN. It downloads each icon file the first time that icon is used.
      </p>
      <Code lang="html" code={`<script type="module" src="https://cdn.jsdelivr.net/npm/kubai-icons@0/dist/cdn/element.js"></script>

<kubai-icon name="folder"></kubai-icon>
<kubai-icon name="bell-off" size="32" color="#F97316" variant="soft" label="Muted"></kubai-icon>`} />
      <h2 id="server-rendering">Render on the server</h2>
      <p><code>toSvg</code> returns the icon as an HTML string with no motion:</p>
      <Code lang="js" code={`import { toSvg, Folder } from "kubai-icons";

const html = toSvg(Folder, { size: 24, title: "Files" });`} />
      <p>
        To add motion in the browser, find the rendered <code>&lt;svg&gt;</code> element, pass it to <code>animate</code>, and connect the result to the element that should start the motion:
      </p>
      <Code lang="js" code={`import { animate, bindTrigger, Folder } from "kubai-icons";

const svg = document.querySelector("#files svg");
bindTrigger(svg.parentElement, animate(svg, Folder), Folder);`} />
      <p>To find that element the way <code>trigger: &quot;auto&quot;</code> does, use <code>triggerHost</code>. It returns <code>null</code> when the icon should stay still:</p>
      <Code lang="js" code={`import { animate, bindTrigger, triggerHost, Folder } from "kubai-icons";

const svg = document.querySelector("#files svg");
const host = triggerHost(svg, Folder, "auto");
if (host) bindTrigger(host, animate(svg, Folder), Folder);`} />
    </Prose>
  );
}
