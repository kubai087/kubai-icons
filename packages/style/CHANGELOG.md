# kubai-icons-style

## 0.32.0

### Minor Changes

- Line icons can be drawn from round to sharp. `npx kubai-icons-style 50`, a new package with its own license, redraws the line icons a project uses (0 round, 100 sharp, or `neutral`, `crisp`, `sharp`), writes them to `src/kubai-line` and points the project's imports at it, with the same names and props; `round` puts everything back. The line icon `calendar-search` no longer has a break at its lower left corner. The arcs of `cast`, `podcast`, `radio-tower` and `antenna` are evenly spaced, and the filled `triangle-ruler` has a larger hole. The small gear of `user-cog` and `user-round-cog` is solid, with clear teeth and a hole, and the handle of `teapot` is open. ([#305](https://github.com/kubai087/kubai-icons/pull/305))
