import { expect, it, vi } from "vitest";
import { defaultGigUiCopy } from "../copy/default-gig-ui-copy.js";
import { buttonsOf } from "../test/buttons-of.js";
import { renderTree } from "../test/render-tree.js";
import { textOf } from "../test/text-of.js";
import { CompletionView } from "./completion-view.js";

it("celebrates with the credits earned and the new balance", () => {
  const onClose = vi.fn();
  const nodes = renderTree(
    <CompletionView
      copy={defaultGigUiCopy}
      creditName="Coins"
      creditsEarned={5}
      balanceCredits={40}
      onClose={onClose}
    />,
  );
  expect(textOf(nodes)).toBe("You earned 5 Coins Your balance: 40 Coins Close");
  buttonsOf(nodes)[0]?.press();
  expect(onClose).toHaveBeenCalledOnce();
});
