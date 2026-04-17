# EyeGuard (Smart Eye Protection)

Single Node app: Express API plus static landing page in `public/`.

## Run locally

```bash
npm install
npm start
```

Open **http://localhost:4000** (site and API share the same origin).

- Health: http://localhost:4000/api/health  
- You can still open `public/index.html` from disk; it will call `http://localhost:4000/api` when the page is `file://`.

## Deploy (one service)

Push this folder to GitHub, then on **Render**, **Railway**, or **Fly.io**:

- **Build command:** `npm install`  
- **Start command:** `npm start`  
- Set **Root directory** to this repo root (where `package.json` lives).

The platform sets `PORT`; the server reads `process.env.PORT`.

**Note:** `emails.json` and `stats.json` are stored on the server disk. On many free hosts the filesystem is ephemeral (data can reset on redeploy). For production persistence, move storage to a database later.

## Deploy frontend and backend separately (optional)

If the static site is on Netlify/Vercel and the API elsewhere, add **before** the main script in `public/index.html`:

```html
<script>window.__EYEGUARD_API_BASE__ = 'https://your-api-host.example.com/api';</script>
```

## Environment variables

| Variable | Meaning |
|----------|---------|
| `PORT` | HTTP port (set automatically on most hosts; defaults to `4000` locally) |
