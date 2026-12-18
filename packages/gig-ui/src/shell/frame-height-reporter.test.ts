import { expect, it } from "vitest";
import { FrameHeightReporter } from "./frame-height-reporter.js";

function setup() {
  let heightPx = 400.2;
  let resized: (() => void) | undefined;
  const observed: Element[] = [];
  let disconnected = false;
  const reports: number[] = [];
  const reporter = new FrameHeightReporter(
    (callback) => {
      resized = callback;
      return { observe: (element) => void observed.push(element), disconnect: () => void (disconnected = true) };
    },
    () => heightPx,
    (reported) => reports.push(reported),
  );
  return {
    reporter,
    reports,
    observed,
    isDisconnected: () => disconnected,
    resize: (next: number) => {
      heightPx = next;
      resized?.();
    },
  };
}

it("reports the height when it starts and each time it changes", () => {
  const t = setup();
  const root = {} as Element;
  t.reporter.observe(root);
  t.resize(400.1);
  t.resize(612);
  t.resize(612);
  expect(t.observed).toEqual([root]);
  expect(t.reports).toEqual([401, 612]);
});

it("ignores a height of nothing", () => {
  const t = setup();
  t.reporter.observe({} as Element);
  t.resize(0);
  t.resize(Number.NaN);
  expect(t.reports).toEqual([401]);
});

it("stops watching on disconnect", () => {
  const t = setup();
  t.reporter.disconnect();
  expect(t.isDisconnected()).toBe(true);
});
