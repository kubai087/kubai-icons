---
"kubai-icons": patch
"kubai-icons-react": patch
"kubai-icons-vue": patch
"kubai-icons-svelte": patch
"kubai-icons-solid": patch
"kubai-icons-react-native": patch
"kubai-icons-static": patch
"kubai-icons-style": patch
---

Fix a faint light seam between the slash and the object in the 53 line icons with a slash, such as `bell-off`. It showed most in the `fill` variant. The gap on the other side of the slash keeps its width.

In the line and two-tone styles both ends of the slash now come clear out of the object. `headphones-off` has slightly shorter ear cups for it, and `flask-off` loses a stray scrap in the `fill` variant.
