# kubai-icons-svelte

## 0.21.0

### Minor Changes

- Add animated, tree-shakable icon components for Solid 1.9+. ([#170](https://github.com/kubai087/kubai-icons/pull/170), thanks [@smile-alive](https://github.com/smile-alive))

### Patch Changes

- Updated dependencies:
  - kubai-icons@0.21.0

## 0.20.1

### Patch Changes

- Fix layered icons cut off at the edge of their shadow and highlight: `skateboard`, `island`, `sled`, `dna` and `swimmer` lost the ends of thick strokes, and small parts lost the outer edge of their shadow, because the filters sized their region from the shape without its stroke. ([#190](https://github.com/kubai087/kubai-icons/pull/190))
- Line icons: a part reshaped with `gx`/`gy` now keeps its shape while the whole icon moves (`on: "all"`). Before, the whole-icon pass wrote the part's rest path back every frame, so `folder`'s front line never folded toward the bottom edge on hover. ([#185](https://github.com/kubai087/kubai-icons/pull/185))
- Updated dependencies:
  - kubai-icons@0.20.1

## 0.20.0

### Minor Changes

- Add `kubai-icons-svelte`: animated, tree-shakable icon components for Svelte 5 and SvelteKit. ([#172](https://github.com/kubai087/kubai-icons/pull/172), thanks [@smile-alive](https://github.com/smile-alive))

### Patch Changes

- Updated dependencies:
  - kubai-icons@0.20.0
