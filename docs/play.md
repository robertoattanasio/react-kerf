# Play

When the animation starts. `play` is you saying it may start. Kerf first finishes its own work, the split and with `line` the measure of the lines, then says so in two forms of the same moment: an attribute for CSS, a callback for JavaScript.

| You animate with     | Kerf says it with                  |
| -------------------- | ---------------------------------- |
| CSS                  | `data-kerf-play` on the container  |
| a JavaScript library | `onPlay`, called with the elements |

```ts
onPlay(play: KerfPlay): void | (() => void)
```

| Field   | Type            |                                            |
| ------- | --------------- | ------------------------------------------ |
| `root`  | `HTMLElement`   | the container                              |
| `chars` | `HTMLElement[]` | every character, in order                  |
| `words` | `HTMLElement[]` | every word, in order                       |
| `lines` | `HTMLElement[]` | every line, in order; empty without `line` |

## Behavior

- The animation starts when Kerf is ready and `play` is `true`. `play` is `true` by default, so without it the animation starts as soon as Kerf is ready.
- At that moment the container gets `data-kerf-play` and `onPlay` is called, before the browser paints.
- When `play` turns `false`, `data-kerf-play` is removed and the function `onPlay` returned is called. When it turns `true` again, `onPlay` is called again.
- `onPlay` behaves like an effect of React: the function it returns also runs when `Kerf` leaves the page, and in development React calls `onPlay` twice. Return a cleanup that undoes the animation.
- A resize calls nothing. A part written later, because the text wraps somewhere else, is born under a container that already has `data-kerf-play`.

## Before the first play

Until the first play the container has `opacity: 0` and `pointer-events: none` in its `style`, so the text never shows in its final place and then jumps back to animate. They are removed at the first play and never come back, so an animation that plays in reverse stays visible.

The text is still in the page: a screen reader reads it, and a link inside it can be reached with the Tab key.

To switch this off, set the same property in the `style` of the element given in `render`: yours wins.

```tsx
<Kerf render={<p style={{ opacity: 1, pointerEvents: "auto" }} />}>Always visible</Kerf>
```

## With CSS

Write the entrance as a `transition` between two states, not as a `@keyframes` animation. The hidden state is the default, the final state hangs on `data-kerf-play`:

```css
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

A transition runs only when an element changes state. A word written after a resize is born in the final state, so it does not move. A `@keyframes` animation would play again on every new element.

Turning `play` off plays the same transition backwards.

## With a JavaScript library

`onPlay` gives the elements. Animate them and return what undoes it:

```tsx
<Kerf
  render={<p />}
  line
  onPlay={({ words }) => {
    const tween = gsap.from(words, { yPercent: 110, stagger: 0.02 });

    return () => tween.revert();
  }}
>
  A sentence that rises word by word.
</Kerf>
```

To play it backwards when `play` turns off, animate both ways and let each one replace the other:

```tsx
onPlay={({ words }) => {
  gsap.fromTo(words, { yPercent: 110 }, { yPercent: 0, stagger: 0.02, overwrite: true });

  return () => {
    gsap.to(words, { yPercent: 110, stagger: 0.01, overwrite: true });
  };
}}
```

## Example

The animation waits for the text to enter the screen. The `ref` given in `render` reaches the container Kerf writes:

```tsx
import { useInView } from "motion/react";
import { useRef } from "react";
import { Kerf } from "react-kerf";

const Reveal = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <Kerf render={<p ref={ref} className="text" />} line play={isInView}>
      These lines rise when the paragraph enters the screen.
    </Kerf>
  );
};
```
