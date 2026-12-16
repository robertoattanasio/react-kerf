# @robertoattanasio/react-kerf

Text splitting for React: characters, words and lines as plain elements, rendered on the server, ready for CSS or any animation library.
Private package, published on GitHub Packages while it is tested. It will go public on npm as `react-kerf`: the scope goes, the API stays.

## Installation

The `@robertoattanasio` scope is served by GitHub Packages. Set it once per machine in `~/.npmrc`, with a GitHub token that has the `read:packages` scope:

```ini
@robertoattanasio:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=<token>
```

Then install it:

```sh
npm install @robertoattanasio/react-kerf
```

React 19.2 or later is required, with `react-dom`, as peer dependencies.

## Usage

`Kerf` writes only the parts, never the container: write the container and put the parts inside.

```tsx
import { Kerf } from "@robertoattanasio/react-kerf";

<p>
  <Kerf.Char>Text splitting</Kerf.Char>
</p>;
```

Every part carries `data-kerf` (`char`, `word`, `line`) and its index as a custom property (`--char`, `--word`, `--line`), so a stagger is plain CSS:

```css
[data-kerf="char"] {
  animation-delay: calc(var(--char) * 30ms);
}
```

`children` is text, or elements around text, such as `A <strong>bold</strong> move` or the output of a markdown renderer. Only the text is split: each piece goes back inside clones of the elements that wrapped it, within its word.

## Kerf.Char

Splits a text into characters, grouped by word.

```ts
Kerf.Char(props: KerfCharProps): ReactNode
```

| Prop       | Type                                        | Required | Default    |                                        |
| ---------- | ------------------------------------------- | -------- | ---------- | -------------------------------------- |
| `children` | `ReactNode`                                 | yes      |            | text, or elements around text          |
| `render`   | `ReactElement<HTMLAttributes<HTMLElement>>` |          | `<span />` | the element cloned for every character |

Types: `KerfCharProps`, `KerfCharRenderProps`.

### Behavior

- It renders a fragment: the words, with one space between two of them.
- A word is a `<span>` with `data-kerf="word"`, `aria-hidden`, `white-space: nowrap` and `--word`, its index.
- A character is a clone of `render` with `data-kerf="char"`, the character as its `children`, and `--char` added to its `style`: its index in the whole text, spaces not counted.
- Characters are graphemes, split with `Intl.Segmenter`: an emoji or a letter with a combining accent stays whole.
- Whitespace only separates words: a run of it becomes one space, and it is dropped at the start and at the end.
- A word that crosses the edge of an element, such as `un<em>split</em>`, stays one word.
- A component given as `render` receives `KerfCharRenderProps`: `data-kerf`, `style` and `children`.
- No state and no effect: the server renders the same markup.

### Example

```tsx
import { Kerf } from "@robertoattanasio/react-kerf";
import type { KerfCharRenderProps } from "@robertoattanasio/react-kerf";

const Title = () => {
  return (
    <p>
      <Kerf.Char render={<Letter />}>Text splitting</Kerf.Char>
    </p>
  );
};

const Letter = ({ children, ...props }: KerfCharRenderProps) => {
  return (
    <span {...props} className="letter">
      {children}
    </span>
  );
};
```

## Kerf.Line

Splits a text into the lines it wraps on.

```ts
Kerf.Line(props: KerfLineProps): ReactNode
```

| Prop       | Type                                        | Required | Default    |                                   |
| ---------- | ------------------------------------------- | -------- | ---------- | --------------------------------- |
| `children` | `ReactNode`                                 | yes      |            | text, or elements around text     |
| `render`   | `ReactElement<HTMLAttributes<HTMLElement>>` |          | `<span />` | the element cloned for every line |

Types: `KerfLineProps`, `KerfLineRenderProps`.

### Behavior

- The first render, on the server too, writes the words only, with one space between two of them: lines are not known before the text is laid out.
- A word is a `<span>` with `data-kerf="word"` and `--word`, its index. Its text is not split into characters.
- In a layout effect, before the browser paints, the words are grouped by their top offset: each group is a line.
- A line is a clone of `render` with `data-kerf="line"`, its words as `children`, and `display: block` and `--line`, its index, added to its `style`. Every line after the first also gets `text-indent: 0`.
- Lines are measured again when the text changes, when the width of the container changes, and when the fonts have loaded (`document.fonts.ready`). The container is the parent element of the words.
- Whitespace only separates words: a run of it becomes one space, and it is dropped at the start and at the end.
- A component given as `render` receives `KerfLineRenderProps`: `data-kerf`, `style` and `children`.

### Example

```tsx
import { Kerf } from "@robertoattanasio/react-kerf";
import type { KerfLineRenderProps } from "@robertoattanasio/react-kerf";

const Statement = () => {
  return (
    <p>
      <Kerf.Line render={<Line />}>A long sentence that wraps on more than one line.</Kerf.Line>
    </p>
  );
};

const Line = ({ children, ...props }: KerfLineRenderProps) => {
  return (
    <span {...props} className="line">
      {children}
    </span>
  );
};
```

## Docs

- [scripts.md](./docs/scripts.md), [release.md](./docs/release.md).
