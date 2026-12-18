# Example: CSS

Kerf with no animation library: the parts are selected by `data-kerf`, staggered by their index, and started by `data-kerf-play` on the container.

## Characters

```tsx
<Kerf render={<p className="chars" />}>One letter at a time.</Kerf>
```

```css
.chars [data-kerf="char"] {
  display: inline-block;
  opacity: 0;
  transform: translateY(100%);
  transition:
    opacity 600ms,
    transform 600ms;
  transition-delay: calc(var(--char) * 25ms);
}

.chars[data-kerf-play] [data-kerf="char"] {
  opacity: 1;
  transform: none;
}
```

## Lines behind a mask

Every line clips its words, and the words rise one line after the other.

```tsx
<Kerf render={<p className="lines" />} line>
  Each line slides up from behind its own edge, whatever the width of the page.
</Kerf>
```

```css
.lines [data-kerf="line"] {
  overflow-y: clip;
}

.lines [data-kerf="word"] {
  display: inline-block;
  transform: translateY(110%);
  transition: transform 800ms cubic-bezier(0.2, 0.7, 0.2, 1);
  transition-delay: calc(var(--line) * 120ms);
}

.lines[data-kerf-play] [data-kerf="word"] {
  transform: none;
}
```

## In and out

`play` in a state: `true` plays the transition, `false` plays it backwards.

```tsx
const Toggle = () => {
  const [isPlaying, setIsPlaying] = useState(true);

  return (
    <>
      <button onClick={() => setIsPlaying((value) => !value)}>Toggle</button>
      <Kerf render={<p className="lines" />} line play={isPlaying}>
        These lines leave the way they came.
      </Kerf>
    </>
  );
};
```

## When it enters the screen

An `IntersectionObserver` on the container sets `play`. The `ref` given in `render` reaches the element Kerf writes.

```tsx
const Reveal = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setIsInView(true);
    });

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, []);

  return (
    <Kerf render={<p ref={ref} className="lines" />} line play={isInView}>
      These lines wait until the paragraph is on screen.
    </Kerf>
  );
};
```

## Notes

- Use a `transition`, not a `@keyframes` animation: see [Play](./play.md#with-css).
- The container stays at `opacity: 0` until the first play, so the paragraph can be observed while nothing shows.
