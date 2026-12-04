# Interior Automate — Production Deployment Guide

Concise step-by-step instructions for deploying or updating Interior Automate on cPanel or a Linux VPS (Ubuntu/Debian/CentOS).

---

## 1. Prerequisites
- **Web Server:** Apache 2.4+ (with `mod_rewrite`, `mod_headers`, `mod_setenvif` enabled) or Nginx with FastCGI PHP pass-through.
- **PHP:** PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4 or 8.5 with extensions: `pdo_mysql`, `mbstring`, `gd`, `curl`, `json`, `openssl`.
- **Database:** MySQL 5.7+ or 8.0+, or MariaDB 10.3+.

---

## 2. Deployment Steps

### Step 1: Copy Production Files
Extract `interior-automate-production.zip` into your target webroot (e.g. `public_html` or `/var/www/html/`):
```bash
unzip -q interior-automate-production.zip -d /var/www/html/
cd /var/www/html/
```

### Step 2: Configure Environment (`.env`)
Create `.env` in the webroot (or outside webroot if `DATA_DIR` is customized):
```bash
cp .env.example .env
nano .env
```
Ensure you configure:
1. `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`.
2. `APP_JWT_SECRET`: Generate a secure random string of **at least 32 characters**:
   ```bash
   php -r "echo bin2hex(random_bytes(32)) . PHP_EOL;"
   ```
3. `ADMIN_EMAIL`: Set your administrative email (e.g., `admin@yourstudio.com`).
4. `ADMIN_PASSWORD_HASH`: Generate a bcrypt hash for the super admin password:
   ```bash
   php -r "echo password_hash('YourStrongPasswordHere', PASSWORD_BCRYPT, ['cost' => 12]) . PHP_EOL;"
   ```
5. `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (from Razorpay Dashboard).
6. `RAZORPAY_WEBHOOK_SECRET` (configured in Razorpay Webhooks tab pointing to `https://yourdomain.com/api.php?action=razorpay-webhook`).
7. `TRUSTED_PROXY`: Set to `cloudflare` if using Cloudflare proxy; otherwise `none`.

### Step 3: Run Database Migrations
Run the migrations in order:
```bash
# If fresh installation:
mysql -u your_user -p your_db < schema.sql

# If upgrading from previous version:
mysql -u your_user -p your_db < migrate.sql
mysql -u your_user -p your_db < migrate_phase2.sql
```

### Step 4: Verify or Create Admin User
The Super Admin authenticates against `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH` in `.env`.
If you also want an entry in the `users` table for record-keeping:
```bash
php -r '
require "config.php";
$pdo = getDBConnection();
$email = strtolower(trim($APP_CONFIG["ADMIN_EMAIL"]));
$hash = $APP_CONFIG["ADMIN_PASSWORD_HASH"];
$stmt = $pdo->prepare("INSERT INTO `users` (`name`, `email`, `password_hash`, `studio`, `role`, `plan`, `status`, `created_at`) VALUES (?, ?, ?, ?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE `password_hash` = VALUES(`password_hash`), `role` = \"admin\", `status` = \"Active\"");
$stmt->execute(["Super Admin", $email, $hash, "Admin HQ", "admin", "Diamond", "Active"]);
echo "Admin account synchronized.\n";
'
```

### Step 5: Set Correct Permissions
```bash
# Directories: 0755
find . -type d -exec chmod 755 {} \;

# Files: 0644
find . -type f -exec chmod 644 {} \;

# Private data directory: 0750
chmod 750 data/

# .env file: 0600 (restricted access)
chmod 600 .env
```

---

## 3. Webhook Configuration (Razorpay)
1. Go to **Razorpay Dashboard -> Settings -> Webhooks**.
2. Click **Add New Webhook**:
   - **URL:** `https://yourdomain.com/api.php?action=razorpay-webhook`
   - **Secret:** Enter the same string set in `RAZORPAY_WEBHOOK_SECRET`.
   - **Active Events:**
     - `payment.captured`
     - `order.paid`
3. Save the webhook.

---

## 4. Verification Checklist
- [ ] Visit `https://yourdomain.com/` - homepage loads with 0 console errors.
- [ ] Visit `https://yourdomain.com/app.html` - workspace interface loads with `app.min.js?v=3.2`.
- [ ] Open login modal and test Super Admin authentication (`#admin`).
- [ ] Test public signup (`action=signup`) - verifies non-trial creates trial user and rejects admin email.
- [ ] Test password reset request and email verification.
- [ ] Verify that direct access to `https://yourdomain.com/data/` returns HTTP 403 Forbidden.
- [ ] Verify that direct access to `https://yourdomain.com/.env` returns HTTP 403 Forbidden.
