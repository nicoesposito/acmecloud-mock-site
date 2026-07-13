# AcmeCloud Mock Site

A small, believable B2B SaaS site (AcmeCloud, Amsterdam) with DevRev's PLuG
support widget embedded. Built to demo DevRev's CX agent deflecting and
triaging customer questions from a customer-facing website.

**Anonymous PLuG only** in this build. Verified-visitor identity (session
token signed server-side) is a separate build — the seams for it are already
in place (see [Identity seam](#identity-seam)).

## Stack

- Node 20+ / Express 4
- EJS templates (server-rendered HTML, no frontend build step)
- One CSS file, one JS file for the PLuG bootstrap
- Hosted on Render

## Local development

```bash
cp .env.example .env
# then edit .env and set DEVREV_PLUG_APP_ID
npm install
npm start
```

Open <http://localhost:3000>. The PLuG widget appears bottom-right if the
App ID is valid.

If you see `[PLuG] DEVREV_PLUG_APP_ID is not set` in the browser console, the
env var isn't reaching the server.

## Getting the DevRev PLuG App ID

1. Log into DevRev.
2. Click the settings icon (top-left).
3. Go to **Support → PLuG Settings**. If PLuG isn't on yet, click **Enable
   PLuG**.
4. Open the **Configuration** tab.
5. Copy the **Unique App ID**. It's a long base64-ish string wrapped in a
   `DvRvSt…xlxendsDvRv` sentinel.

Docs: <https://developer.devrev.ai/public/sdks/web/installation>

## Deploying to Render

The repo ships with `render.yaml`.

1. Push this repo to GitHub.
2. In Render, choose **New → Blueprint** and point it at the repo. Render will
   detect `render.yaml`.
3. When prompted, set the `DEVREV_PLUG_APP_ID` env var to the App ID from the
   step above. It's marked `sync: false` so Render will ask.
4. Deploy. First build runs `npm ci`; the service starts with `node server.js`.
5. Verify with `curl https://<your-render-service>.onrender.com/healthz`
   returns `ok`, then open the site in a browser and confirm the PLuG launcher
   appears.

## Project structure

```
server.js                 Express app + route handlers
data/articles.js          Help Center content (4 product areas, article stubs)
views/
  partials/head.ejs       <head> + PLuG SDK <script> tag
  partials/header.ejs     Site nav + "Log in" button (placeholder)
  partials/footer.ejs     Footer + PLuG config injection + plug.js
  pages/                  home, product, pricing, help, help-area, help-article, not-found
public/assets/
  styles.css              Single stylesheet
  plug.js                 The only place window.plugSDK is called (init seam)
```

## Identity seam

The next build (fake login → server-signed session token → identified PLuG
conversation) plugs into three places, and *only* three places. Nothing else
should need to change:

1. `server.js` — the `res.locals.plugConfig` middleware. Today it emits
   `{ appId }`. Next session it also emits `sessionToken` when a valid fake
   login cookie is present, minted by calling
   `POST https://api.devrev.ai/auth-tokens.create` with the PLuG **AAT**
   (stored server-side in `DEVREV_PLUG_AAT`, never sent to the browser).
2. `public/assets/plug.js` — `initPlug()` already reads
   `config.sessionToken` and passes it as `session_token` into
   `plugSDK.init`. No changes needed there.
3. `views/partials/header.ejs` — the `#login-btn` element. Today it fires an
   alert; next session it navigates to the fake login page.

The `/api/session` endpoint is a stub that returns `{ authenticated: false }`
so the nav can already fetch it and behave differently once real auth exists.
The `/api/plug-token` endpoint returns 501 today — that's the exact route
that will mint the session token next session.

Docs for the identity path: <https://developer.devrev.ai/public/sdks/web/user-identity>

## Notes on the DevRev docs

- The App ID is a public value. It appears in page HTML — this is by design.
  Do not paste the PLuG **AAT** or your **Personal Access Token** into the
  client or into this repo.
- The PLuG SDK URL is `https://plug-platform.devrev.ai/static/plug.js`. Init
  options I sourced from DevRev's Help Center article on PLuG widget
  customization; not all options DevRev supports are used here.
- CSP is not configured. If you enable CSP on the site, you'll need to
  allowlist the DevRev PLuG domains — check the DevRev installation doc for
  the current list before you do.
