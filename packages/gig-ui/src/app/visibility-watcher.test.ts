import { expect, it, vi } from "vitest";
import type { IntersectionEntryLike } from "../types/intersection-observer-like.js";
import { VisibilityWatcher } from "./visibility-watcher.js";

function setup() {
  let report: (entries: IntersectionEntryLike[]) => void = () => {};
  const observer = { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
  const createObserver = vi.fn((callback: (entries: IntersectionEntryLike[]) => void) => {
    report = callback;
    return observer;
  });
  const onChange = vi.fn();
  const watcher = new VisibilityWatcher(createObserver, 0.5, onChange);
  return { watcher, observer, createObserver, onChange, report: (entries: IntersectionEntryLike[]) => report(entries) };
}

const card = {} as Element;
const otherCard = {} as Element;

it("watches at the configured ratio", () => {
  const { createObserver } = setup();
  expect(createObserver).toHaveBeenCalledWith(expect.any(Function), { threshold: [0, 0.5] });
});

it("reports a card as visible only when enough of it shows", () => {
  const t = setup();
  t.watcher.watch("dlv_1", card);
  t.report([{ target: card, isIntersecting: true, intersectionRatio: 0.3 }]);
  t.report([{ target: card, isIntersecting: true, intersectionRatio: 0.6 }]);
  t.report([{ target: otherCard, isIntersecting: true, intersectionRatio: 1 }]);
  expect(t.observer.observe).toHaveBeenCalledWith(card);
  expect(t.onChange.mock.calls).toEqual([
    ["dlv_1", false],
    ["dlv_1", true],
  ]);
});

it("stops watching a card that left the page and reports it hidden", () => {
  const t = setup();
  t.watcher.watch("dlv_1", card);
  t.watcher.watch("dlv_1", card);
  t.watcher.watch("dlv_1", null);
  t.report([{ target: card, isIntersecting: true, intersectionRatio: 1 }]);
  expect(t.observer.observe).toHaveBeenCalledOnce();
  expect(t.observer.unobserve).toHaveBeenCalledWith(card);
  expect(t.onChange.mock.calls).toEqual([["dlv_1", false]]);
});

it("disconnects", () => {
  const t = setup();
  t.watcher.watch("dlv_1", card);
  t.watcher.disconnect();
  t.report([{ target: card, isIntersecting: true, intersectionRatio: 1 }]);
  expect(t.observer.disconnect).toHaveBeenCalledOnce();
  expect(t.onChange).not.toHaveBeenCalled();
});
