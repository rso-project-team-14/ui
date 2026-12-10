export interface PingResponse {
  service: string;
  version: string;
  time: string;
}

export function pingUrl(service: string, apiBaseUrl = ""): string {
  return `${apiBaseUrl}/api/${service}/v1/ping`;
}

/** A service that does not answer within `timeoutMs` is shown as not responding. */
export async function ping(
  service: string,
  { apiBaseUrl, timeoutMs, signal }: { apiBaseUrl: string; timeoutMs: number; signal?: AbortSignal },
): Promise<PingResponse> {
  const ctrl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ctrl.abort();
  }, timeoutMs);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener("abort", onAbort);
  try {
    const res = await fetch(pingUrl(service, apiBaseUrl), { signal: ctrl.signal, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = (await res.json()) as Partial<PingResponse>;
    if (typeof body.service !== "string" || typeof body.version !== "string" || typeof body.time !== "string") {
      throw new Error("Unexpected response shape");
    }
    // A different name means the route leads to the wrong service (e.g. a misconfigured gateway).
    if (body.service !== service) throw new Error(`Wrong service answered: expected "${service}", got "${body.service}"`);
    return body as PingResponse;
  } catch (err) {
    if (timedOut) throw new Error(`No answer within ${timeoutMs / 1000} s, will try again`);
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}
