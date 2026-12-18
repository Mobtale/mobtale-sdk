import { expect, it } from "vitest";
import { findAll } from "../test/find-all.js";
import { renderTree } from "../test/render-tree.js";
import { ZoneSkeleton } from "./zone-skeleton.js";

it("is a busy status with a label for screen readers", () => {
  const [card] = findAll(renderTree(<ZoneSkeleton label="Loading offers" />), (element) => element.type === "div");
  expect(card?.props).toMatchObject({ role: "status", "aria-busy": "true", "aria-label": "Loading offers" });
});
