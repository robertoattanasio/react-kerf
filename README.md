# React Kerf

`react-kerf` splits a text into characters, words and lines, each one a plain `span` with its index, so you animate them with CSS or with any animation library. It keeps the elements inside the text where they are, renders on the server, and tells you when the animation can start.

Package: [npmjs.com/package/react-kerf](https://www.npmjs.com/package/react-kerf)

Documentation: [dev.robertoattanasio.com/en/react-kerf](https://dev.robertoattanasio.com/en/react-kerf)

## Installation

```sh
npm install react-kerf
```

The package expects React 19 and React DOM 19 in your project; both are peer dependencies.

## Usage

`Kerf` writes the container you give it in `render`, and the text inside it, split:

```tsx
import { Kerf } from "react-kerf";

<Kerf render={<p className="title" />}>Text splitting</Kerf>;
```

Every character carries `data-kerf="char"` and its index in `--char`, and the container gets `data-kerf-play` when the animation can start. An entrance is two CSS rules:

```css
.title [data-kerf="char"] {
  display: inline-block;
  opacity: 0;
  transform: translateY(100%);
  transition:
    opacity 600ms,
    transform 600ms;
  transition-delay: calc(var(--char) * 25ms);
}

.title[data-kerf-play] [data-kerf="char"] {
  opacity: 1;
  transform: none;
}
```

With a JavaScript library the same moment arrives in `onPlay`, with the elements ready:

```tsx
<Kerf
  render={<p />}
  onPlay={({ chars }) => {
    const tween = gsap.from(chars, { yPercent: 100, opacity: 0, stagger: 0.02 });

    return () => tween.revert();
  }}
>
  Text splitting
</Kerf>
```

## API

- [Kerf](./docs/kerf.md): the component and its props
- [Parts](./docs/parts.md): the elements Kerf writes, their attributes and their indexes
- [Play](./docs/play.md): when the animation starts, in CSS and in JavaScript
- [Lines](./docs/lines.md): how lines are measured, and what a resize does
- [Children](./docs/children.md): text, elements and markdown

## Examples

- [CSS](./docs/example-css.md): transitions only, no library
- [GSAP](./docs/example-gsap.md): tweens in `onPlay`
- [Motion](./docs/example-motion.md): `animate` in `onPlay`, `useInView` as `play`
- [markdown-to-jsx](./docs/example-markdown-to-jsx.md): markdown through `compiler`
- [@tanstack/markdown](./docs/example-tanstack-markdown.md): markdown through `renderMarkdownReact`
- [react-markdown](./docs/example-react-markdown.md): markdown through its component, called as a function

## Contributing

See the [contributing guide](https://github.com/robertoattanasio/.github/blob/master/CONTRIBUTING.md): how to report a bug, write an issue and submit a pull request.

## License

[MIT](./LICENSE)
