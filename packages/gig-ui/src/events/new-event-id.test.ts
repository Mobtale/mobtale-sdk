import { expect, it } from "vitest";
import { newEventId } from "./new-event-id.js";

it("makes short unique ids within the server's 64-character limit", () => {
  const first = newEventId();
  expect(first).toMatch(/^evt_[0-9a-f]{32}$/);
  expect(newEventId()).not.toBe(first);
});
