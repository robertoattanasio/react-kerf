# react-kerf

Text splitting for React: characters, words and lines as plain elements. Public package on npm.

## Shared rules

What every package shares is written once, in `node_modules/@robertoattanasio/tools/docs/`: [code.md](./node_modules/@robertoattanasio/tools/docs/code.md), [package.md](./node_modules/@robertoattanasio/tools/docs/package.md), [release.md](./node_modules/@robertoattanasio/tools/docs/release.md). Read them first. Below, only what is true in this package.

## Docs

- [README.md](./README.md): install, usage, links to the docs.
- [docs/](./docs/): [kerf.md](./docs/kerf.md) for the component, [parts.md](./docs/parts.md), [play.md](./docs/play.md), [lines.md](./docs/lines.md) and [children.md](./docs/children.md) for its rules, one `example-<library>.md` per animation and markdown library tried.

Read the doc of a part before changing it. When the behaviour changes, update its doc in the same change.

## Structure

```
index.ts
src/
  kerf.tsx          Kerf, and its slices
  kerf.helper.ts    the split of children into blocks, flows and tokens; the grouping into lines
  kerf.hook.ts      useKerfLine, the measure of the lines
  kerf.constant.ts  the tags read as blocks
  kerf.type.ts      the public props and the internal tree
```

## Conventions

- `Kerf` is one component: words and characters always, lines only when `line` is set.
- `Kerf` writes the container too, through `render`: the element the consumer gives, cloned with `data-kerf="root"`; its own `ref` keeps working.
- Every part carries `data-kerf` (`char`, `word`, `line`) and its index as a custom property (`--char`, `--word`, `--line`).
- `children` is text or elements around text (`A <strong>bold</strong> move`, markdown turned into elements): only the text is split, every element stays where it is, once. Elements with no text (`<br />`, an image) stay as they are; a block element (`p`, `li`, …) holds its own lines.
- The parts are plain `span`s. `line` turns on the measure of the lines. `play` is the consumer saying the animation may start; Kerf waits for its own split, then says so in two forms of the same moment: `data-kerf-play` on the root, for CSS, and `onPlay`, for a JavaScript library. `onPlay` gets `root`, `chars`, `words` and `lines`, and like an effect it can return a cleanup, run when `play` turns off and when `Kerf` leaves the page. A resize calls nothing: a part made later is born in its final state.
- Until the first play the root carries `opacity: 0` and `pointer-events: none` in its `style`, so nothing shows or takes a click before Kerf is ready and `play` is on; they never come back after. The same properties in the `style` of the element given in `render` win over them.
- No animation inside: the parts are plain elements, for CSS or any animation library.
