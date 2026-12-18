export type ElementLike = {
  style: Record<string, string>;
  textContent: string | null;
  setAttribute(name: string, value: string): void;
  appendChild(child: ElementLike): unknown;
  remove(): void;
};

export type DocumentLike = {
  createElement(tagName: string): ElementLike;
};
