import { expect, it, vi } from "vitest";
import { buttonsOf } from "../test/buttons-of.js";
import { findAll } from "../test/find-all.js";
import { renderTree } from "../test/render-tree.js";
import { textOf } from "../test/text-of.js";
import { PlayerMessage } from "./player-message.js";

it("shows a busy spinner without a button", () => {
  const nodes = renderTree(<PlayerMessage message={{ title: "Checking your answer" }} isBusy />);
  expect(textOf(nodes)).toBe("Checking your answer");
  expect(findAll(nodes, (element) => element.props["class"] === "mt-spinner")).toHaveLength(1);
  expect(buttonsOf(nodes)).toHaveLength(0);
});

it("shows a body and an action", () => {
  const onAction = vi.fn();
  const nodes = renderTree(
    <PlayerMessage message={{ title: "Ended", body: "Try another one." }} actionLabel="Close" onAction={onAction} />,
  );
  expect(textOf(nodes)).toBe("Ended Try another one. Close");
  expect(findAll(nodes, (element) => element.props["class"] === "mt-spinner")).toHaveLength(0);
  buttonsOf(nodes)[0]?.press();
  expect(onAction).toHaveBeenCalledOnce();
});
