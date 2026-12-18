import { expect, it } from "vitest";
import { defaultGigUiCopy } from "../copy/default-gig-ui-copy.js";
import { buttonsOf } from "../test/buttons-of.js";
import { fakeController } from "../test/fake-controller.js";
import { testEngagement, testGig } from "../test/fixtures.js";
import { renderTree } from "../test/render-tree.js";
import { textOf } from "../test/text-of.js";
import type { GigUiViewState } from "../types/gig-ui-view-state.js";
import { lastOf } from "../test/last-of.js";
import { GigUiScreen } from "./gig-ui-screen.js";

function render(state: GigUiViewState) {
  const controller = fakeController();
  const nodes = renderTree(
    <GigUiScreen
      state={state}
      controller={controller}
      copy={defaultGigUiCopy}
      creditName="Coins"
      theme={{ mode: "light" }}
      prefersDark={false}
      preferredVideoHeightPx={480}
      loadHls={() => Promise.reject(new Error("not used"))}
    />,
  );
  return { nodes, controller };
}

it("shows the zone and plays the gig that was started", () => {
  const { nodes, controller } = render({ zone: { kind: "populated", gigs: [testGig] } });
  buttonsOf(nodes)[0]?.press();
  expect(controller.play).toHaveBeenCalledWith(testGig);
});

it("retries the zone from its error state", () => {
  const { nodes, controller } = render({ zone: { kind: "error", code: "INTERNAL" } });
  buttonsOf(nodes)[0]?.press();
  expect(controller.loadZone).toHaveBeenCalledOnce();
});

it("shows the player over the zone and sends the answer", () => {
  const { nodes, controller } = render({
    zone: { kind: "empty" },
    player: { kind: "question", gig: testGig, engagement: testEngagement },
  });
  expect(textOf(nodes)).toContain("Would you try it?");
  buttonsOf(nodes)[0]?.press();
  expect(controller.answer).toHaveBeenCalledWith("opt_yes");
});

it("closes the player", () => {
  const { nodes, controller } = render({
    zone: { kind: "empty" },
    player: { kind: "queued", gig: testGig },
  });
  lastOf(buttonsOf(nodes))?.press();
  expect(controller.closePlayer).toHaveBeenCalledOnce();
});
