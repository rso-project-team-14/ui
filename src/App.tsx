import { ServiceCard } from "./components/ServiceCard";
import type { AppConfig } from "./config";
import { SERVICES } from "./services";
import { usePings } from "./usePings";

export default function App({ config }: { config: AppConfig }) {
  const { results, refresh } = usePings(config);
  const values = Object.values(results);
  const okCount = values.filter((r) => r.status === "ok").length;
  const pending = values.some((r) => r.status === "loading");

  return (
    <div className="page">
      <header className="hero">
        <h1>
          MI {config.environment && <span className="env">{config.environment}</span>}
        </h1>
        <p>Stage 1 demo: every {config.pingIntervalMs / 1000} seconds the page calls each backend service and shows whether it answers.</p>
      </header>
      <main>
        <div className="toolbar">
          <p className="summary" aria-live="polite">
            {pending ? "Checking services…" : `${okCount} of ${SERVICES.length} services answering`}
          </p>
          <button type="button" onClick={refresh} disabled={pending}>
            Check again
          </button>
        </div>
        <section className="grid" aria-label="Service status">
          {SERVICES.map((s) => (
            <ServiceCard key={s.name} service={s} result={results[s.name]} />
          ))}
        </section>
      </main>
    </div>
  );
}
