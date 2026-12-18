import type { BridgeMessage } from "./bridge-message.js";
import { isBridgeName } from "./is-bridge-name.js";
import { bridgeProtocolVersion } from "./protocol-version.js";

const messageTypes: ReadonlySet<string> = new Set(["request", "response", "event"]);
const maxIdLength = 64;

// Anything not on the allowlist or from another protocol version is dropped, never acted on.
export function parseBridgeMessage(raw: unknown): BridgeMessage | null {
  const value = typeof raw === "string" ? safeJsonParse(raw) : raw;
  if (!isPlainObject(value)) return null;

  const { v, id, type, name, payload, error } = value;
  if (v !== bridgeProtocolVersion) return null;
  if (typeof id !== "string" || id.length === 0 || id.length > maxIdLength) return null;
  if (typeof type !== "string" || !messageTypes.has(type)) return null;
  if (!isBridgeName(name)) return null;
  if (payload !== undefined && !isPlainObject(payload)) return null;

  const message: BridgeMessage = { v, id, type: type as BridgeMessage["type"], name, payload: payload ?? {} };
  if (isPlainObject(error) && typeof error.code === "string" && typeof error.message === "string") {
    message.error = { code: error.code, message: error.message };
  }
  return message;
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
