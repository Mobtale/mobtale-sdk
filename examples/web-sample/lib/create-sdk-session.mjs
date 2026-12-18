// What the partner's backend does: trades its API secret for a short-lived
// session token for one user. The secret never leaves this server.
export async function createSdkSession(config, fetchFn) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.requestTimeoutMs);
  try {
    const response = await fetchFn(`${config.apiBaseUrl}/v1/sdk/sessions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiSecret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ partnerUserRef: config.partnerUserRef }),
      signal: controller.signal,
    });
    if (!response.ok) return { ok: false, status: response.status };
    const body = await response.json();
    if (typeof body?.sessionToken !== "string" || body.sessionToken === "") return { ok: false, status: 502 };
    return { ok: true, sessionToken: body.sessionToken, environment: body.environment ?? config.environment };
  } catch {
    return { ok: false, status: 502 };
  } finally {
    clearTimeout(timer);
  }
}
