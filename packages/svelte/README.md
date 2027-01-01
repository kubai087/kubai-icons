# kubai-icons-svelte

Animated [Kubai Icons](https://icons.kubai.design/) for Svelte 5.20 or later in the 5.x series. Install with `npm i kubai-icons-svelte` in a Svelte or SvelteKit project.

```svelte
<script>
  import { Folder } from 'kubai-icons-svelte';
  import { DynamicIcon } from 'kubai-icons-svelte/line/dynamic';
</script>

<button data-kubai-trigger><Folder size={18} trigger="parent" /> Open folder</button>
<a href="/files"><span><Folder size={18} trigger="auto" /></span> Files</a>
<DynamicIcon name="lock" size={24} />
```

Use the main entry for layered icons, `/duotone` for two-tone icons and `/line` for line icons. Each supports named exports (`Folder` and `FolderIcon`), a per-icon default import (`/icons/folder`) and a `/dynamic` entry. Named icons render their SVG on the server. Dynamic icons render a sized placeholder until the client loads the selected icon.

Components accept SVG attributes, `title` for an accessible name, and the shared `size`, `color`, `variant`, `badgeColor`, `strokeWidth`, `trigger` (`'hover'`, `'parent'`, `'auto'` or `'none'`), `hover`, `active`, `defaultActive` and `onActiveChange` props. Line icons can also be reshaped anywhere from `round` to `sharp` by running `npx kubai-icons-style@latest sharp` in your project root; see the [style engine guide](https://icons.kubai.design/docs/guides/style-engine/). The package ships Svelte source so the app's compiler handles SSR and hydration.

## Two states

`kubai-icons-svelte/line/toggles` has the line icons that turn into another: a heart that fills, a microphone that gets its slash, play that becomes pause.

The button keeps the state and the icon shows it. Change the state once per click: in the button's click handler or through `bind:active`, not in both, or the two changes cancel out.

```svelte
<script>
  import { MicToggle } from 'kubai-icons-svelte/line/toggles';
  let on = $state(true);
</script>

<button aria-label="Microphone" aria-pressed={on} onclick={() => (on = !on)}>
  <MicToggle active={on} trigger="parent" />
</button>
```

Icons that report a finished action, such as `CopyToggle`, need no state. They show a check when the button is clicked and go back after a moment.

```svelte
<button aria-label="Copy link" onclick={copyLink}>
  <CopyToggle trigger="parent" />
</button>
```

Those for navigation, such as `HomeTabToggle`, stay chosen when they are clicked again.

## Right-to-left pages

Import `kubai-icons-svelte/rtl.css` to mirror the icons that point along the line of reading, such as back, reply and send, wherever the text runs right to left. The class `kubai-keep` leaves an icon as it is, and `kubai-mirror` mirrors any other one. See [using icons](https://icons.kubai.design/docs/guides/using-icons/).
