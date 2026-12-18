import type { BridgeError, BridgeMessage } from "./bridge-message.js";
import { bridgeProtocolVersion } from "./protocol-version.js";

export function createResponse(
  request: BridgeMessage,
  payload: Record<string, unknown> = {},
  error?: BridgeError,
): BridgeMessage {
  const response: BridgeMessage = {
    v: bridgeProtocolVersion,
    id: request.id,
    type: "response",
    name: request.name,
    payload,
  };
  if (error) response.error = error;
  return response;
}
