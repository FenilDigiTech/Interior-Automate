# Interior Automate — Security & Architecture Changes (Phases 1 & 2)

This document outlines the security enhancements, architectural changes, database migrations, and new environment configurations across Phases 1 and 2.

---

## 1. Environment Variables Reference

| Variable | Required | Description | Default |
| :--- | :--- | :--- | :--- |
| `DB_HOST` | **Required** | MySQL database hostname or IP address. | `127.0.0.1` |
| `DB_NAME` | **Required** | MySQL database name. | `interior_automate` |
| `DB_USER` | **Required** | MySQL database username. | `root` |
| `DB_PASS` | **Required** | MySQL database password. | `""` |
| `DB_PORT` | Optional | MySQL port. | `3306` |
| `APP_JWT_SECRET` | **Required** | Cryptographic secret for signing auth JWTs. **Must be >= 32 characters**. Server rejects tokens with HTTP 500 if unset or shorter. | `""` |
| `ADMIN_EMAIL` | **Required** | Master administrative email address. Cannot be signed up via public registration. | `adminfenilpatel@gmail.com` |
| `ADMIN_PASSWORD_HASH`| **Required** | BCrypt hash (`$2y$12$...`) of the Super Admin master password. | `""` |
| `RAZORPAY_KEY_ID` | Optional / Live | Razorpay Key ID for payments checkout. | `""` |
| `RAZORPAY_KEY_SECRET` | Optional / Live | Razorpay Key Secret for HMAC verification. | `""` |
| `RAZORPAY_WEBHOOK_SECRET` | Optional / Recommended | Webhook secret for validating `X-Razorpay-Signature`. | `""` |
| `APP_TIMEZONE` | Optional | PHP runtime timezone. | `Asia/Kolkata` |
| `TRUSTED_PROXY` | Optional | Set to `cloudflare` when running behind Cloudflare CDN, or `none` for direct VPS. | `none` |
| `MAIL_FROM` | Optional | Email address used in `From:` header for password reset and verification emails. | `noreply@interiorautomate.com` |
| `TURNSTILE_SITE_KEY` | Optional | Cloudflare Turnstile public site key for form spam protection. | `""` |
| `TURNSTILE_SECRET_KEY` | Optional | Cloudflare Turnstile secret key for server-side verification. | `""` |
| `DATA_DIR` | Optional | Absolute filesystem path for private data storage (recommended outside webroot). | `data` |

---

## 2. Key Architecture & Behavior Changes

### Phase 2 Fixes (High, Medium, Low)

#### H1. Super Admin Takeover Elimination (`api.php`)
* Public signup (`action=signup` and `action=trial_signup`) rejects any registration where the email matches `ADMIN_EMAIL` (case-insensitive) with HTTP 403 Forbidden.
* Master Admin status is determined **exclusively** from a cryptographically verified JWT with claims `role === 'admin'` and `sub === ADMIN_EMAIL`.
* Normal login never produces an admin token, even if the email matches `ADMIN_EMAIL`. If password verification fails for the admin email, it immediately returns HTTP 401 without falling back to regular user records.

#### H2. Synthetic Admin User Array (`api.php`)
* When an admin token is presented, `requireActiveUser` returns a synthetic admin user array without hitting the `users` table. This prevents 403 "Deactivated" logout loops.
* `action=create-order` rejects admin users with a clear HTTP 403. `action=load` and `action=sync` handle synthetic admin users without SQL errors.

#### H3. Comprehensive Stored XSS Sanitization (`app.js`, `landing.js`)
* Every dynamic database and user property rendered via innerHTML/template strings is escaped with `escapeHtml()`.
* Inline event handlers with interpolated values (e.g., `onclick="fn('${val}')"`) were replaced with safe `data-*` attributes and `addEventListener` delegation.
* Covered modules: Contact inquiries table, feedback suggestions table, studios directory, CRM leads kanban cards, quotations list, quotation builder sections/items, coupon selectors, milestone tracker, decor catalog, and materials matrix.

#### H4. Dedicated Admin Management Endpoints (`api.php`, `app.js`)
* Removed `approvedUsers` from client-side `pushCloudSync` payload to prevent stale clients from overwriting server-managed subscriptions.
* Added dedicated admin-only endpoints:
  * `POST api.php?action=admin-update-user`: Safely updates plan, status (`Active|Expired|Deactivated`), expiry date, role, and trial flags.
  * `POST api.php?action=admin-delete-user`: Permanently deletes user and associated datastore. Protects master admin from deletion.
  * `POST api.php?action=admin-create-user`: Provisions designer accounts with BCrypt-hashed passwords (`cost = 12`).

