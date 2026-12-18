import type { GigUiController } from "../app/gig-ui-controller.js";
import type { EventQueue } from "../events/event-queue.js";
import type { PartnerTheme } from "./partner-theme.js";

export type StartedGigUi = {
  controller: GigUiController;
  events: EventQueue;
  theme: PartnerTheme;
  creditName: string;
};
