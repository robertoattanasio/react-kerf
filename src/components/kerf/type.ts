import type { CSSProperties, HTMLAttributes, ReactElement, ReactNode } from "react";

export type KerfCharProps = {
  children: string;
  render?: ReactElement<HTMLAttributes<HTMLElement>>;
};

export type KerfCharRenderProps = {
  "data-kerf"?: "char";
  style?: CSSProperties;
  children?: string;
};

export type KerfLineProps = {
  children: string;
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
  charList: KerfChar[];
};

export type KerfChar = {
  index: number;
  text: string;
};
