---
"kubai-icons": patch
"kubai-icons-react": patch
"kubai-icons-vue": patch
"kubai-icons-svelte": patch
"kubai-icons-static": patch
---

Fix layered icons cut off at the edge of their shadow and highlight: `skateboard`, `island`, `sled`, `dna` and `swimmer` lost the ends of thick strokes, and small parts lost the outer edge of their shadow, because the filters sized their region from the shape without its stroke.
