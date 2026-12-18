import type { HostEvent } from "../types/host-event.js";

type SdkHostEvent = Extract<HostEvent, { type: "sdkEvent" }>;

// emitEvent comes from the Gig UI frame; only the known fields reach the host's listeners.
export function readSdkEvent(payload: Record<string, unknown>): SdkHostEvent | undefined {
  const { name, deliveryId, engagementId, properties } = payload;
  if (typeof name !== "string" || !/^[a-z_]{1,64}$/.test(name)) return undefined;
  const event: SdkHostEvent = { type: "sdkEvent", name };
  if (typeof deliveryId === "string") event.deliveryId = deliveryId;
  if (typeof engagementId === "string") event.engagementId = engagementId;
  if (typeof properties === "object" && properties !== null && !Array.isArray(properties)) {
    event.properties = { ...(properties as Record<string, unknown>) };
  }
  return event;
}
