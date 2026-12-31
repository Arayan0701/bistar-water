# Hostinger Production Security Checklist

1. **Node.js & Environment**
   - Set `NODE_ENV=production` in Hostinger Node.js App settings.
   - Configure all environment variables from `ENVIRONMENT_VARIABLE_CHECKLIST.md` in Hostinger's panel (never commit `.env` to Git).
2. **HTTPS & Domain**
   - Enable Force HTTPS / SSL certificate in Hostinger hPanel.
   - Set `ALLOWED_ORIGINS=https://bistarwater.com,https://www.bistarwater.com`.
3. **MariaDB Least-Privilege**
   - Grant the app database user only `SELECT`, `INSERT`, `UPDATE`, `DELETE` in production (use a separate migration user only during deployments).
4. **Git & Deployment**
   - Confirm `git status` shows no `.env*` files tracked before pushing to GitHub.
   - Run `npm run build` on Hostinger after pulling.
