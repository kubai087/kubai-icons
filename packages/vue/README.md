# kubai-icons-vue

[Kubai Icons](https://icons.kubai.design/) for Vue 3: one tree-shakable component per icon, SSR-friendly and animated on hover.

```bash
npm i kubai-icons-vue
```

```vue
<script setup>
import { Folder, BellOff } from 'kubai-icons-vue';
</script>

<template>
  <Folder :size="28" color="#6366F1" />
  <BellOff variant="soft" title="Muted" />
</template>
```

Props: `size`, `color`, `variant`, `badgeColor`, `trigger` (`'hover'`, `'parent'`, `'auto'` or `'none'`), `hover`, `active` (`v-model:active`), `defaultActive`, `title`. `DynamicIcon` from `kubai-icons-vue/dynamic` loads an icon by name.

## Styles

Three styles share the same names where an icon exists in more than one:

| Style | Import from |
| --- | --- |
| Layered (default) | `kubai-icons-vue` |
| Two-tone | `kubai-icons-vue/duotone` |
| Line | `kubai-icons-vue/line` |

Line icons also take `stroke-width` (any width above 0, default 2) and `variant` (`outline`, `line-duo`, `fill` or `solid-tint`). To reshape line icons anywhere from `round` to `sharp`, run `npx kubai-icons-style@latest sharp` in your project root; see the [style engine guide](https://icons.kubai.design/docs/guides/style-engine/).

## Two states

`kubai-icons-vue/line/toggles` has the line icons that turn into another: a heart that fills, a microphone that gets its slash, play that becomes pause.

The button keeps the state and the icon shows it. Change the state once per click: in the button's click handler or through `v-model:active`, not in both, or the two changes cancel out.

```vue
<script setup>
import { ref } from 'vue';
import { MicToggle } from 'kubai-icons-vue/line/toggles';
const on = ref(true);
</script>

<template>
  <button aria-label="Microphone" :aria-pressed="on" @click="on = !on">
    <MicToggle :active="on" trigger="parent" />
  </button>
</template>
```

Icons that report a finished action, such as `CopyToggle`, need no state. They show a check when the button is clicked and go back after a moment.

```vue
<button aria-label="Copy link" @click="copyLink">
  <CopyToggle trigger="parent" />
</button>
```

Those for navigation, such as `HomeTabToggle`, stay chosen when they are clicked again.

## Right-to-left pages

Import `kubai-icons-vue/rtl.css` to mirror the icons that point along the line of reading, such as back, reply and send, wherever the text runs right to left. The class `kubai-keep` leaves an icon as it is, and `kubai-mirror` mirrors any other one. See [using icons](https://icons.kubai.design/docs/guides/using-icons/).

[Documentation](https://icons.kubai.design/docs/vue/) · MIT License
