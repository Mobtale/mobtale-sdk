import { expect, it } from "vitest";
import { renderTree } from "../test/render-tree.js";
import { textOf } from "../test/text-of.js";
import { PreviewApp } from "./preview-app.js";
import { previewPlayerStates, previewZoneStates } from "./preview-states.js";

it("renders a section for every zone and player state", () => {
  const text = textOf(renderTree(<PreviewApp theme={{ mode: "light" }} prefersDark={false} />));
  for (const state of [...previewZoneStates, ...previewPlayerStates]) expect(text).toContain(state.kind);
  expect(text).toContain("Would you try Mango Fizz?");
  expect(text).toContain("You earned 5 Coins");
});
