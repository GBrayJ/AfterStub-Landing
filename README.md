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

## Listmonk Welcome-Email Sidecar (`welcome-bot`)

A lightweight Node 22 sidecar (`welcome-bot/`) polls Listmonk every 5 minutes and sends the transactional welcome template to new subscribers on `Pre Launch Signup List`:

```sh
docker pull ghcr.io/gbrayj/afterstub-welcome-bot:latest
docker run -d --restart unless-stopped \
  --name afterstub-welcome-bot \
  -e LISTMONK_URL=https://mail.afterstub.com \
  -e LISTMONK_API_USER=welcomeBot \
  -e LISTMONK_API_TOKEN=<your-api-token> \
  -e LISTMONK_LIST_ID=3 \
  -e LISTMONK_TEMPLATE_ID=6 \
  -e LISTMONK_UNSUB_CAMPAIGN_UUID=cf64e70a-8b0e-4175-8097-9c03741d5d8b \
  ghcr.io/gbrayj/afterstub-welcome-bot:latest
```

## Docker Compose (Landing + Welcome Bot)

```sh
cp .env.example .env
# Add your LISTMONK_API_TOKEN to .env
docker compose up -d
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
