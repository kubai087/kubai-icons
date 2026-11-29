---
"kubai-icons": patch
"kubai-icons-react": patch
"kubai-icons-vue": patch
"kubai-icons-static": patch
---

Clean up how line icons are cut and joined. Badge variants now trim the strokes behind the mark by a clear space instead of cutting a round notch, so no curled ends are left (the filled variants keep the notch); cuts behind a part in front or a slash no longer leave scraps or short hooks; line ends that met another stroke no longer poke through it at light weights; and `thumbs-up`, `thumbs-down` and `boxing-glove` are each drawn as one whole hand or glove. Thinner, sparser lines in two-tone icons such as `move`, `hash` and `sigma` keep them clear at 16 px.
