# Example: GSAP

Kerf with [GSAP](https://gsap.com): `onPlay` gives the elements, a tween animates them, and the function `onPlay` returns undoes it.

## Characters

```tsx
import gsap from "gsap";
import { Kerf } from "react-kerf";

<Kerf
  render={<p className="chars" />}
  onPlay={({ chars }) => {
    const tween = gsap.from(chars, { yPercent: 100, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.02 });

    return () => tween.revert();
  }}
>
  A tween over every letter.
</Kerf>;
```

```css
.chars [data-kerf="char"] {
  display: inline-block;
}
```

## Lines behind a mask

One tween over the words. Each word reads `--line` from its line, and that number becomes its delay.

```tsx
<Kerf
  render={<p className="lines" />}
  line
  onPlay={({ words }) => {
    const tween = gsap.from(words, {
      yPercent: 110,
      duration: 0.8,
      ease: "power3.out",
      stagger: (_index: number, word: Element) => Number(getComputedStyle(word).getPropertyValue("--line")) * 0.12,
    });

    return () => tween.revert();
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

## In and out

To leave the way it came, animate in `onPlay` and animate back in its cleanup. `overwrite: true` lets each tween replace the one still running, so a fast off and on ends in the right place.

```tsx
const Toggle = () => {
  const [isPlaying, setIsPlaying] = useState(true);

  return (
    <>
      <button onClick={() => setIsPlaying((value) => !value)}>Toggle</button>
      <Kerf
        render={<p className="lines" />}
        line
        play={isPlaying}
        onPlay={({ words }) => {
          gsap.fromTo(
            words,
            { yPercent: 110 },
            { yPercent: 0, duration: 0.8, ease: "power3.out", stagger: 0.02, overwrite: true },
          );

          return () => {
            gsap.to(words, { yPercent: 110, duration: 0.5, ease: "power3.in", stagger: 0.01, overwrite: true });
          };
        }}
      >
        These lines leave the way they came.
      </Kerf>
    </>
  );
};
```

## Notes

- `gsap.from` with `tween.revert()` is enough for an entrance. For an exit use the `fromTo` and `to` pair: `revert` puts the text back at once, without animating.
- In development React calls `onPlay` twice. The cleanup between the two calls is what keeps the second one right.
- No `SplitText` and no `useGSAP` are needed: Kerf writes the elements, and `onPlay` is already the moment they are ready.
