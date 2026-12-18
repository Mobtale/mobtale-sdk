import type { DocumentLike, ElementLike } from "../types/document-like.js";

export type FakeElement = ElementLike & {
  tagName: string;
  attributes: Record<string, string>;
  children: FakeElement[];
  removed: boolean;
  contentWindow?: object;
};

export function fakeElement(tagName: string): FakeElement {
  const element: FakeElement = {
    tagName,
    style: {},
    textContent: null,
    attributes: {},
    children: [],
    removed: false,
    setAttribute: (name, value) => void (element.attributes[name] = value),
    appendChild: (child) => element.children.push(child as FakeElement),
    remove: () => void (element.removed = true),
  };
  if (tagName === "iframe") element.contentWindow = {};
  return element;
}

export const fakeDocument: DocumentLike = { createElement: fakeElement };
