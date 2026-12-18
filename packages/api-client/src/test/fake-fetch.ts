export type FakeResponse = { status: number; body?: unknown; headers?: Record<string, string> } | "network-error";

export type RecordedCall = { url: string; init: RequestInit };

export function fakeFetch(responses: FakeResponse[]): { fetch: typeof fetch; calls: RecordedCall[] } {
  const calls: RecordedCall[] = [];
  const queue = [...responses];
  const fetchImpl = async (url: string | URL | Request, init?: RequestInit): Promise<Response> => {
    calls.push({ url: String(url), init: init ?? {} });
    const next = queue.shift();
    if (!next) throw new Error("fakeFetch: no response queued");
    if (next === "network-error") throw new TypeError("network down");
    return new Response(next.body === undefined ? null : JSON.stringify(next.body), {
      status: next.status,
      headers: { "Content-Type": "application/json", ...next.headers },
    });
  };
  return { fetch: fetchImpl as typeof fetch, calls };
}
