import type { ComponentChildren, VNode } from "preact";

export type RenderedElement = {
  type: string | (abstract new (...args: never[]) => unknown);
  props: Record<string, unknown>;
  children: RenderedNode[];
};
export type RenderedNode = RenderedElement | string;

// Expands function components without a DOM; class components are kept as leaves.
export function renderTree(node: ComponentChildren): RenderedNode[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number" || typeof node === "bigint") return [String(node)];
  if (Array.isArray(node)) return node.flatMap((child) => renderTree(child as ComponentChildren));
  const vnode = node as VNode<Record<string, unknown>>;
  const props = vnode.props;
  if (typeof vnode.type === "function") {
    const component = vnode.type as unknown as { prototype?: { render?: unknown } } & ((
      p: unknown,
    ) => ComponentChildren);
    if (component.prototype?.render) {
      return [{ type: vnode.type as unknown as RenderedElement["type"], props, children: [] }];
    }
    return renderTree(component(props));
  }
  return [{ type: vnode.type as string, props, children: renderTree(props["children"] as ComponentChildren) }];
}
