import { Children, Fragment, isValidElement } from "react";
import type { ReactNode, Ref } from "react";

import { KERF_BLOCK_TAG } from "./kerf.constant.js";
import type {
  KerfCut,
  KerfElement,
  KerfFlow,
  KerfGroup,
  KerfLine,
  KerfNode,
  KerfPlay,
  KerfToken,
  KerfTree,
  KerfWalk,
  KerfWrapper,
} from "./kerf.type.js";

export const kerfTreeFor = (children: ReactNode): KerfTree => {
  const walk: KerfWalk = {
    segmenter: new Intl.Segmenter(undefined, { granularity: "grapheme" }),
    count: { word: 0, piece: 0, char: 0, wrapper: 0, flow: 0, key: 0 },
    isWordOpen: false,
    flowOfPiece: [],
    textList: [],
  };

  return {
    nodeList: kerfNodeListFor(children, walk),
    flowOfPiece: walk.flowOfPiece,
    text: walk.textList.join(" "),
  };
};

export const kerfGroupListFor = (tokenList: KerfToken[], depth: number) => {
  const groupList: KerfGroup[] = [];

  tokenList.forEach((token) => {
    const wrapper = token.wrapperList[depth] ?? null;
    const last = groupList.at(-1);

    if (wrapper && last?.wrapper?.id === wrapper.id) {
      last.tokenList.push(token);
      return;
    }

    groupList.push({ key: wrapper ? `w${wrapper.id}` : token.key, wrapper, tokenList: [token] });
  });

  return groupList;
};

export const kerfLineListFor = (tokenList: KerfToken[], lineOf: number[]) => {
  const lineList: Omit<KerfLine, "cut">[] = [];

  tokenList.forEach((token) => {
    const last = lineList.at(-1);
    const index =
      (token.type === "word" ? lineOf[token.piece] : undefined) ?? last?.index ?? kerfFirstLineFor(tokenList, lineOf);

    if (last?.index === index) {
      last.tokenList.push(token);
      return;
    }

    lineList.push({ index, tokenList: [token] });
  });

  const trimmedList = lineList.map((line) => ({ ...line, tokenList: kerfTrimmed(line.tokenList) }));

  return trimmedList.map((line, position) => ({
    ...line,
    cut: {
      startList: kerfSharedIdListFor(trimmedList[position - 1]?.tokenList.at(-1), line.tokenList[0]),
      endList: kerfSharedIdListFor(line.tokenList.at(-1), trimmedList[position + 1]?.tokenList[0]),
    },
  }));
};

export const kerfCutStyleFor = (id: number, cut: KerfCut) => {
  return {
    ...(cut.startList.includes(id) && {
      marginInlineStart: 0,
      paddingInlineStart: 0,
      borderInlineStartWidth: 0,
      borderStartStartRadius: 0,
      borderEndStartRadius: 0,
    }),
    ...(cut.endList.includes(id) && {
      marginInlineEnd: 0,
      paddingInlineEnd: 0,
      borderInlineEndWidth: 0,
      borderStartEndRadius: 0,
      borderEndEndRadius: 0,
    }),
  };
};

export const kerfLineOfFor = (pieceList: (HTMLElement | null)[], flowOfPiece: number[]) => {
  const lineOf: number[] = [];
  let line = -1;
  let previous: { top: number; height: number; flow: number } | null = null;

  for (const [index, flow] of flowOfPiece.entries()) {
    const element = pieceList[index];

    if (!element) continue;

    const { top, height } = element.getBoundingClientRect();

    if (!previous || flow !== previous.flow || top > previous.top + previous.height / 2) line += 1;

    lineOf[index] = line;
    previous = { top, height, flow };
  }

  return lineOf;
};

export const kerfLineOfInPlaceFor = (
  lineList: (HTMLElement | null)[],
  pieceList: (HTMLElement | null)[],
  flowOfPiece: number[],
) => {
  lineList.forEach((line) => line?.style.setProperty("display", "contents"));

  const lineOf = kerfLineOfFor(pieceList, flowOfPiece);

  lineList.forEach((line) => line?.style.setProperty("display", "block"));

  return lineOf;
};

export const kerfContainerFor = (root: HTMLElement | null) => {
  let container = root;

  while (container && /^(inline|contents)/.test(getComputedStyle(container).display))
    container = container.parentElement;

  return container;
};

export const kerfPlayFor = (root: HTMLElement): KerfPlay => {
  return {
    root,
    chars: Array.from(root.querySelectorAll<HTMLElement>('[data-kerf="char"]')),
    words: Array.from(root.querySelectorAll<HTMLElement>('[data-kerf="word"]')),
    lines: Array.from(root.querySelectorAll<HTMLElement>('[data-kerf="line"]')),
  };
};

export const kerfRefSet = (ref: Ref<HTMLElement> | undefined, element: HTMLElement | null) => {
  if (typeof ref === "function") {
    ref(element);
    return;
  }

  if (ref) ref.current = element;
};

