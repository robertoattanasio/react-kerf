# Children

What `Kerf` takes as children: text, or elements around text. Only the text is split. Every element stays where it is, once.

```tsx
<Kerf render={<p />}>
  Read <a href="/docs">the docs</a>, then <strong>try it</strong>.
</Kerf>
```

The link is still one link and the `strong` one `strong`: the words and the characters are written inside them.

## Behavior

- An element with text inside is kept, with its props, and its text is split in place.
- An element with no children, such as `<br />` or an image, is kept as it is. So is an element whose child is a function.
- A fragment is opened: Kerf reads its children as if they were written in its place.
- A block element (`p`, `div`, `li`, `ul`, `ol`, `blockquote`, `pre`, a heading, the parts of a table, and the other block tags of HTML) is kept as a block: its text is split inside it, and with `line` it holds its own lines.
- A component is read through the `children` it was given. `<Link href="/docs">the docs</Link>` works, because its children are the text.
- A component that makes its text inside itself gives Kerf nothing to split. `<Markdown>{source}</Markdown>` passes the raw source: turn the markdown into elements first.
- A component is never read as a block. With `line`, wrap it in a block element when it draws one.

## Markdown

Give Kerf the elements, not the component. Most markdown libraries have a function that returns them:

| Library              | Elements from                                          |
| -------------------- | ------------------------------------------------------ |
| `@tanstack/markdown` | `renderMarkdownReact(source)`                          |
| `markdown-to-jsx`    | `compiler(source)`                                     |
| `react-markdown`     | `Markdown({ children: source })`, called as a function |

`react-markdown` has no such function, but its default component runs at once and uses no hook, so it can be called. `MarkdownAsync` and `MarkdownHooks` cannot.

The container must be able to hold paragraphs and lists: a `div`, not a `p`.

## Example

```tsx
import { compiler } from "markdown-to-jsx/react";
import { Kerf } from "react-kerf";

const Article = ({ source }: { source: string }) => {
  return (
    <Kerf render={<div className="article" />} line>
      {compiler(source)}
    </Kerf>
  );
};
```
