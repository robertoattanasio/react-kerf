import { cloneElement, Fragment, useCallback, useRef } from "react";
import type { CSSProperties, ReactElement, ReactNode, RefObject } from "react";

import { kerfCutStyleFor, kerfGroupListFor, kerfLineListFor, kerfRefSet, kerfTreeFor } from "./kerf.helper.js";
import { useKerfLine, useKerfPlay } from "./kerf.hook.js";
import type {
  KerfCut,
  KerfGroup,
  KerfLine,
  KerfNode,
  KerfParts,
  KerfProps,
  KerfRootProps,
  KerfToken,
  KerfTree,
  KerfWordToken,
} from "./kerf.type.js";

export const Kerf = ({ children, render = <div />, line = false, play = true, onPlay }: KerfProps) => {
  const tree = kerfTreeFor(children);

  if (!line) return <Flat tree={tree} render={render} play={play} onPlay={onPlay} />;

  return <Lined tree={tree} render={render} play={play} onPlay={onPlay} />;
};

const Flat = ({
  tree,
  render,
  play,
  onPlay,
}: {
  tree: KerfTree;
  render: ReactElement;
  play: boolean;
  onPlay: KerfProps["onPlay"];
}) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const { isPlaying, isHidden } = useKerfPlay({ isSplit: true, play, rootRef, onPlay });

  return (
    <Root render={render} isPlaying={isPlaying} isHidden={isHidden} rootRef={rootRef}>
      <NodeList nodeList={tree.nodeList} parts={{ lineOf: null, wordRef: null, lineRef: null }} />
    </Root>
  );
};

const Lined = ({
  tree,
  render,
  play,
  onPlay,
}: {
  tree: KerfTree;
  render: ReactElement;
  play: boolean;
  onPlay: KerfProps["onPlay"];
}) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const { wordRef, lineRef, lineOf } = useKerfLine({ tree, rootRef });
  const { isPlaying, isHidden } = useKerfPlay({ isSplit: lineOf !== null, play, rootRef, onPlay });

  return (
    <Root render={render} isPlaying={isPlaying} isHidden={isHidden} rootRef={rootRef}>
      <NodeList nodeList={tree.nodeList} parts={{ wordRef, lineRef, lineOf }} />
    </Root>
  );
};

const Root = ({
  render,
  isPlaying,
  isHidden,
  rootRef,
  children,
}: {
  render: ReactElement;
  isPlaying: boolean;
  isHidden: boolean;
  rootRef: RefObject<HTMLElement | null>;
  children: ReactNode;
}) => {
  const root = render as ReactElement<KerfRootProps>;
  const outerRef = root.props.ref;
  const ref = useCallback(
    (element: HTMLElement | null) => {
      rootRef.current = element;
      kerfRefSet(outerRef, element);
    },
    [rootRef, outerRef],
  );

  return cloneElement(
    root,
    {
      "data-kerf": "root",
      "data-kerf-play": isPlaying ? "" : undefined,
      style: isHidden ? { opacity: 0, pointerEvents: "none", ...root.props.style } : root.props.style,
      ref,
    } as KerfRootProps,
    children,
  );
};

const NodeList = ({ nodeList, parts }: { nodeList: KerfNode[]; parts: KerfParts }) => {
  return nodeList.map((node) => <Node key={node.key} node={node} parts={parts} />);
};

const Node = ({ node, parts }: { node: KerfNode; parts: KerfParts }) => {
  if (node.type === "raw") return node.node;

  if (node.type === "block") {
    return cloneElement(node.element, undefined, <NodeList nodeList={node.nodeList} parts={parts} />);
  }

  if (!parts.lineOf) return <Nest tokenList={node.tokenList} depth={0} cut={null} parts={parts} />;

  return <LineList tokenList={node.tokenList} lineOf={parts.lineOf} parts={parts} />;
};

const LineList = ({ tokenList, lineOf, parts }: { tokenList: KerfToken[]; lineOf: number[]; parts: KerfParts }) => {
  return kerfLineListFor(tokenList, lineOf).map((line, position) => (
    <Fragment key={line.index}>
      {position > 0 && " "}
      <Line line={line} parts={parts} />
    </Fragment>
  ));
};

const Line = ({ line, parts }: { line: KerfLine; parts: KerfParts }) => {
  const { lineRef } = parts;

  return (
    <span
      ref={
        lineRef
          ? (element) => {
              lineRef.current[line.index] = element;
            }
          : undefined
      }
      data-kerf="line"
      style={{ display: "block", "--line": line.index, ...(line.index > 0 && { textIndent: 0 }) } as CSSProperties}
    >
      <Nest tokenList={line.tokenList} depth={0} cut={line.cut} parts={parts} />
    </span>
  );
};

const Nest = ({
  tokenList,
  depth,
  cut,
  parts,
}: {
  tokenList: KerfToken[];
  depth: number;
  cut: KerfCut | null;
  parts: KerfParts;
}) => {
  return kerfGroupListFor(tokenList, depth).map((group) => (
    <Group key={group.key} group={group} depth={depth} cut={cut} parts={parts} />
  ));
};

const Group = ({
  group,
  depth,
  cut,
  parts,
}: {
  group: KerfGroup;
  depth: number;
  cut: KerfCut | null;
  parts: KerfParts;
}) => {
  if (!group.wrapper) return <Token token={group.tokenList[0]} parts={parts} />;

  return cloneElement(
    group.wrapper.element,
    cut ? { style: { ...group.wrapper.element.props.style, ...kerfCutStyleFor(group.wrapper.id, cut) } } : undefined,
    <Nest tokenList={group.tokenList} depth={depth + 1} cut={cut} parts={parts} />,
  );
};

const Token = ({ token, parts }: { token: KerfToken; parts: KerfParts }) => {
  if (token.type === "space") return " ";
  if (token.type === "atom") return token.node;

  return <Word token={token} parts={parts} />;
};

const Word = ({ token, parts }: { token: KerfWordToken; parts: KerfParts }) => {
  const { wordRef } = parts;

  return (
    <span
      ref={
        wordRef
          ? (element) => {
              wordRef.current[token.piece] = element;
            }
          : undefined
      }
      data-kerf="word"
      style={{ whiteSpace: "nowrap", "--word": token.word } as CSSProperties}
    >
      <CharList token={token} />
    </span>
  );
};

const CharList = ({ token }: { token: KerfWordToken }) => {
  return token.charList.map((char) => (
    <span key={char.index} data-kerf="char" style={{ "--char": char.index } as CSSProperties}>
      {char.text}
    </span>
  ));
};
