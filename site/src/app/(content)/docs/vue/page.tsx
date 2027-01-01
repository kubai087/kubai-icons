import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Banner, Prose, Title, Code } from "@/components/docs/prose";

export const metadata = pageMeta({ title: "Animated Vue 3 icons", path: "/docs/vue/", description: "Install kubai-icons-vue and use animated SVG icons as Vue 3 components, with hover motion, color and badge options." });

export default function Page() {
  return (
    <Prose>
      <Banner name="vue" />
      <Title lead={<><code>kubai-icons-vue</code> provides each icon as a Vue component. It requires Vue 3.3 or later.</>}>
        Vue
      </Title>
      <h2>Install</h2>
      <Code lang="bash" code="npm install kubai-icons-vue" />
      <h2>Usage</h2>
      <p>Import an icon by name and use it in a template:</p>
      <Code lang="vue" code={`<script setup>
import { Folder, BellOff } from "kubai-icons-vue";
</script>

<template>
  <Folder :size="28" color="#6366F1" />
  <BellOff variant="soft" title="Muted" />
</template>`} />
      <div className="my-5 space-y-5">
          <h2>Props</h2>
          <p>The props are <code>size</code>, <code>color</code>, <code>variant</code>, <code>badgeColor</code>, <code>trigger</code>, <code>hover</code>, <code>active</code>, <code>defaultActive</code> and <code>title</code>. They work as described in the <Link href="/docs/react/#props">React props table</Link>. Use <code>v-model:active</code> to bind the on/off state of a toggle icon.</p>
          <h2>Styles</h2>
          <p>Import layered icons from <code>kubai-icons-vue</code>, <Link href="/docs/guides/duotone/">two-tone icons</Link> from <code>kubai-icons-vue/duotone</code>, and <Link href="/docs/guides/line/">line icons</Link> from <code>kubai-icons-vue/line</code>. Line icons also accept <code>:stroke-width</code> and four variants, and can be reshaped from round to sharp with the <Link href="/docs/guides/style-engine/">style engine</Link>.</p>
          <h2>Trigger from a parent</h2>
          <p>To play the motion when a whole button is hovered or receives keyboard focus, add <code>data-kubai-trigger</code> to the button and <code>trigger=&quot;parent&quot;</code> to the icon:</p>
        </div>
      <Code lang="vue" code={`<button data-kubai-trigger>
  <Trash :size="18" trigger="parent" />
  Delete
</button>`} />
      <div className="my-5 space-y-5">
          <p>To skip the marker, set <code>trigger=&quot;auto&quot;</code>: the icon plays from the closest button, link, tab, menu item, switch or listbox option around it. See <Link href="/docs/guides/button-hover/#auto">Play from a button</Link> for the icons it leaves still.</p>
          <h2 id="states">Icons with two states</h2>
          <p>Some line icons turn into another one: a heart fills in, a microphone gets a slash, and Play becomes Pause.</p>
          <p>Import them from <code>kubai-icons-vue/line/toggles</code>. Your app keeps the state, and the icon shows it through <code>active</code>:</p>
        </div>
      <Code lang="vue" code={`<script setup>
import { ref } from "vue";
import { MicToggle } from "kubai-icons-vue/line/toggles";

const on = ref(true);
</script>

<template>
  <button type="button" aria-label="Microphone" :aria-pressed="on" @click="on = !on">
    <MicToggle :active="on" trigger="parent" />
  </button>
</template>`} />
      <div className="my-5 space-y-5">
          <p>Change the state once per click, in the button&apos;s click handler or through <code>v-model:active</code>. If both change it, the icon stays as it was.</p>
          <p>An icon that reports a finished action, such as <code>CopyToggle</code>, needs no state. It shows a check when the button is pressed and goes back after about 1.6 seconds:</p>
        </div>
      <Code lang="vue" code={`<button type="button" aria-label="Copy link" @click="copyLink">
  <CopyToggle trigger="parent" />
</button>`} />
      <div className="my-5 space-y-5">
          <p>The <Link href="/icons/?style=line&category=states">icon browser</Link> has the code for every icon with two states. <Link href="/docs/guides/using-icons/#states">Using icons</Link> explains when to use them and how to name the button.</p>
          <h2>Icons by name</h2>
          <p>If the icon name is known only at runtime, such as a value from an API, use <code>DynamicIcon</code>. Each icon is still a separate chunk, so the bundle does not include the whole set.</p>
        </div>
      <Code lang="vue" code={`<script setup>
import { DynamicIcon } from "kubai-icons-vue/dynamic";

defineProps({ name: String });
</script>

<template>
  <DynamicIcon :name="name" />
</template>`} />
      <div className="my-5 space-y-5">
          <h2>Server rendering</h2>
          <p>In Nuxt, components render on the server, and motion is added on the client. Import them where they are used, or register them in a plugin. <code>DynamicIcon</code> is the exception: it renders an empty placeholder on the server and loads the icon in the browser.</p>
          <h2>Deep imports</h2>
          <p>To avoid loading the package index in a dev server, import an icon from its own file:</p>
        </div>
      <Code lang="js" code={`import Folder from "kubai-icons-vue/icons/folder";`} />
    </Prose>
  );
}