const kerfNodeListFor = (children: ReactNode, walk: KerfWalk): KerfNode[] => {
  const nodeList: KerfNode[] = [];

  kerfUnfragmented(children).forEach((child) => {
    if (kerfIsBlock(child)) {
      nodeList.push(kerfBlockFor(child, walk));
      return;
    }

    const last = nodeList.at(-1);
    const flow = last?.type === "flow" ? last : kerfFlowOpen(nodeList, walk);

    kerfFlowAdd(flow, child, [], walk);
  });

  return nodeList.flatMap<KerfNode>((node) => {
    if (node.type !== "flow") return [node];

    const tokenList = kerfTrimmed(node.tokenList);

    return tokenList.length ? [{ ...node, tokenList }] : [];
  });
};

const kerfUnfragmented = (children: ReactNode): ReactNode[] => {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child) || child.type !== Fragment) return [child];

    return kerfUnfragmented(child.props.children);
  });
};

const kerfIsBlock = (child: ReactNode): child is KerfElement => {
  return isValidElement(child) && typeof child.type === "string" && KERF_BLOCK_TAG.has(child.type);
};

const kerfBlockFor = (element: KerfElement, walk: KerfWalk): KerfNode => {
  walk.isWordOpen = false;

  if (!kerfHasChildren(element)) return { type: "raw", key: kerfKeyNext(walk), node: element };

  return {
    type: "block",
    key: kerfKeyNext(walk),
    element,
    nodeList: kerfNodeListFor(element.props.children, walk),
  };
};

const kerfFlowOpen = (nodeList: KerfNode[], walk: KerfWalk) => {
  const flow: KerfFlow = { type: "flow", key: `f${walk.count.flow}`, index: walk.count.flow, tokenList: [] };

  walk.count.flow += 1;
  walk.isWordOpen = false;
  nodeList.push(flow);

  return flow;
};

const kerfFlowAdd = (flow: KerfFlow, child: ReactNode, wrapperList: KerfWrapper[], walk: KerfWalk) => {
  if (typeof child === "string" || typeof child === "number") {
    kerfTextAdd(flow, String(child), wrapperList, walk);
    return;
  }

  if (!isValidElement<{ children?: ReactNode }>(child)) return;

  if (child.type === Fragment) {
    Children.toArray(child.props.children).forEach((inner) => kerfFlowAdd(flow, inner, wrapperList, walk));
    return;
  }

  if (!kerfHasChildren(child)) {
    walk.isWordOpen = false;
    flow.tokenList.push({ type: "atom", key: kerfKeyNext(walk), node: child, wrapperList });
    return;
  }

  const wrapper: KerfWrapper = { id: walk.count.wrapper, element: child };

  walk.count.wrapper += 1;
  Children.toArray(child.props.children).forEach((inner) => kerfFlowAdd(flow, inner, [...wrapperList, wrapper], walk));
};

const kerfTextAdd = (flow: KerfFlow, text: string, wrapperList: KerfWrapper[], walk: KerfWalk) => {
  text.split(/([ \t\n\r\f]+)/).forEach((piece) => {
    if (!piece) return;

    if (/^[ \t\n\r\f]/.test(piece)) {
      walk.isWordOpen = false;

      if (!flow.tokenList.length || flow.tokenList.at(-1)?.type === "space") return;

      flow.tokenList.push({ type: "space", key: kerfKeyNext(walk), wrapperList });
      return;
    }

    if (!walk.isWordOpen) {
      walk.textList.push(`${flow.index}:`);
      walk.count.word += 1;
    }

    const word = walk.count.word - 1;

    walk.flowOfPiece.push(flow.index);
    walk.isWordOpen = true;
    walk.textList[word] += piece;
    flow.tokenList.push({
      type: "word",
      key: kerfKeyNext(walk),
      word,
      piece: walk.count.piece++,
      wrapperList,
      charList: Array.from(walk.segmenter.segment(piece), ({ segment }) => ({
        index: walk.count.char++,
        text: segment,
      })),
    });
  });
};

const kerfHasChildren = (element: KerfElement) => {
  const { children } = element.props;

  return children !== undefined && children !== null && typeof children !== "boolean" && typeof children !== "function";
};

const kerfKeyNext = (walk: KerfWalk) => {
  walk.count.key += 1;

  return `t${walk.count.key}`;
};

const kerfSharedIdListFor = (before: KerfToken | undefined, after: KerfToken | undefined) => {
  if (!before || !after) return [];

  const idList = after.wrapperList.map(({ id }) => id);

  return before.wrapperList.map(({ id }) => id).filter((id) => idList.includes(id));
};

const kerfFirstLineFor = (tokenList: KerfToken[], lineOf: number[]) => {
  const word = tokenList.find((token) => token.type === "word");

  return (word?.type === "word" && lineOf[word.piece]) || 0;
};

const kerfTrimmed = (tokenList: KerfToken[]) => {
  let start = 0;
  let end = tokenList.length;

  while (start < end && tokenList[start].type === "space") start += 1;
  while (end > start && tokenList[end - 1].type === "space") end -= 1;

  return tokenList.slice(start, end);
};
