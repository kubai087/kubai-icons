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

Require NSGo v0.8.0 in the NSGo module. `View` now takes theme colors such as `core.ColorAccent` in every color option and follows them as the theme changes. `SVG` takes literal colors only, so pass a theme color through `cx.ResolveColor` first. The npm packages themselves are unchanged.
