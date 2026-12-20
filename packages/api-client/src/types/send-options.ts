// keepalive lets a request finish after the page unloads (pagehide, app to
// background). Browsers cap keepalive bodies at 64 KB per page, so only the
// last flush before leaving asks for it.
export type SendOptions = {
  keepalive?: boolean;
};
