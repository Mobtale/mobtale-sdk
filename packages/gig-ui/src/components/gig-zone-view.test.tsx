import type { VNode } from "preact";
import { expect, it, vi } from "vitest";
import { defaultGigUiCopy } from "../copy/default-gig-ui-copy.js";
import { buttonsOf } from "../test/buttons-of.js";
import { otherGig, testGig } from "../test/fixtures.js";
import { renderTree } from "../test/render-tree.js";
import { textOf } from "../test/text-of.js";
import type { GigZoneState } from "../types/gig-zone-state.js";
import { GigZoneView } from "./gig-zone-view.js";

function render(state: GigZoneState, onRetry = vi.fn()) {
  return renderTree(
    <GigZoneView state={state} copy={defaultGigUiCopy} creditName="Coins" onPlay={() => {}} onRetry={onRetry} />,
  );
}

it.each<[GigZoneState, string]>([
  [{ kind: "loading" }, ""],
  [{ kind: "empty" }, "No offers right now Check back soon."],
  [{ kind: "dailyCapReached" }, "You've reached today's limit More offers tomorrow."],
  [{ kind: "paused" }, "Offers are paused Check back soon."],
  [{ kind: "offline" }, "You're offline Connect to the internet to see offers."],
  [{ kind: "error", code: "INTERNAL" }, "Offers didn't load Try again in a moment. Try again"],
])("renders the %j state", (state, text) => {
  expect(textOf(render(state))).toBe(text);
});

it("shows a card for every gig", () => {
  const buttons = buttonsOf(render({ kind: "populated", gigs: [testGig, otherGig] }));
  expect(buttons.map((button) => button.label)).toEqual(["Start", "Start"]);
});

it("retries from the error state", () => {
  const onRetry = vi.fn();
  buttonsOf(render({ kind: "error", code: "INTERNAL" }, onRetry))[0]?.press();
  expect(onRetry).toHaveBeenCalledOnce();
});

it("lets the caller watch each card by its delivery", () => {
  const observeCard = vi.fn();
  const zone = GigZoneView({
    state: { kind: "populated", gigs: [testGig, otherGig] },
    copy: defaultGigUiCopy,
    creditName: "Coins",
    onPlay: () => {},
    onRetry: () => {},
    observeCard,
  }) as VNode<{ children: VNode<{ cardRef: (element: Element | null) => void }>[] }>;
  const element = {} as Element;
  zone.props.children[1]?.props.cardRef(element);
  expect(observeCard).toHaveBeenCalledWith("dlv_2", element);
});
