import type { BridgeMessage } from "./bridge-message.js";
import { newMessageId } from "./new-message-id.js";
import { bridgeProtocolVersion } from "./protocol-version.js";
import type { ShellToUiEvent } from "./shell-to-ui-event.js";

export function createEvent(name: ShellToUiEvent, payload: Record<string, unknown> = {}): BridgeMessage {
  return { v: bridgeProtocolVersion, id: newMessageId(), type: "event", name, payload };
}
