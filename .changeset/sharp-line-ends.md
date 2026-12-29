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

Fix `npx kubai-icons-style sharp` stopping with "is not drawn alike at any two strokes" when a project uses `cloud-sun-rain`, `cloud-upload`, `folder-output`, `server-crash` or `landmark-ai`. If the style engine ever fails to draw an icon, the command now keeps that icon round, names it and draws the others.

In sharp shapes, line ends beside another part keep an even distance as the stroke gets wider, which changes about 30 icons slightly, most of them only at stroke 3. The lightning badge of `server-crash`, `database-zap` and `plug-zap` has its side points cut flat, so it no longer touches the server. The round icons are unchanged. Style engine 0.2.2.
