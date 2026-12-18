# Example: react-markdown

Kerf with [react-markdown](https://github.com/remarkjs/react-markdown). It has no function that returns elements, but its default component runs at once and uses no hook, so it can be called as a function.

```tsx
import Markdown from "react-markdown";
import { Kerf } from "react-kerf";

const Article = ({ source }: { source: string }) => {
  return (
    <Kerf render={<div className="article" />} line>
      {Markdown({ children: source })}
    </Kerf>
  );
};
```

Plugins and `components` go in the same object: `Markdown({ children: source, remarkPlugins: [remarkGfm] })`.

```css
.article [data-kerf="line"] {
  overflow-y: clip;
}

.article [data-kerf="word"] {
  display: inline-block;
  transform: translateY(110%);
  transition: transform 800ms;
  transition-delay: calc(var(--line) * 60ms);
}

.article[data-kerf-play] [data-kerf="word"] {
  transform: none;
}

.article a [data-kerf="word"] {
  text-decoration: underline;
}
```

## Notes

- The container is a `div`: the markdown brings its own paragraphs, lists and headings, and each of them holds its own lines.
- `--line` counts through the whole document, so the delay grows from the first paragraph to the last.
- A link is underlined on its words: an underline set on the `a` does not reach an `inline-block` child.
- `<Markdown>{source}</Markdown>` as a child gives Kerf the raw source: call it. See [Children](./children.md#markdown).
- `MarkdownAsync` and `MarkdownHooks` cannot be called this way: one returns a promise, the other uses hooks.
