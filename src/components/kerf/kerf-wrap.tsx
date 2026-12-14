import { cloneElement } from "react";
import type { ReactNode } from "react";

import type { KerfWrapper } from "./type.js";

export const KerfWrap = ({ wrapperList, children }: { wrapperList: KerfWrapper[]; children: ReactNode }) => {
  if (!wrapperList.length) return children;

  const [wrapper, ...rest] = wrapperList;

  return cloneElement(wrapper, undefined, <KerfWrap wrapperList={rest}>{children}</KerfWrap>);
};
