# Lines

With `line`, Kerf also writes the lines the text wraps on. A line exists only once the browser has laid the text out, so this is the one part that needs a measure, and the one a resize can change.

```tsx
<Kerf render={<p />} line>
  A long sentence that wraps on more than one line.
</Kerf>
```

## Behavior

- The first render, on the server too, writes the words without lines. In the browser Kerf reads where every word sits and groups the words by line, before the first paint.
- A line is a `span` with `data-kerf="line"`, `display: block` and `--line`, its index. Its words inherit `--line`.
- Lines are measured again when the width or the height of the container changes, and when the fonts finish loading if they were still loading. The container is the element given in `render`, or its nearest ancestor that is not inline.
- A new measure reads the elements already in the page. React renders again only when a word has changed line, and only the words that changed line are written again.
- A new measure starts no animation: see [Play](./play.md).
- Every block inside the children, such as a `p` or a `li`, holds its own lines. `--line` keeps counting from one block to the next.
- An element that crosses the end of a line, such as a long `strong`, is written once per line. Where it is cut, its margin, padding, border and radius are removed on that side, as the browser does with a text that wraps.
- The lines follow what the browser does. With words set to `inline-block`, a word cut by an element can break between its two pieces, and the second piece then starts the next line.
- When the text changes, the lines are measured from scratch.

## A mask

To make every line rise from behind its own edge, clip the line and move its words. `overflow-y: clip` cuts only above and below, so nothing that sticks out on the sides is lost.

```css
.text [data-kerf="line"] {
  overflow-y: clip;
}

.text [data-kerf="word"] {
  display: inline-block;
  transform: translateY(110%);
  transition: transform 800ms;
  transition-delay: calc(var(--line) * 120ms);
}

.text[data-kerf-play] [data-kerf="word"] {
  transform: none;
}
```

## Example

```tsx
import { Kerf } from "react-kerf";

const Statement = () => {
  return (
    <Kerf render={<p className="text" />} line>
      Every line of this sentence rises on its own, one after the other, whatever the width of the page.
    </Kerf>
  );
};
```
