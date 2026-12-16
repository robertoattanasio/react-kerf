import type { CSSProperties, HTMLAttributes, ReactElement, ReactNode } from "react";

export type KerfCharProps = {
  children: ReactNode;
  render?: ReactElement<HTMLAttributes<HTMLElement>>;
};

export type KerfCharRenderProps = {
  "data-kerf"?: "char";
  style?: CSSProperties;
  children?: string;
};

export type KerfLineProps = {
  children: ReactNode;
  render?: ReactElement<HTMLAttributes<HTMLElement>>;
};

export type KerfLineRenderProps = {
  "data-kerf"?: "line";
  style?: CSSProperties;
  children?: ReactNode;
};

export type KerfWord = {
  index: number;
  text: string;
  pieceList: KerfPiece[];
};

export type KerfPiece = {
  text: string;
  wrapperList: KerfWrapper[];
  charList: KerfChar[];
};

export type KerfRun = {
  text: string;
  wrapperList: KerfWrapper[];
};

export type KerfWrapper = ReactElement<{ children?: ReactNode }>;

export type KerfChar = {
  index: number;
  text: string;
};
