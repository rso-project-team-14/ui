import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { DEFAULT_CONFIG } from "./config";

const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));
/** A healthy service: answers with the name it was asked for (the segment after /api/). */
const answer = (url: string) => json({ service: url.split("/api/")[1].split("/")[0], version: "1", time: "t" });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("App", () => {
  it("shows green for answering services and red for failing ones", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        if (url === "/api/challenge/v1/ping") return json({}, 503);
        const service = url.split("/")[2];
        return json({ service, version: "0.1.0", time: "2026-12-09T12:00:00Z" });
      }),
    );
    render(<App config={DEFAULT_CONFIG} />);
    await waitFor(() => expect(screen.getByText("3 of 4 services answering")).toBeInTheDocument());
    expect(screen.getByTestId("card-challenge")).toHaveTextContent("Not responding");
    expect(screen.getByTestId("card-challenge")).toHaveTextContent("HTTP 503");
    expect(screen.getByTestId("card-participation")).toHaveTextContent("Online");
    expect(screen.getByTestId("card-participation")).toHaveTextContent("0.1.0");
  });

  it("calls the gateway path of every service", async () => {
    const fetchMock = vi.fn(answer);
    vi.stubGlobal("fetch", fetchMock);
    render(<App config={DEFAULT_CONFIG} />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
    const urls = fetchMock.mock.calls.map((c) => (c as unknown as [string])[0]).sort();
    expect(urls).toEqual([
      "/api/challenge/v1/ping",
      "/api/company-membership/v1/ping",
      "/api/donation-impact/v1/ping",
      "/api/participation/v1/ping",
    ]);
  });

  it("treats a malformed body as an error", async () => {
    vi.stubGlobal("fetch", vi.fn(() => json({ hello: "world" })));
    render(<App config={DEFAULT_CONFIG} />);
    await waitFor(() => expect(screen.getByText("0 of 4 services answering")).toBeInTheDocument());
  });

  it("shows a service that answers with another name as an error", async () => {
    vi.stubGlobal("fetch", vi.fn((url: string) => (url.includes("/challenge/") ? json({ service: "participation", version: "1", time: "t" }) : answer(url))));
    render(<App config={DEFAULT_CONFIG} />);
    await waitFor(() => expect(screen.getByText("3 of 4 services answering")).toBeInTheDocument());
    expect(screen.getByTestId("card-challenge")).toHaveTextContent('Wrong service answered: expected "challenge", got "participation"');
  });

  it("re-checks on button click", async () => {
    const fetchMock = vi.fn(answer);
    vi.stubGlobal("fetch", fetchMock);
    render(<App config={DEFAULT_CONFIG} />);
    await waitFor(() => expect(screen.getByText("4 of 4 services answering")).toBeInTheDocument());
    await userEvent.click(screen.getByRole("button", { name: "Check again" }));
    await waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(8));
  });

  it("pings again every 10 seconds", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fetchMock = vi.fn(answer);
    vi.stubGlobal("fetch", fetchMock);
    render(<App config={DEFAULT_CONFIG} />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fetchMock).toHaveBeenCalledTimes(8);
  });

  it("shows a service that does not answer within 5 seconds as not responding", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string, init: RequestInit) => {
        if (url.includes("/participation/")) {
          return new Promise((_, reject) => init.signal!.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError"))));
        }
        return answer(url);
      }),
    );
    render(<App config={DEFAULT_CONFIG} />);
    await waitFor(() => expect(screen.getByTestId("card-challenge")).toHaveTextContent("Online"));
    expect(screen.getByTestId("card-participation")).toHaveTextContent("Checking");
    await vi.advanceTimersByTimeAsync(5000);
    await waitFor(() => expect(screen.getByTestId("card-participation")).toHaveTextContent("No answer within 5 s, will try again"));
    expect(screen.getByTestId("card-challenge")).toHaveTextContent("Online");
  });

  it("uses the base URL, interval and environment label from the config", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fetchMock = vi.fn(answer);
    vi.stubGlobal("fetch", fetchMock);
    render(<App config={{ environment: "kind", apiBaseUrl: "https://gw.example", apiPort: 0, pingIntervalMs: 2000, pingTimeoutMs: 1000 }} />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
    expect(fetchMock.mock.calls[0]).toEqual([expect.stringMatching(/^https:\/\/gw\.example\/api\/.+\/v1\/ping$/), expect.anything()]);
    expect(screen.getByText("kind")).toBeInTheDocument();
    await vi.advanceTimersByTimeAsync(2000);
    expect(fetchMock).toHaveBeenCalledTimes(8);
  });
});
