import type { FrameLike } from "./frame-like.js";
import type { ShellRequestHandler } from "./shell-request-handler.js";

export type BridgeHostOptions = {
  frame: FrameLike;
  gigUiOrigin: string;
  post: (message: unknown, targetOrigin: string) => void;
  handle: ShellRequestHandler;
};
