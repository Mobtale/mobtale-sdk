import { expect, it, vi } from "vitest";
import { buttonsOf } from "../test/buttons-of.js";
import { renderTree } from "../test/render-tree.js";
import { textOf } from "../test/text-of.js";
import { ZoneMessage } from "./zone-message.js";

it("shows a title and body without a button", () => {
  const nodes = renderTree(<ZoneMessage message={{ title: "No offers", body: "Check back soon." }} />);
  expect(textOf(nodes)).toBe("No offers Check back soon.");
  expect(buttonsOf(nodes)).toHaveLength(0);
});

it("shows an action when it has one", () => {
  const onAction = vi.fn();
  const nodes = renderTree(<ZoneMessage message={{ title: "Failed" }} actionLabel="Try again" onAction={onAction} />);
  buttonsOf(nodes)[0]?.press();
  expect(onAction).toHaveBeenCalledOnce();
});
