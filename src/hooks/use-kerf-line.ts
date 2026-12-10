import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

export const useKerfLine = (text: string) => {
  const wordRef = useRef<(HTMLElement | null)[]>([]);
  const containerRef = useRef<HTMLElement | null>(null);
  const [lineList, setLineList] = useState<number[][] | null>(null);

  useLayoutEffect(() => {
    setLineList(null);
  }, [text]);

  useLayoutEffect(() => {
    if (lineList) return;

    const next: number[][] = [];
    let top: number | null = null;

    wordRef.current.forEach((word, index) => {
      if (!word) return;

      const wordTop = Math.round(word.getBoundingClientRect().top);

      if (top === null || Math.abs(wordTop - top) > 1) next.push([]);

      top = wordTop;
      next[next.length - 1].push(index);
    });

    containerRef.current = wordRef.current[0]?.parentElement ?? null;
    setLineList(next);
  }, [lineList]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    let width = container.clientWidth;
    const observer = new ResizeObserver(() => {
      if (container.clientWidth === width) return;

      width = container.clientWidth;
      flushSync(() => setLineList(null));
    });

    observer.observe(container);
    document.fonts.ready.then(() => setLineList(null));

    return () => observer.disconnect();
  }, []);

  return { wordRef, lineList };
};
