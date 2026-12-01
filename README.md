# Afterstub Landing Page

Standalone landing page for **Afterstub**, built into a single multi-stage Docker image (`node:22-alpine` build stage + `nginx:1.27-alpine` production stage) serving on `0.0.0.0:8080` with locally bundled fonts and zero runtime dependencies on external APIs, databases, or CDNs.

## Build and Run

```css
docker build -t afterstub-landing .
docker run --rm -p 8080:8080 afterstub-landing
```

Then open [http://localhost:8080](http://localhost:8080).

## Hosted Container (GitHub Container Registry)

Multi-arch images (`linux/amd64` and `linux/arm64`) are built automatically on every push to `main` via `.github/workflows/publish-ghcr.yml`:

```sh
docker pull ghcr.io/gbrayj/afterstub-landing:latest
docker run --rm -p 8080:8080 ghcr.io/gbrayj/afterstub-landing:latest
```

## Routes

| Route | Behavior |
| --- | --- |
| `/` | Main Afterstub landing page |
| `/download` | Serves the landing page with the Coming to iPhone / Android status badges in view |
| `/e/<event-id>` | Serves a generic invitation fallback while keeping the original path and query parameters (`ref`, `inv`, etc.) intact in the browser |
| `/healthz` | Returns `200 ok` for container and load-balancer health checks |
| `/.well-known/` | Reserved for future Apple (`apple-app-site-association`) and Android (`assetlinks.json`) files (currently returns `404`) |

## Local Development

```sh
npm install
npm run dev
```
