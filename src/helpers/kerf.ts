import type { KerfWord } from "../components/kerf/type.js";

export const kerfWordListFor = (text: string): KerfWord[] => {
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  let charIndex = 0;

  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) => ({
      index,
      text: word,
      charList: Array.from(segmenter.segment(word), ({ segment }) => ({ index: charIndex++, text: segment })),
    }));
};