#### H5. Cryptographic JWT Hardening (`api.php`, `config.php`)
* Enforces minimum 32-character requirement for `APP_JWT_SECRET`. Stripped hardcoded secret fallbacks and Razorpay secret fallback.
* Strict base64url decoding with payload validation and algorithm pinning (`alg === 'HS256'`).

#### H6. Webhook Reliability & Error Mapping (`api.php`)
* `razorpay-webhook` returns HTTP 500 on database exceptions or lock timeouts so Razorpay retries delivery.
* Permanent errors (bad signature, unknown order) return HTTP 200 or 400.
* Captured amount is strictly verified in paise against the stored order amount.

#### H7. Real IP & Atomic Rate Limiting (`api.php`, `config.php`)
* Proxy headers (`CF-Connecting-IP`, `X-Forwarded-For`) are trusted only when `TRUSTED_PROXY=cloudflare` and the remote socket IP is within official Cloudflare CIDR ranges.
* Replaced file-based rate limiting with atomic MySQL transactions using `INSERT ... ON DUPLICATE KEY UPDATE` with rolling 15-minute windows.

#### M1. Authenticated Inquiries & Feedback (`api.php`, `app.js`, `app.html`)
* `delete-inquiry` and `delete-feedback` require valid Super Admin JWT.
* Added live Feedback & Suggestions table in admin panel with server-synced deletion.

#### M2. Multi-Tenant PDF Download Isolation (`api.php`)
* In `action=download_pdf`, non-admin users strictly load quotes, profile, and offers from their own MySQL datastore. Quotes not belonging to the authenticated tenant are rejected.

#### M3. Anti-Spam Time Window & Turnstile (`api.php`)
* Contact and feedback forms validate `form_loaded_at`: submissions under 3 seconds (bots) or over 24 hours (stale) are rejected.
* Optional Cloudflare Turnstile integration verifies CAPTCHA tokens when configured.

#### M4. Sync Body Cap & Profile Partial Updates (`api.php`)
* Sync payload is capped at 5MB and quotations capped at 2,000 per studio.
* Studio profile updates safely merge and preserve existing company settings.

#### M5. FastCGI Authorization Pass-Through (`.htaccess`, `app.js`)
* Added Apache rewrite rules in `.htaccess` to preserve `Authorization` header in FastCGI/PHP-FPM.
* `safeApiRequest` automatically injects `token` in the POST JSON body as a fallback.

#### M6. Hardened PDF Image Engine (`pdf_engine.php`)
* Disallowed local filesystem path reading (`file_get_contents`). Only strict data-URIs are accepted.
* Added decoded byte limit (<= 3MB) and dimension checks (<= 4000px, area <= 12,000,000 px).
* Transparency is flattened onto a solid white background canvas before JPEG conversion.

#### M7. Secure Password Reset & Email Verification (`api.php`, `app.js`, `app.html`)
* Added `password_resets` table with SHA-256 token hashing, 1-hour expiration, and one-time use tracking.
* Added `email_verified`, `email_verify_token_hash`, and `requires_reset` columns to `users`.
* Added UI modals for Forgot Password and Set New Password, and auto-checks URL query parameters (`reset_token`, `verify_token`).

#### M8. Order Ownership Check on Verify Payment (`api.php`)
* `verify-payment` verifies that the authenticated user matches `orders.user_email` to prevent order hijacking.

#### L1–L8. Quality, Cleanup & Policies
* Status column vocabulary normalized to `VARCHAR(50)` with values `Active`, `Expired`, `Deactivated`.
* Database connections set timezone to `+05:30` (`Asia/Kolkata`).
* Removed legacy `data/cloud_db.json` and duplicate `assets/html2pdf.bundle.min.js`.
* Hardened `.htaccess` with 301 redirects, clean URLs, and tightened Content Security Policy (`form-action 'self' https://api.razorpay.com; frame-ancestors 'self'`).
* Asset versions bumped to `?v=3.2`.

---

## 3. Database Migration Summary

1. Run `migrate.sql` (Phase 1 status normalization and quota setup).
2. Run `migrate_phase2.sql` (Phase 2 password resets table and user verification columns):
```sql
-- Phase 2 migration
SOURCE migrate_phase2.sql;
```
