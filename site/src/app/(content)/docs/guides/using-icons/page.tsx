import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";
import { StateDemo } from "@/learn/state-demo";

const HREF = "/docs/guides/using-icons/";
export const metadata = learnMeta(HREF, "en");

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="Icons help people locate familiar features quickly, but rarely explain a new concept on their own. This guide describes how to combine icons with labels, how to show selected and on or off states, and what to check before release.">
        {page.title}
      </Title>
      <h2>Icon, label or both</h2>
      <p>Write the label first. Add an icon where it makes the label faster to find, and omit the label only where the icon is understood without it.</p>
      <table>
        <thead><tr><th>Use</th><th>When</th><th>Examples</th></tr></thead>
        <tbody>
          <tr><td>Icon and label</td><td>The default for navigation, main actions, and content that is new to the user.</td><td>Sidebar items, tab bars, empty states, settings</td></tr>
          <tr><td>Icon alone</td><td>The meaning is widely known, the position is fixed, and space is limited.</td><td>Search, close, menu, play, frequently used toolbars</td></tr>
          <tr><td>Label alone</td><td>The concept has no common symbol, or every item in a list would need its own icon.</td><td>Permissions, billing terms, long menus, form buttons such as Save and Cancel</td></tr>
        </tbody>
      </table>
      <p>To decide whether a label can be omitted, ask people who have not seen the interface what the icon does. If their answers differ, keep the label.</p>
      <h2>Icons without a label</h2>
      <ul>
        <li>Give the control an accessible name with <code>aria-label</code>, and use a tooltip component to show the same text on hover and on keyboard focus.</li>
        <li>Make the control at least 44 by 44 pixels on touch screens. The icon inside it can stay at 20 or 24.</li>
        <li>Do not rely on a tooltip to explain an icon, because touch screens have no hover.</li>
      </ul>
      <Code lang="tsx" code={`import { Search } from "kubai-icons-react/line";

<button aria-label="Search" data-kubai-trigger>
  <Search size={20} trigger="parent" />
</button>`} />
      <h2>One meaning for each icon</h2>
      <ul>
        <li>Use each icon for a single meaning across the product. If a star marks favorites, do not also use it for ratings or AI features.</li>
        <li>Prefer established symbols: a magnifier for search, a gear for settings, a bin for delete. A new symbol for a familiar concept has to be learned.</li>
        <li>Use one style on a screen. <Link href="/docs/guides/styles/">Choose a style</Link> compares the three.</li>
        <li>Give adjacent icons the same visual weight: one size and one stroke width. Mix outline and fill only to show a state.</li>
      </ul>
      <h2>Outline or fill</h2>
      <p>In the line style, the <code>fill</code> variant is best reserved for selection. Use <code>outline</code> by default, and <code>fill</code> for selected items such as the current tab or a saved item. If every icon is filled, the selected one no longer stands out.</p>
      <Code lang="tsx" code={`import { Home } from "kubai-icons-react/line";

<a href="/" aria-current={current ? "page" : undefined}>
  <Home variant={current ? "fill" : "outline"} />
  Home
</a>`} />
      <h2 id="states">Icons with two states</h2>
      <p>Some controls switch between two icons: a heart becomes filled, a microphone gains a slash, play becomes pause. The line style provides each pair as a single component with a transition between its states. Select an icon to see the transition:</p>
      <StateDemo rows={[
        { kind: "Mark", icons: [{ icon: "heart", name: "Like" }, { icon: "bookmark", name: "Save" }] },
        { kind: "Select", icons: [{ icon: "home", name: "Home" }, { icon: "settings", name: "Settings" }] },
        { kind: "Switch", icons: [{ icon: "mic", name: "Microphone" }, { icon: "bell", name: "Notifications" }] },
        { kind: "Open", icons: [{ icon: "lock", name: "Lock" }, { icon: "folder", name: "Show files" }] },
        { kind: "Mode", icons: [{ icon: "play", name: "Play", on: "Pause" }, { icon: "menu", name: "Open menu", on: "Close menu" }, { icon: "orientation", name: "Rotate to landscape", on: "Rotate to portrait" }] },
        { kind: "Add", icons: [{ icon: "user", name: "Follow", on: "Following" }, { icon: "cart", name: "Add to cart", on: "Added to cart" }] },
        { kind: "Done", icons: [{ icon: "copy", name: "Copy", on: "Copied" }, { icon: "download", name: "Download", on: "Downloaded" }] },
      ]} />
      <p>See all of them under <Link href="/icons/?style=line&category=states">Two states</Link> in the icon browser.</p>
      <table>
        <thead><tr><th>Kind</th><th>Meaning</th><th>What the icon shows</th></tr></thead>
        <tbody>
          <tr><td>Mark</td><td>The user has marked an item, and can remove the mark.</td><td>Outline, then filled</td></tr>
          <tr><td>Select</td><td>The current entry of a navigation or tab bar.</td><td>Outline, then filled</td></tr>
          <tr><td>Switch</td><td>A feature is on or off.</td><td>The current state, with a slash or an empty box while it is off</td></tr>
          <tr><td>Open</td><td>An object is open or closed.</td><td>The current state</td></tr>
          <tr><td>Mode</td><td>Two opposite actions alternate, or a view or orientation changes.</td><td>The action the next press performs, or the current view or orientation</td></tr>
          <tr><td>Add</td><td>An item is added to a list or cart, or followed.</td><td>A plus, then a check</td></tr>
          <tr><td>Done</td><td>A single action such as copying has finished.</td><td>A check for a moment, then the action again</td></tr>
        </tbody>
      </table>
      <p>The button keeps the state, and the icon shows it through <code>active</code>:</p>
      <Code lang="tsx" code={`import { useState } from "react";
import { MicToggle } from "kubai-icons-react/line/toggles";

export function MicButton() {
  const [on, setOn] = useState(true);
  return (
    <button aria-label="Microphone" aria-pressed={on} onClick={() => setOn(!on)}>
      <MicToggle active={on} trigger="parent" />
    </button>
  );
}`} />
      <p>Change the state once per click. <code>onActiveChange</code> also runs on a click. If both the button&apos;s <code>onClick</code> and <code>onActiveChange</code> change the state, the two changes cancel out and the icon stays as it was, so use only one of them.</p>
      <p>A done icon needs no state. It shows a check when the button is clicked and goes back by itself about 1.6 seconds later:</p>
      <Code lang="tsx" code={`<button aria-label="Copy link" onClick={copyLink}>
  <CopyToggle trigger="parent" />
</button>`} />
      <p>Vue, Svelte and Solid have the same components under <code>line/toggles</code> and work the same way: <code>:active</code> in Vue, <code>{"active={on}"}</code> in Svelte and <code>{"active={on()}"}</code> in Solid. In plain JavaScript, pass a toggle from <code>kubai-icons/line/toggles</code> to <code>createIcon</code>. The icon turns by itself on a click and reports it through the <code>onActiveChange</code> option; to change it from code, call <code>{"icon.kubai.state({ active: true })"}</code>. In the <Link href="/icons/?style=line&category=states">icon list</Link>, click the tile around an icon to see and copy its full code for every platform.</p>
      <p>The native packages have the same icons and draw the same motion. Each passes the state the way it does elsewhere:</p>
      <table>
        <thead><tr><th>Package</th><th>Code</th></tr></thead>
        <tbody>
          <tr><td><Link href="/docs/react-native/">React Native</Link></td><td><code>{"<MicToggle active={on} />"}</code></td></tr>
          <tr><td><Link href="/docs/swift/">SwiftUI</Link></td><td><code>{"KubaiLineIcon(.micToggle, isOn: on)"}</code></td></tr>
          <tr><td><Link href="/docs/flutter/">Flutter</Link></td><td><code>{"KubaiLineIcon(KubaiLineToggles.mic, selected: on)"}</code></td></tr>
          <tr><td><Link href="/docs/rust/">Rust</Link></td><td><code>{"player.select(look, on, now)"}</code></td></tr>
          <tr><td><Link href="/docs/nsh/">NSH</Link></td><td><code>{"<LineIcon icon={MicToggle} active={on()} />"}</code></td></tr>
          <tr><td><Link href="/docs/mygo/">MyGo</Link></td><td><code>{"line.MicToggle().View(c, line.Options{Active: on})"}</code></td></tr>
          <tr><td><Link href="/docs/nsgo/">NSGo</Link></td><td><code>{"line.MicToggle().View(line.Options{Active: isOn})"}</code></td></tr>
        </tbody>
      </table>
      <p>In React Native and Flutter, an icon that reports a finished action goes back by itself, as on the web. In the other packages, set the state back to off after about 1.6 seconds.</p>
      <p>For navigation icons such as <code>HomeTabToggle</code>, set <code>active</code> from the current page. Clicking the chosen entry again leaves it chosen.</p>
      <p>The device icons (<code>OrientationToggle</code>, <code>PhoneOrientationToggle</code> and <code>TabletOrientationToggle</code>) turn to the new orientation on a click and stay there until the next one.</p>
      <p>Screen readers should announce the state only once. For marks, switches and objects that open, keep the button&apos;s name constant and set <code>aria-pressed</code>. For modes, additions and finished actions, update the name with the icon, for example from Play to Pause, and omit <code>aria-pressed</code>. For navigation, use <code>aria-current</code>.</p>
      <p>Some UI frameworks shrink a button while it is pressed. The icon shrinks with it, on top of its own motion. For icons with two states, turn that effect off and show the press with the background color instead.</p>
      <p>Most icons do not need a second state. Zooming in and zooming out are both available at the same time, so they need two buttons. A crossed-out image indicates that no image is available, which is not a state the user can switch.</p>
      <h2>Size & weight</h2>
      <ul>
        <li>Next to text, match the icon to the line height: 16 pixels for small text, 20 for body text, 24 for headings and navigation.</li>
        <li>Match the stroke to the text weight: 1.5 for light, 2 for regular, 2.5 for bold.</li>
        <li>Check icons at the smallest size you use. If one is unclear at 16 pixels, choose a simpler one.</li>
      </ul>
      <h2>Motion</h2>
      <p>Start the motion from the whole control rather than from the icon alone, as described in <Link href="/docs/guides/button-hover/">Play from a button</Link>. Keep icons still in long lists, in tables and next to body text. An icon&apos;s meaning must not depend on its motion.</p>
      <h2 id="rtl">Right-to-left pages</h2>
      <p>In languages written from right to left, such as Arabic and Hebrew, icons that follow the reading direction must be mirrored, for example back, next, reply, send, indent and sidebar. Import the following stylesheet to mirror them wherever the text runs right to left:</p>
      <Code lang="ts" code={`import "kubai-icons-react/rtl.css"; // or kubai-icons, kubai-icons-vue, kubai-icons-svelte, kubai-icons-solid`} />
      <p>The direction comes from <code>dir=&quot;rtl&quot;</code> on the page or on any element around the icon. Media controls, check marks, clocks, letters and digits stay as they are. Add the class <code>kubai-keep</code> to leave an icon as it is, or <code>kubai-mirror</code> to mirror any other icon.</p>
      <h2>Before release</h2>
      <ul>
        <li>Every icon without a label has an accessible name.</li>
        <li>Each icon has one meaning, and each meaning has one icon.</li>
        <li>States differ in shape as well as in color.</li>
        <li>The icons are clear at the smallest size you use, and on both light and dark backgrounds.</li>
      </ul>
      <Faq
        heading="Questions"
        items={[
          { q: "Should every menu item have an icon?", a: "No. Add icons to the few most used items, or to none. If every item has an icon, the icons no longer make the list faster to scan." },
          { q: "Should the icon show the current state or the next action?", a: "For a feature that is on or off, show the current state. For controls that alternate between opposite actions, such as play and pause, show the action the next press performs, and name the button accordingly." },
          { q: "Do the two-state icons add to my bundle?", a: "Only when you use them. They have a separate entry point, and other icons do not load the state-change code." },
          { q: "Which packages have the two-state icons?", a: "All packages with motion: JavaScript, React, Vue, Svelte, Solid, React Native, SwiftUI, Flutter, Rust, NSH, MyGo and NSGo. They are in the line style only." },
        ]}
      />
    </Prose>
  );
}
