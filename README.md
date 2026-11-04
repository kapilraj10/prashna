# Prashna – PDF Quiz Extractor

- `client/` – React + Vite (the website)
- `server/` – Node.js + Express (the API, also serves the built website)

Requires **Node 22.12+**.

## Local development

```bash
cp server/.env.example server/.env   # add GEMINI_API_KEY
cp client/.env.example client/.env
(cd server && npm install && npm run dev)   # http://localhost:3001
(cd client && npm install && npm run dev)   # http://localhost:5173
```

## Deploy (no Docker) – one Node service

The server serves the website and the API on the same domain, so you don't need CORS settings or `VITE_API_URL`.

Works on Render, Railway, a VPS, etc. Run everything from the **repo root**:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Start command | `npm start` |
| Node version | 22 (see `.nvmrc`) |

Environment variables to set on the host:

| Name | Required | Example |
| --- | --- | --- |
| `GEMINI_API_KEY` | yes | your key |
| `GEMINI_MODEL` | no | `gemini-3.8-flash` |
| `PORT` | no (most hosts set it) | `3001` |

Do **not** set `VITE_API_URL` on the host. Leave it empty so the website calls `/api` on its own domain.

### VPS example (pm2 + nginx)

```bash
git clone <repo> prashna && cd prashna
cp server/.env.example server/.env    # add GEMINI_API_KEY
npm run build
npm i -g pm2 && pm2 start npm --name prashna -- start && pm2 save
```
Then point nginx at `http://127.0.0.1:3001` and set `client_max_body_size 30m;`.

## Deploying client and API separately

If the website and the API run on different domains (for example `prashna.example.com` and `api-prashna.example.com`):

- **API host:** set `CORS_ORIGIN=https://prashna.example.com` (no trailing slash). Without it, the browser blocks every request.
- **Client host:** set `VITE_API_URL=https://api-prashna.example.com` **before** building. Vite bakes it in at build time, so changing it later requires a rebuild.
