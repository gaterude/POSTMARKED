# POSTMARKED API

Backend foundation for POSTMARKED: accounts, private postcard delivery links, drafts, sent-postcard history, email verification and a saved mailbox.

## Requirements

- Node.js 20.19+ (the project was prepared for modern Node releases)
- Docker Desktop, or a PostgreSQL 15+ database
- npm

## 1. Install

Open PowerShell in the project root, then:

```powershell
cd .\server
npm install
Copy-Item .env.example .env
```

Edit `server/.env`. Generate a session secret locally (do not share it):

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64'))"
```

Paste the generated value into `SESSION_SECRET`.

## 2. Start PostgreSQL

From the `server` directory:

```powershell
docker compose up -d
```

The supplied local database listens on port 5433. The default `DATABASE_URL` in `.env.example` matches this Docker configuration. Change the local password in both `docker-compose.yml` and `DATABASE_URL` before using this outside a private development machine.

If you already have PostgreSQL, create a database and update `DATABASE_URL` instead.

## 3. Create the database tables

```powershell
npm run db:generate
npm run db:migrate
```

The checked-in initial migration creates the application tables. The session library creates its own `user_sessions` table on first run.

## 4. Run the API

```powershell
npm run dev
```

Health check: `http://localhost:4000/api/health`

Run the included validation/unit tests:

```powershell
npm test
```

## Email in local development

Without `RESEND_API_KEY` and `EMAIL_FROM`, email delivery is preview-only: verification and postcard links are printed in the server terminal. This lets the backend be tested without sending real email.

For actual delivery, create your own Resend account, verify a sender/domain there, and set `RESEND_API_KEY` and `EMAIL_FROM` in `server/.env`. Never paste API keys into chat or commit them.

## API overview

All JSON requests use `Content-Type: application/json`. Authenticated browser requests must send cookies (`credentials: "include"`).

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Create account and issue verification email |
| POST | `/api/auth/login` | Start a server-side session |
| POST | `/api/auth/logout` | End session |
| GET | `/api/auth/me` | Current signed-in user |
| POST | `/api/auth/verify-email` | Verify email using token from URL fragment |
| POST | `/api/postcards` | Create draft |
| PATCH | `/api/postcards/:id` | Edit own draft |
| DELETE | `/api/postcards/:id` | Delete own draft |
| POST | `/api/postcards/:id/send` | Send own draft |
| GET | `/api/postcards/sent` | List own sent postcards and drafts |
| POST | `/api/deliveries/open` | Open a delivery link without signing in |
| POST | `/api/mailbox/save` | Save a received postcard to verified account |
| GET | `/api/mailbox` | List saved postcards |
| POST | `/api/postcards/:id/revoke` | Revoke a sent postcard's delivery link |

### Frontend delivery-link handling

The emailed link uses a URL fragment, e.g. `/receive#token=...`. The browser does not send URL fragments to the server or include them in the Referer header. The future React receive page should read the fragment, immediately remove it from the visible address bar with `history.replaceState`, and POST the token in the JSON body to `/api/deliveries/open`. Do not put the token in analytics, logs, query strings or browser storage.

For authenticated calls from the React app, use:

```js
fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
  credentials: "include"
});
```

The backend's CORS origin is controlled by `CLIENT_ORIGIN`.

## Security decisions in this foundation

- Passwords are hashed with bcrypt (12 rounds); plaintext passwords are never stored.
- Sessions are server-side in PostgreSQL; cookie is HttpOnly, SameSite=Lax, and Secure in production.
- Login regenerates the session ID to reduce session-fixation risk.
- CORS is restricted to one configured frontend origin; browser state-changing requests with an Origin header are checked.
- Helmet sets common security headers; JSON body size is limited.
- Auth and delivery endpoints are rate-limited.
- Zod validates request bodies; errors do not return stack traces or database details.
- Delivery and verification tokens are cryptographically random; only SHA-256 token hashes are stored.
- Postcard draft edits/deletes, sending and revocation are scoped to the authenticated sender.
- Recipient mailbox saves require a verified account email matching the postcard recipient address.
- Delivery links expire and can be revoked by the sender.

## Important scope notes

This is a backend foundation, not a claim of production certification or a complete security audit. Before public launch, add automated integration tests against a disposable test database, email resend/recovery flows, account deletion/data export, monitoring, backup/restore procedures, abuse reporting, and a documented privacy policy. Configure HTTPS and production secrets at the hosting provider. Do not deploy with the sample database password or development settings.

The frontend currently remains in the project root. This backend package intentionally does not overwrite the root `package.json`, `.gitignore`, README, or frontend source files.
