# Parts

The elements Kerf writes. Each one is a plain `span`, marked with `data-kerf` and numbered with a custom property, so a selector finds it and a `calc()` staggers it.

| Part      | `data-kerf` | Index    | Style Kerf sets                                          |
| --------- | ----------- | -------- | -------------------------------------------------------- |
| container | `root`      |          | see [Play](./play.md#before-the-first-play)              |
| line      | `line`      | `--line` | `display: block`, and `text-indent: 0` after the first   |
| word      | `word`      | `--word` | `white-space: nowrap`                                    |
| character | `char`      | `--char` |                                                          |

`<Kerf render={<p />}>Hi you</Kerf>` writes:

```html
<p data-kerf="root" data-kerf-play>
  <span data-kerf="word" style="white-space: nowrap; --word: 0">
    <span data-kerf="char" style="--char: 0">H</span>
    <span data-kerf="char" style="--char: 1">i</span>
  </span>
  <span data-kerf="word" style="white-space: nowrap; --word: 1">
    <span data-kerf="char" style="--char: 2">y</span>
    <span data-kerf="char" style="--char: 3">o</span>
    <span data-kerf="char" style="--char: 4">u</span>
  </span>
</p>
```

## Behavior

- `--char`, `--word` and `--line` count over the whole text of one `Kerf`, from 0. Spaces are not counted.
- Custom properties are inherited: a character reads the `--word` of its word and the `--line` of its line. `calc(var(--line) * 120ms + var(--char) * 10ms)` works on a character.
- Characters are graphemes, split with `Intl.Segmenter`: an emoji or a letter with a combining accent stays whole.
- Spaces, tabs and line breaks only separate words: a run of them becomes one space, and it is dropped at the start and at the end. A non-breaking space stays inside its word.
- A word keeps `white-space: nowrap`, so it never breaks between two characters, even when they are `inline-block`.
- A word cut by an element, such as `un<em>split</em>`, is written as two word `span`s with the same `--word`, one outside the element and one inside.
- The parts are inline. To move one with `transform`, give it `display: inline-block` in your CSS.
- With words set to `inline-block`, an underline on a link does not reach the text. Put it on the words: `a [data-kerf="word"] { text-decoration: underline; }`.

## Example

```css
[data-kerf="word"] {
  display: inline-block;
  opacity: 0;
  transition: opacity 700ms;
  transition-delay: calc(var(--word) * 80ms);
}

[data-kerf-play] [data-kerf="word"] {
  opacity: 1;
}
```
