import { useCallback, useEffect, useState } from "react";
import { ping, type PingResponse } from "./api/ping";
import { apiBase, type AppConfig } from "./config";
import { SERVICES } from "./services";

export type PingResult =
  | { status: "loading" }
  | { status: "ok"; data: PingResponse }
  | { status: "error"; message: string };

type Results = Record<string, PingResult>;

const initial = (): Results => Object.fromEntries(SERVICES.map((s) => [s.name, { status: "loading" } as PingResult]));

export function usePings(config: AppConfig) {
  const { pingIntervalMs, pingTimeoutMs } = config;
  const apiBaseUrl = apiBase(config);
  const [results, setResults] = useState<Results>(initial);
  const [round, setRound] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    const check = () => {
      for (const s of SERVICES) {
        ping(s.name, { apiBaseUrl, timeoutMs: pingTimeoutMs, signal: ctrl.signal }).then(
          (data) => setResults((r) => ({ ...r, [s.name]: { status: "ok", data } })),
          (err: unknown) => {
            if (ctrl.signal.aborted) return;
            setResults((r) => ({ ...r, [s.name]: { status: "error", message: err instanceof Error ? err.message : String(err) } }));
          },
        );
      }
    };
    check();
    const timer = setInterval(check, pingIntervalMs);
    return () => {
      clearInterval(timer);
      ctrl.abort();
    };
  }, [round, apiBaseUrl, pingIntervalMs, pingTimeoutMs]);

  // Restarts the cycle at once; the old results stay visible until the new answers arrive.
  const refresh = useCallback(() => setRound((n) => n + 1), []);
  return { results, refresh };
}
