export type HostEvent =
  | { type: "sdkEvent"; name: string; deliveryId?: string; engagementId?: string; properties?: Record<string, unknown> }
  | { type: "backLockChanged"; locked: boolean }
  | { type: "closeRequested" }
  | { type: "redemptionRequested" };

export type HostEventType = HostEvent["type"];
