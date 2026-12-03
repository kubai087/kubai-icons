# kubai-icons-solid

## 0.21.1

### Patch Changes

- Fix layered icons jumping by a fraction of a pixel in Safari 26 when their hover motion starts and ends. The runtime no longer sets `will-change: transform` on the icon while it moves, so the icon is always drawn on the same layer. ([#198](https://github.com/kubai087/kubai-icons/pull/198))
- Updated dependencies:
  - kubai-icons@0.21.1

## 0.21.0

### Minor Changes

- Add animated, tree-shakable icon components for Solid 1.9+. ([#170](https://github.com/kubai087/kubai-icons/pull/170), thanks [@smile-alive](https://github.com/smile-alive))

### Patch Changes

- Updated dependencies:
  - kubai-icons@0.21.0
