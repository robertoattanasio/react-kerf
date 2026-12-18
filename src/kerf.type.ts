import type { CSSProperties, ReactElement, ReactNode, Ref, RefObject } from "react";

export type KerfProps = {
  children: ReactNode;
  render?: ReactElement;
  line?: boolean;
  play?: boolean;
  onPlay?: (play: KerfPlay) => void | (() => void);
};

export type KerfRootProps = {
  ref?: Ref<HTMLElement>;
  style?: CSSProperties;
  children?: ReactNode;
};

export type KerfPlay = {
  root: HTMLElement;
  chars: HTMLElement[];
  words: HTMLElement[];
  lines: HTMLElement[];
};

export type KerfTree = {
  nodeList: KerfNode[];
  flowOfPiece: number[];
  text: string;
};

export type KerfNode = KerfFlow | KerfBlock | KerfRaw;

export type KerfFlow = {
  type: "flow";
  key: string;
  index: number;
  tokenList: KerfToken[];
};

export type KerfBlock = {
  type: "block";
  key: string;
  element: KerfElement;
  nodeList: KerfNode[];
};

export type KerfRaw = {
  type: "raw";
  key: string;
  node: ReactNode;
};

export type KerfToken = KerfWordToken | KerfSpaceToken | KerfAtomToken;

export type KerfWordToken = {
  type: "word";
  key: string;
  word: number;
  piece: number;
  charList: KerfChar[];
  wrapperList: KerfWrapper[];
};

export type KerfSpaceToken = {
  type: "space";
  key: string;
  wrapperList: KerfWrapper[];
};

export type KerfAtomToken = {
  type: "atom";
  key: string;
  node: ReactNode;
  wrapperList: KerfWrapper[];
};

export type KerfChar = {
  index: number;
  text: string;
};

export type KerfWrapper = {
  id: number;
  element: KerfElement;
};

export type KerfElement = ReactElement<{ children?: ReactNode; style?: CSSProperties }>;

export type KerfGroup = {
  key: string;
  wrapper: KerfWrapper | null;
  tokenList: KerfToken[];
};

export type KerfLine = {
  index: number;
  tokenList: KerfToken[];
  cut: KerfCut;
};

export type KerfCut = {
  startList: number[];
  endList: number[];
};

export type KerfParts = {
  lineOf: number[] | null;
  wordRef: RefObject<(HTMLElement | null)[]> | null;
  lineRef: RefObject<(HTMLElement | null)[]> | null;
};

export type KerfWalk = {
  segmenter: Intl.Segmenter;
  count: { word: number; piece: number; char: number; wrapper: number; flow: number; key: number };
  isWordOpen: boolean;
  flowOfPiece: number[];
  textList: string[];
};

export type KerfMeasure = {
  text: string;
  lineOf: number[];
};
