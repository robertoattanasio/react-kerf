import { Children, isValidElement } from "react";
import type { ReactNode } from "react";

import type { KerfRun, KerfWord, KerfWrapper } from "../components/kerf/type.js";

export const kerfWordListFor = (children: ReactNode): KerfWord[] => {
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  let charIndex = 0;

  return kerfRunGroupListFor(kerfRunListFor(children)).map((runList, index) => ({
    index,
    text: runList.map(({ text }) => text).join(""),
    pieceList: runList.map(({ text, wrapperList }) => ({
      text,
      wrapperList,
      charList: Array.from(segmenter.segment(text), ({ segment }) => ({ index: charIndex++, text: segment })),
    })),
  }));
};

export const kerfTextFor = (wordList: KerfWord[]) => {
  return wordList.map(({ text }) => text).join(" ");
};

const kerfRunListFor = (children: ReactNode, wrapperList: KerfWrapper[] = []): KerfRun[] => {
  return Children.toArray(children).flatMap((child) => {
    if (typeof child === "string" || typeof child === "number") return [{ text: String(child), wrapperList }];
    if (!isValidElement<{ children?: ReactNode }>(child)) return [];

    return kerfRunListFor(child.props.children, [...wrapperList, child]);
  });
};

const kerfRunGroupListFor = (runList: KerfRun[]) => {
  const groupList: KerfRun[][] = [];
  let isWordOpen = false;

  runList.forEach(({ text, wrapperList }) => {
    text.split(/(\s+)/).forEach((token) => {
      if (!token) return;

      if (/\s/.test(token)) {
        isWordOpen = false;
        return;
      }

      if (!isWordOpen) groupList.push([]);

      isWordOpen = true;
      groupList[groupList.length - 1].push({ text: token, wrapperList });
    });
  });

  return groupList;
};
