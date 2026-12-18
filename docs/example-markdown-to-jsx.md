# Example: markdown-to-jsx

Kerf with [markdown-to-jsx](https://github.com/quantizor/markdown-to-jsx): `compiler` turns the source into elements, and Kerf splits the text inside them.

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
- Use `compiler`, not the `Markdown` component: the component gives Kerf the raw source. See [Children](./children.md#markdown).
