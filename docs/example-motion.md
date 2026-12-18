# Example: Motion

Kerf with [Motion](https://motion.dev): `onPlay` gives the elements and `animate` moves them. The parts are plain `span`s, so no `motion.span` is involved.

## Characters

```tsx
import { animate, stagger } from "motion/react";
import { Kerf } from "react-kerf";

<Kerf
  render={<p className="chars" />}
  onPlay={({ chars }) => {
    const controls = animate(
      chars,
      { opacity: [0, 1], y: ["100%", "0%"] },
      { type: "spring", stiffness: 260, damping: 18, delay: stagger(0.03) },
    );

    return () => controls.stop();
  }}
>
  Springs, one letter at a time.
</Kerf>;
```

```css
.chars [data-kerf="char"] {
  display: inline-block;
}
```

## Lines behind a mask

One animation per line, over the words of that line, each line a little later.

```tsx
<Kerf
  render={<p className="lines" />}
  line
  onPlay={({ lines }) => {
    const controlsList = lines.map((line, index) =>
      animate(
        line.querySelectorAll('[data-kerf="word"]'),
        { y: ["110%", "0%"] },
        { duration: 0.8, ease: [0.2, 0.7, 0.2, 1], delay: index * 0.12 },
      ),
    );

    return () => controlsList.forEach((controls) => controls.stop());
  }}
>
  Each line slides up from behind its own edge.
</Kerf>
```

```css
.lines [data-kerf="line"] {
  overflow-y: clip;
}

.lines [data-kerf="word"] {
  display: inline-block;
}
```

## When it enters the screen

`useInView` watches the container through the `ref` given in `render`, and its value is `play`.

```tsx
import { animate, useInView } from "motion/react";
import { useRef } from "react";
import { Kerf } from "react-kerf";

const Reveal = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <Kerf
      render={<p ref={ref} className="lines" />}
      line
      play={isInView}
      onPlay={({ words }) => {
        const controls = animate(words, { y: ["110%", "0%"] }, { duration: 0.8 });

        return () => controls.stop();
      }}
    >
      These lines wait until the paragraph is on screen.
    </Kerf>
  );
};
```

## Notes

- Write the keyframes with both ends, `[0, 1]`: the animation then starts from the hidden state by itself, and the CSS needs no hidden state.
- The container stays at `opacity: 0` until the first play, so `useInView` can watch it while nothing shows.
