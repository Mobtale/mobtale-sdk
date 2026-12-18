export type InitErrorCode = "INVALID_OPTIONS" | "NOT_IN_BROWSER";

export type InitResult = { ok: true } | { ok: false; code: InitErrorCode };
