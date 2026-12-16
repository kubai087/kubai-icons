---
"kubai-icons": minor
"kubai-icons-react": minor
"kubai-icons-vue": minor
"kubai-icons-svelte": minor
"kubai-icons-solid": minor
"kubai-icons-static": minor
---

The line icons in the MyGo and NSGo modules now come in all four variants and at any stroke width, as on the web: `Variant` picks `line.Outline`, `line.LineDuo`, `line.Fill` or `line.SolidTint`, and `StrokeWidth` takes any width above 0. `FillColor` sets the solid-tint areas and `Light` now also the line-duo light parts. The line and two-tone icons take `BadgeColor`, and line icons `SemanticBadge`, like the layered icons. `Fill: true` still works. The gap where the two arrows of `shuffle` cross is now a filled shape, so NSGo draws it too; the icon looks the same on the web.
