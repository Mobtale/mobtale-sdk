import { expect, it } from "vitest";
import { defaultGigUiCopy } from "./default-gig-ui-copy.js";

it("fills credits into the sentences that mention them", () => {
  expect(defaultGigUiCopy.cardReward("5 Coins")).toBe("Watch and answer to earn 5 Coins");
  expect(defaultGigUiCopy.completedTitle("5 Coins")).toBe("You earned 5 Coins");
  expect(defaultGigUiCopy.completedBalance("40 Coins")).toBe("Your balance: 40 Coins");
});

it("never tells the user why a completion was refused as fraud", () => {
  expect(defaultGigUiCopy.rejected.fraud.body).toBeUndefined();
});
