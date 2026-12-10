# Environment-specific settings

The image is the same in every environment (plan.md 1.10). The only thing that differs is one file, `config.json`, which the app reads when the page loads (`src/config.ts`).

| Environment | Where | File |
|---|---|---|
| `kind` | local cluster, development | [`kind.json`](kind.json) |
| `staging` | AKS | [`staging.json`](staging.json) |
| `production` | AKS | [`production.json`](production.json) |

Each file goes into a ConfigMap and is mounted over `/usr/share/nginx/html/config.json`. For kind, before the Helm chart exists:

```
kubectl create configmap frontend-config --from-file=config.json=config/kind.json
```

and in the Deployment:

```yaml
volumeMounts:
  - name: config
    mountPath: /usr/share/nginx/html/config.json
    subPath: config.json
volumes:
  - name: config
    configMap:
      name: frontend-config
```

A `subPath` mount does not pick up changes, so a changed ConfigMap needs a rollout (plan.md 1.10 asks for one anyway). nginx should serve `/config.json` with `Cache-Control: no-store`. Once the Helm chart exists, these files move into its per-environment values, so there is one copy.

## Fields

| Field | Meaning | Default |
|---|---|---|
| `environment` | Label next to the name. Empty hides it | empty |
| `apiBaseUrl` | Prefix of API calls. Empty means the same origin, i.e. the gateway | empty |
| `apiPort` | Port of the API on the page's own host, used only when `apiBaseUrl` is empty. `0` means the page's own port | `0` |
| `pingIntervalMs` | How often the services are pinged | `10000` |
| `pingTimeoutMs` | How long to wait for an answer, shorter than the interval | `5000` |

A missing file, a missing field or an invalid value means the default. Everything here is visible to every browser, so no secrets.
