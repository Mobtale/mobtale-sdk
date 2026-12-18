import { expect, it } from "vitest";
import { readSdkEvent } from "./read-sdk-event.js";

it("passes on the event's known fields", () => {
  expect(
    readSdkEvent({
      name: "gig_completed",
      deliveryId: "dlv_1",
      engagementId: "eng_1",
      properties: { creditsEarned: 5 },
      extra: 1,
    }),
  ).toEqual({
    type: "sdkEvent",
    name: "gig_completed",
    deliveryId: "dlv_1",
    engagementId: "eng_1",
    properties: { creditsEarned: 5 },
  });
});

it.each([[{}], [{ name: "<script>" }], [{ name: 5 }]])("rejects %j", (payload) => {
  expect(readSdkEvent(payload)).toBeUndefined();
});

it("leaves out fields of the wrong type", () => {
  expect(readSdkEvent({ name: "gig_opened", deliveryId: 1, properties: [] })).toEqual({
    type: "sdkEvent",
    name: "gig_opened",
  });
});
