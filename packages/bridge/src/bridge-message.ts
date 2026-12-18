import type { BridgeMessageType } from "./bridge-message-type.js";
import type { BridgeName } from "./bridge-name.js";

export type BridgeMessage = {
  v: number;
  id: string;
  type: BridgeMessageType;
  name: BridgeName;
  payload: Record<string, unknown>;
  error?: BridgeError;
};

export type BridgeError = {
  code: string;
  message: string;
};
