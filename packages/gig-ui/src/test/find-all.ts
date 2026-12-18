import type { RenderedElement, RenderedNode } from "./render-tree.js";

export function findAll(nodes: RenderedNode[], matches: (element: RenderedElement) => boolean): RenderedElement[] {
  return nodes.flatMap((node) => {
    if (typeof node === "string") return [];
    return [...(matches(node) ? [node] : []), ...findAll(node.children, matches)];
  });
}
