import type { ApiError } from "@mobtale/api-client";
import type { GigZoneState } from "../types/gig-zone-state.js";

export function zoneStateForError(error: ApiError): GigZoneState {
  if (error.code === "NETWORK_ERROR" || error.code === "TIMEOUT") return { kind: "offline" };
  return { kind: "error", code: error.code };
}
