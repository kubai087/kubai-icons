---
"kubai-icons": patch
"kubai-icons-react": patch
"kubai-icons-vue": patch
"kubai-icons-svelte": patch
"kubai-icons-static": patch
---

Line icons: a part reshaped with `gx`/`gy` now keeps its shape while the whole icon moves (`on: "all"`). Before, the whole-icon pass wrote the part's rest path back every frame, so `folder`'s front line never folded toward the bottom edge on hover.
