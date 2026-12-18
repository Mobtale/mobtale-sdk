import { expect, it, vi } from "vitest";
import { defaultGigUiCopy } from "../copy/default-gig-ui-copy.js";
import { buttonsOf } from "../test/buttons-of.js";
import { testGig } from "../test/fixtures.js";
import { renderTree } from "../test/render-tree.js";
import { textOf } from "../test/text-of.js";
import { GigCard } from "./gig-card.js";

it("shows the brand and reward and plays the gig on start", () => {
  const onPlay = vi.fn();
  const nodes = renderTree(<GigCard gig={testGig} copy={defaultGigUiCopy} creditName="Coins" onPlay={onPlay} />);
  expect(textOf(nodes)).toBe("Brand Watch and answer to earn 5 Coins Start");
  buttonsOf(nodes)[0]?.press();
  expect(onPlay).toHaveBeenCalledWith(testGig);
});

it("hands its element to the caller so it can be watched", () => {
  const cardRef = vi.fn();
  const vnode = GigCard({ gig: testGig, copy: defaultGigUiCopy, creditName: "Coins", onPlay: () => {}, cardRef });
  expect(vnode.type).toBe("article");
  expect(vnode.ref).toBe(cardRef);
});
