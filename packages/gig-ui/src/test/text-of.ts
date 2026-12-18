import type { RenderedNode } from "./render-tree.js";

export function textOf(nodes: RenderedNode[]): string {
  return nodes
    .map((node) => (typeof node === "string" ? node : textOf(node.children)))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
