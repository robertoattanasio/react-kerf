import { cloneElement, Fragment } from "react";
import type { CSSProperties, HTMLAttributes, ReactElement, ReactNode, RefObject } from "react";

import { kerfTextFor, kerfWordListFor } from "./kerf.helper.js";
import { useKerfLine } from "./kerf.hook.js";
import type {
  KerfChar as KerfCharPart,
  KerfCharProps,
  KerfCharRenderProps,
  KerfLineProps,
  KerfLineRenderProps,
  KerfWord,
  KerfWrapper,
} from "./kerf.type.js";

const KerfChar = ({ children, render = <span /> }: KerfCharProps) => {
  return (
    <>
      {kerfWordListFor(children).map((word) => (
        <Fragment key={word.index}>
          {word.index > 0 && " "}
          <span
            aria-hidden
            data-kerf="word"
            style={{ whiteSpace: "nowrap", "--word": word.index } as CSSProperties}
          >
            {word.pieceList.map((piece, position) => (
              <KerfWrap key={position} wrapperList={piece.wrapperList}>
                {piece.charList.map((part) => (
                  <Char key={part.index} part={part} render={render} />
                ))}
              </KerfWrap>
            ))}
          </span>
        </Fragment>
      ))}
    </>
  );
};

const Char = ({ part, render }: { part: KerfCharPart; render: ReactElement<HTMLAttributes<HTMLElement>> }) => {
  const props: KerfCharRenderProps = {
    "data-kerf": "char",
    style: { ...render.props.style, "--char": part.index } as CSSProperties,
    children: part.text,
  };

  return cloneElement(render, props);
};

const KerfLine = ({ children, render = <span /> }: KerfLineProps) => {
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

const KerfWrap = ({ wrapperList, children }: { wrapperList: KerfWrapper[]; children: ReactNode }) => {
  if (!wrapperList.length) return children;

  const [wrapper, ...rest] = wrapperList;

  return cloneElement(wrapper, undefined, <KerfWrap wrapperList={rest}>{children}</KerfWrap>);
};

export const Kerf = {
  Char: KerfChar,
  Line: KerfLine,
};
