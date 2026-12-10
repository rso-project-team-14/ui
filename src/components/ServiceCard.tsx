import type { ServiceInfo } from "../services";
import type { PingResult } from "../usePings";

const LABEL = { loading: "Checking…", ok: "Online", error: "Not responding" } as const;

export function ServiceCard({ service, result }: { service: ServiceInfo; result: PingResult }) {
  return (
    <article className={`card card--${result.status}`} data-testid={`card-${service.name}`}>
      <header className="card__head">
        <h2>{service.title}</h2>
        <span className={`badge badge--${result.status}`} role="status">
          <span className="dot" aria-hidden="true" />
          {LABEL[result.status]}
        </span>
      </header>
      <p className="card__desc">{service.description}</p>
      <code className="card__path">GET /api/{service.name}/v1/ping</code>
      {result.status === "ok" && (
        <dl className="card__data">
          <dt>Service</dt>
          <dd>{result.data.service}</dd>
          <dt>Version</dt>
          <dd>{result.data.version}</dd>
          <dt>Server time</dt>
          <dd>{result.data.time}</dd>
        </dl>
      )}
      {result.status === "error" && <p className="card__error">{result.message}</p>}
    </article>
  );
}
