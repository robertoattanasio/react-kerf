# Kerf

Splits its children into characters and words, and into lines when `line` is set, inside the container given in `render`.

```ts
Kerf(props: KerfProps): ReactNode
```

| Prop       | Type                                       | Required | Default   |                                                                |
| ---------- | ------------------------------------------ | -------- | --------- | -------------------------------------------------------------- |
| `children` | `ReactNode`                                | yes      |           | text, or elements around text: see [Children](./children.md)   |
| `render`   | `ReactElement`                             |          | `<div />` | the container: Kerf clones it and writes the parts inside it   |
| `line`     | `boolean`                                  |          | `false`   | also splits into lines, measured in the browser                |
| `play`     | `boolean`                                  |          | `true`    | whether the animation may start: see [Play](./play.md)         |
| `onPlay`   | `(play: KerfPlay) => void \| (() => void)` |          |           | called when the animation starts, with the elements to animate |

Types: `KerfProps`, `KerfPlay`.

## Behavior

- Characters and words are always written. Lines are written only with `line`, because they need a measure in the browser: see [Lines](./lines.md).
- The container is a clone of `render` with `data-kerf="root"`. Its `className`, its `style` and its `ref` keep working.
- Every part is a `span` with `data-kerf` and its index as a custom property: see [Parts](./parts.md).
- The server renders the container, the words and the characters. Lines appear in the browser, before the first paint.
- Until the first play the container has `opacity: 0` and `pointer-events: none` in its `style`: see [Play](./play.md#before-the-first-play).
- No animation is inside: Kerf writes the elements and says when to start.
- No `aria` attribute is added: the text stays readable by a screen reader, part by part.

## Example

```tsx
import { Kerf } from "react-kerf";

const Statement = () => {
  return (
    <Kerf render={<p className="statement" />} line>
      A long sentence that wraps on more than one line.
    </Kerf>
  );
};
```
