# Environment Variable Checklist (Production)

Set these in **Hostinger hPanel → Node.js Environment Variables** (never commit to Git):

| Variable | Purpose | Notes |
|---|---|---|
| `DATABASE_URL` | MariaDB connection string | Use least-privilege DB user |
| `ADMIN_SESSION_SECRET` | HMAC-SHA256 session signing key | Generate a 64-char random hex string |
| `ADMIN_PASSWORD` / `ADMIN_PASSWORD_HASH` | Admin authentication | Use a strong, unique password |
| `ALLOWED_ORIGINS` | Trusted origins for CSRF check | e.g. `https://bistarwater.com` |
| `NODE_ENV` | Runtime mode | Must be `production` |
