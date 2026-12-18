import type { SdkEvent } from "@mobtale/api-client";

export type EventInput = Omit<SdkEvent, "eventId" | "sequence" | "occurredAt">;
