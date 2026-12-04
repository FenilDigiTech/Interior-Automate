INTERIOR AUTOMATE
=================
Architectural CRM & Quotation SaaS for interior design studios.
Create quotes, manage clients and projects, accept payments (Razorpay),
and export PDFs.


FEATURES
--------
- Studio workspace (app.html) for quotations, clients and projects
- Marketing site: home, features, pricing, BHK guide, FAQ, testimonials, contact
- Policy pages: privacy, terms, refund, payment, shipping
- PHP backend (api.php) with JWT auth, admin panel, trial and paid plans
- Razorpay payments with webhook verification
- PDF quotation engine (pdf_engine.php, html2pdf)


TECH STACK
----------
Frontend : HTML, CSS, vanilla JavaScript
Backend  : PHP 7.4 - 8.5 (pdo_mysql, mbstring, gd, curl, json, openssl)
Database : MySQL 5.7+/8.0+ or MariaDB 10.3+
Server   : Apache 2.4+ (mod_rewrite, mod_headers, mod_setenvif)
           or Nginx + PHP-FPM


PROJECT STRUCTURE
-----------------
index.html, features.html, pricing.html, ...  Public website
app.html, app.js, app.min.js                  Studio workspace
api.php, config.php, pdf_engine.php           Backend
schema.sql, migrate.sql, migrate_phase2.sql   Database
assets/                                       Images
data/                                         Private storage (blocked from web)
.env.example                                  Environment template
DEPLOY.md                                     Deployment guide
SECURITY_CHANGES.md                           Security notes and env reference


QUICK START
-----------
1. Copy the files to your webroot (public_html or /var/www/html).
2. Create your environment file:
       cp .env.example .env
   Then fill in your values (DB, JWT secret, admin email/hash, Razorpay keys).
3. Import the database:
       mysql -u <user> -p <db> < schema.sql
   (Upgrading from an older version? Run migrate.sql, then migrate_phase2.sql)
4. Generate secrets:
       php -r "echo bin2hex(random_bytes(32)) . PHP_EOL;"
           -> use for APP_JWT_SECRET
       php -r "echo password_hash('YourPassword', PASSWORD_BCRYPT, ['cost'=>12]);"
           -> use for ADMIN_PASSWORD_HASH
5. Set permissions:
       find . -type d -exec chmod 755 {} \;
       find . -type f -exec chmod 644 {} \;
       chmod 750 data/
       chmod 600 .env
6. Add the Razorpay webhook:
       https://yourdomain.com/api.php?action=razorpay-webhook
   Events: payment.captured, order.paid

Full steps and the verification checklist are in DEPLOY.md.


SECURITY
--------
- Never commit .env to version control.
- /data/ and /.env must return HTTP 403 when opened in a browser.
- See SECURITY_CHANGES.md for details.


CREDITS
-------
Developed by FeSan InfoTech
Operated by Saniya Impex Solutions
