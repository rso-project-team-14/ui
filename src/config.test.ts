import { afterEach, describe, expect, it, vi } from "vitest";
import { apiBase, DEFAULT_CONFIG, loadConfig, parseConfig } from "./config";

afterEach(() => vi.unstubAllGlobals());

describe("parseConfig", () => {
  it("uses the defaults for anything that is not an object", () => {
    expect(parseConfig(null)).toEqual(DEFAULT_CONFIG);
    expect(parseConfig("hello")).toEqual(DEFAULT_CONFIG);
  });

  it("takes valid values and trims the trailing slash of the base URL", () => {
    expect(parseConfig({ environment: " staging ", apiBaseUrl: "https://gw.example/", apiPort: 8888, pingIntervalMs: 20000, pingTimeoutMs: 3000 })).toEqual({
      environment: "staging",
      apiBaseUrl: "https://gw.example",
      apiPort: 8888,
      pingIntervalMs: 20000,
      pingTimeoutMs: 3000,
    });
  });

  it("ignores invalid fields one by one", () => {
    expect(parseConfig({ pingIntervalMs: "fast", pingTimeoutMs: 3000, apiBaseUrl: 5, apiPort: 70000 })).toEqual({ ...DEFAULT_CONFIG, pingTimeoutMs: 3000 });
  });

  it("falls back to the default timing when the timeout is not shorter than the interval", () => {
    expect(parseConfig({ pingIntervalMs: 4000, pingTimeoutMs: 5000 })).toEqual(DEFAULT_CONFIG);
  });
});

describe("apiBase", () => {
  const loc = { protocol: "http:", hostname: "localhost" } as Location;

  it("is the same origin by default", () => {
    expect(apiBase(DEFAULT_CONFIG, loc)).toBe("");
  });

  it("uses the page's host on apiPort", () => {
    expect(apiBase({ ...DEFAULT_CONFIG, apiPort: 8888 }, loc)).toBe("http://localhost:8888");
  });

  it("prefers apiBaseUrl over apiPort", () => {
    expect(apiBase({ ...DEFAULT_CONFIG, apiBaseUrl: "https://gw.example", apiPort: 8888 }, loc)).toBe("https://gw.example");
  });
});

describe("loadConfig", () => {
  it("reads config.json", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(JSON.stringify({ environment: "kind" })))));
    expect((await loadConfig()).environment).toBe("kind");
  });

  it.each([
    ["a missing file", () => Promise.resolve(new Response("", { status: 404 }))],
    ["a page that is not JSON", () => Promise.resolve(new Response("<html></html>"))],
    ["a network failure", () => Promise.reject(new TypeError("failed"))],
  ])("uses the defaults for %s", async (_, f) => {
    vi.stubGlobal("fetch", vi.fn(f));
    vi.spyOn(console, "info").mockImplementation(() => {});
    expect(await loadConfig()).toEqual(DEFAULT_CONFIG);
  });
});
