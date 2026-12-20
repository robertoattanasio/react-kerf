# react-kerf

## 0.1.2
### Patch Changes

- 42df2ec: Docs: the rules for agents move to `AGENTS.md`, and the README links the contributing guide.

## 0.1.1
### Patch Changes

- 14bac3c: Shared tooling: the scripts, the Prettier and ESLint configs and the release workflow now come from `@robertoattanasio/tools`.

## 0.1.0
### Minor Changes

- 0c5d9ed: First public release, as `react-kerf` on npm. One component, `Kerf`, splits a text into characters and words, and into lines when `line` is set, as plain elements with `data-kerf` and their index as a custom property. It writes its container through `render`, keeps every element of the children where it is, and says when the animation can start in two forms: `data-kerf-play` on the container, for CSS, and `onPlay`, for a JavaScript library.
