import type { BridgeMessage } from "./bridge-message.js";
import { newMessageId } from "./new-message-id.js";
import { bridgeProtocolVersion } from "./protocol-version.js";
import type { UiToShellMethod } from "./ui-to-shell-method.js";

export function createRequest(name: UiToShellMethod, payload: Record<string, unknown> = {}): BridgeMessage {
  return { v: bridgeProtocolVersion, id: newMessageId(), type: "request", name, payload };
}
