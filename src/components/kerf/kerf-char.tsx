import { cloneElement, Fragment } from "react";
import type { CSSProperties, HTMLAttributes, ReactElement } from "react";

import { kerfWordListFor } from "../../helpers/kerf.js";
import { KerfWrap } from "./kerf-wrap.js";
import type { KerfChar as KerfCharPart, KerfCharProps, KerfCharRenderProps } from "./type.js";

export const KerfChar = ({ children, render = <span /> }: KerfCharProps) => {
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
