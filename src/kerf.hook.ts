import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { flushSync } from "react-dom";

import { kerfContainerFor, kerfLineOfFor, kerfLineOfInPlaceFor, kerfPlayFor } from "./kerf.helper.js";
import type { KerfMeasure, KerfProps, KerfTree } from "./kerf.type.js";

export const useKerfLine = ({ tree, rootRef }: { tree: KerfTree; rootRef: RefObject<HTMLElement | null> }) => {
  const wordRef = useRef<(HTMLElement | null)[]>([]);
  const lineRef = useRef<(HTMLElement | null)[]>([]);
  const remeasureRef = useRef(() => {});
  const [measure, setMeasure] = useState<KerfMeasure | null>(null);
  const lineOf = measure?.text === tree.text ? measure.lineOf : null;

  useLayoutEffect(() => {
    if (lineOf) return;

    setMeasure({ text: tree.text, lineOf: kerfLineOfFor(wordRef.current, tree.flowOfPiece) });
  }, [lineOf, tree.text]);

  useLayoutEffect(() => {
    remeasureRef.current = () => {
      if (!lineOf) return;

      const next = kerfLineOfInPlaceFor(lineRef.current, wordRef.current, tree.flowOfPiece);

      if (next.length === lineOf.length && next.every((line, index) => line === lineOf[index])) return;

      flushSync(() => setMeasure((value) => value && { ...value, lineOf: next }));
    };
  });

  useEffect(() => {
    const container = kerfContainerFor(rootRef.current);

    if (!container) return;

    let size = { width: container.clientWidth, height: container.clientHeight };
    const observer = new ResizeObserver(() => {
      if (container.clientWidth === size.width && container.clientHeight === size.height) return;

      size = { width: container.clientWidth, height: container.clientHeight };
      remeasureRef.current();
    });

    observer.observe(container);

    return () => observer.disconnect();
  }, [rootRef]);

  useEffect(() => {
    if (document.fonts.status === "loaded") return;

    let isActive = true;

    document.fonts.ready.then(() => {
      if (isActive) remeasureRef.current();
    });

    return () => {
      isActive = false;
    };
  }, []);

  return { wordRef, lineRef, lineOf };
};

export const useKerfPlay = ({
  isSplit,
  play,
  rootRef,
  onPlay,
}: {
  isSplit: boolean;
  play: boolean;
  rootRef: RefObject<HTMLElement | null>;
  onPlay: KerfProps["onPlay"];
}) => {
  const [isReady, setIsReady] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const isPlaying = isReady && play;

  useLayoutEffect(() => {
    if (!isSplit || isReady) return;

    void document.body.offsetHeight;
    setIsReady(true);
  }, [isSplit, isReady]);

  useLayoutEffect(() => {
    if (!isPlaying || !rootRef.current) return;

    setHasPlayed(true);

    return onPlay?.(kerfPlayFor(rootRef.current));
  }, [isPlaying, rootRef]);

  return { isPlaying, isHidden: !isPlaying && !hasPlayed };
};
