---
"kubai-icons": minor
"kubai-icons-react": minor
"kubai-icons-vue": minor
"kubai-icons-svelte": minor
"kubai-icons-solid": minor
"kubai-icons-static": minor
---

Update the MyGo module (`packages/mygo`) to MyGo v1.0 (`github.com/egoist/mygo v1.0.0-beta.13`). `Icon.View(options)` no longer takes a `*ui.Context`, color options now use `style.Color` (resolving themed tokens such as `style.Palette.Text` against the active theme), and `Hovered`, `Active` and `ColorFunc` take reactive getters (`func() bool` / `func() style.Color`) matching the NSGo module.
