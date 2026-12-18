import type { ApiError } from "@mobtale/api-client";
import type { RejectReason } from "../types/reject-reason.js";

export function rejectReasonForError(error: ApiError): RejectReason {
  switch (error.code) {
    case "FRAUD_DETECTED":
      return "fraud";
    case "DELIVERY_INVALID":
    case "START_TOKEN_INVALID":
    case "SESSION_EXPIRED":
      return "expired";
    case "DAILY_CAP_REACHED":
      return "dailyCap";
    default:
      return "unavailable";
  }
}
