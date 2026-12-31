# Bistar Water — Security Implementation Report

## Implemented Controls
1. **Persistent Brute-Force Protection (`src/lib/security.ts`)**
   - `checkLoginRateLimit`, `recordFailedLogin`, `clearLoginAttempts` backed by `data/rate-limit.json`.
   - Enforces a maximum of **5 failed attempts per 15 minutes** per IP.
2. **File Upload Validation (`src/lib/security.ts`)**
   - `validateUploadedFile` checks file size, MIME type allowlist (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`), and **magic bytes**, rejecting SVG, HTML, and executables.
3. **CSRF / Origin Validation (`src/lib/security.ts`)**
   - `verifySameOrigin(req)` validates `Origin` against `Host` and `ALLOWED_ORIGINS`.
4. **Production Security Headers (`next.config.ts`)**
   - Added `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and `Permissions-Policy`.
5. **Security Event Logging (`src/lib/security.ts`)**
   - `logSecurityEvent` logs structured security events without passwords, tokens, or PII.
