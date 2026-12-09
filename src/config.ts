/**
 * Runtime configuration. The build is the same in every environment (plan.md 1.10);
 * what differs is the `config.json` that is served next to `index.html`.
 * In Kubernetes it comes from a ConfigMap mounted over `/config.json`.
 * A missing or broken file is not an error: the defaults below are used.
 */
export interface AppConfig {
  /** Label shown in the header, e.g. "kind" or "staging". Empty hides it. */
  environment: string;
  /** Prefix for every API call. Empty means the same origin, which is what the gateway gives (plan.md 1.10). */
  apiBaseUrl: string;
  pingIntervalMs: number;
  /** Must be shorter than pingIntervalMs so ping rounds never overlap. */
  pingTimeoutMs: number;
}

export const DEFAULT_CONFIG: AppConfig = {
  environment: "",
  apiBaseUrl: "",
  pingIntervalMs: 10_000,
  pingTimeoutMs: 5_000,
};

const isMs = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 100;

/** Takes whatever the file contained and returns a usable config. Invalid fields fall back to the defaults. */
export function parseConfig(raw: unknown): AppConfig {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const cfg: AppConfig = {
    environment: typeof r.environment === "string" ? r.environment.trim() : DEFAULT_CONFIG.environment,
    apiBaseUrl: typeof r.apiBaseUrl === "string" ? r.apiBaseUrl.trim().replace(/\/+$/, "") : DEFAULT_CONFIG.apiBaseUrl,
    pingIntervalMs: isMs(r.pingIntervalMs) ? r.pingIntervalMs : DEFAULT_CONFIG.pingIntervalMs,
    pingTimeoutMs: isMs(r.pingTimeoutMs) ? r.pingTimeoutMs : DEFAULT_CONFIG.pingTimeoutMs,
  };
  if (cfg.pingTimeoutMs >= cfg.pingIntervalMs) {
    cfg.pingIntervalMs = DEFAULT_CONFIG.pingIntervalMs;
    cfg.pingTimeoutMs = DEFAULT_CONFIG.pingTimeoutMs;
  }
  return cfg;
}

export async function loadConfig(url = "/config.json"): Promise<AppConfig> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3000);
  try {
    const res = await fetch(url, { cache: "no-store", signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseConfig(await res.json());
  } catch {
    console.info("No usable config.json, using the default configuration.");
    return DEFAULT_CONFIG;
  } finally {
    clearTimeout(timer);
  }
}
