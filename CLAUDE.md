# @robertoattanasio/react-kerf

Text splitting for React. Private package on GitHub Packages, tried in dev.robertoattanasio.com before it goes public on npm as `react-kerf`.

## Docs

- [README.md](./README.md): install, links to the docs.
- [docs/](./docs/): [scripts.md](./docs/scripts.md) and [release.md](./docs/release.md).

## Structure

```
src/
  index.ts
  components/kerf/kerf.ts
  components/kerf/kerf-char.tsx
  components/kerf/kerf-line.tsx
  components/kerf/kerf-wrap.tsx
  components/kerf/type.ts
  hooks/use-kerf-line.ts
  helpers/kerf.ts
```

## Conventions

- `Kerf` is a record of components: `Kerf.Char`, `Kerf.Line`.
- A component writes only its parts, never the container: the consumer writes it and puts the parts inside.
- Every part carries `data-kerf` (`char`, `word`, `line`) and its index as a custom property (`--char`, `--word`, `--line`).
- `children` is text or elements around text (`A <strong>bold</strong> move`): only the text is split, and each piece goes back inside clones of the elements that wrapped it, within its word.
- `render` takes an element, cloned for every part with the props of `Kerf<Part>RenderProps`.
- No animation inside: the parts are plain elements, for CSS or any animation library.
- Relative imports end in `.js`.
- No comments in the code unless asked.
