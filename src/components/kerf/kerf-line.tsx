import { cloneElement, Fragment } from "react";
import type { CSSProperties, HTMLAttributes, ReactElement, RefObject } from "react";

import { kerfTextFor, kerfWordListFor } from "../../helpers/kerf.js";
import { useKerfLine } from "../../hooks/use-kerf-line.js";
import { KerfWrap } from "./kerf-wrap.js";
import type { KerfLineProps, KerfLineRenderProps, KerfWord } from "./type.js";

export const KerfLine = ({ children, render = <span /> }: KerfLineProps) => {
  const wordList = kerfWordListFor(children);
  const { wordRef, lineList } = useKerfLine(kerfTextFor(wordList));

  if (!lineList) return <WordList wordList={wordList} wordRef={wordRef} />;

  return lineList.map((line, index) => (
    <Fragment key={index}>
      {index > 0 && " "}
      <Line index={index} render={render}>
        <WordList wordList={line.map((wordIndex) => wordList[wordIndex])} wordRef={wordRef} />
      </Line>
    </Fragment>
  ));
};

const Line = ({
  index,
  render,
  children,
}: {
  index: number;
  render: ReactElement<HTMLAttributes<HTMLElement>>;
  children: KerfLineRenderProps["children"];
}) => {
  const props: KerfLineRenderProps = {
    "data-kerf": "line",
    style: {
      ...render.props.style,
      display: "block",
      "--line": index,
      ...(index > 0 && { textIndent: 0 }),
    } as CSSProperties,
    children,
  };

  return cloneElement(render, props);
};

const WordList = ({ wordList, wordRef }: { wordList: KerfWord[]; wordRef: RefObject<(HTMLElement | null)[]> }) => {
  return wordList.map((word, position) => (
    <Fragment key={word.index}>
      {position > 0 && " "}
      <span
        ref={(element) => {
          wordRef.current[word.index] = element;
        }}
        data-kerf="word"
        style={{ "--word": word.index } as CSSProperties}
      >
        {word.pieceList.map((piece, index) => (
          <KerfWrap key={index} wrapperList={piece.wrapperList}>
            {piece.text}
          </KerfWrap>
        ))}
      </span>
    </Fragment>
  ));
};
