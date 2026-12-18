import { findAll } from "./find-all.js";
import type { RenderedElement, RenderedNode } from "./render-tree.js";
import { textOf } from "./text-of.js";

export function buttonsOf(
  nodes: RenderedNode[],
): Array<{ label: string; element: RenderedElement; press: () => void }> {
  return findAll(nodes, (element) => element.type === "button").map((element) => ({
    label: textOf(element.children),
    element,
    press: () => (element.props["onClick"] as () => void)(),
  }));
}
