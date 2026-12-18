// Calls that expire together share one renewal, so the partner backend is asked once.
export function createSessionRenewer(refreshSessionToken?: () => Promise<string>): () => Promise<boolean> {
  let inFlight: Promise<boolean> | undefined;
  return () => {
    if (!refreshSessionToken) return Promise.resolve(false);
    inFlight ??= refreshSessionToken()
      .then((token) => typeof token === "string" && token.length > 0)
      .catch(() => false)
      .finally(() => {
        inFlight = undefined;
      });
    return inFlight;
  };
}
