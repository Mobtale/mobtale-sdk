import type { HostEvent, HostEventType } from "./host-event.js";

export type HostListener<T extends HostEventType> = (event: Extract<HostEvent, { type: T }>) => void;
