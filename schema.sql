-- ==============================================================================
-- INTERIOR AUTOMATE — PRODUCTION MYSQL DATABASE SCHEMA
-- Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- Developed by FeSan InfoTech | Operated by Saniya Impex Solutions
-- ==============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. USERS TABLE (Studios, Designers & Admins)
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `name` VARCHAR(150) NOT NULL DEFAULT '',
  `password_hash` VARCHAR(255) NOT NULL DEFAULT '',
  `role` VARCHAR(50) NOT NULL DEFAULT 'designer',
  `plan` VARCHAR(100) NOT NULL DEFAULT 'Free Trial (1 Quote Included)',
  `amount` INT UNSIGNED NOT NULL DEFAULT 0,
  `payment_id` VARCHAR(191) DEFAULT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'Active',
  `email_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `email_verify_token_hash` VARCHAR(191) DEFAULT NULL,
  `requires_reset` TINYINT(1) NOT NULL DEFAULT 0,
  `is_trial` TINYINT(1) NOT NULL DEFAULT 1,
  `trial_expired` TINYINT(1) NOT NULL DEFAULT 0,
  `trial_quote_limit` INT NOT NULL DEFAULT 1,
  `quotes_created` INT UNSIGNED NOT NULL DEFAULT 0,
  `purchases_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `purchase_history` LONGTEXT DEFAULT NULL,
  `studio` VARCHAR(191) NOT NULL DEFAULT '',
  `tagline` VARCHAR(255) DEFAULT '',
  `phone` VARCHAR(50) DEFAULT '',
  `address` TEXT DEFAULT NULL,
  `city` VARCHAR(100) DEFAULT '',
  `gst` VARCHAR(50) DEFAULT '',
  `currency` VARCHAR(10) NOT NULL DEFAULT '₹',
  `logo` LONGTEXT DEFAULT NULL,
  `signature` LONGTEXT DEFAULT NULL,
  `join_date` DATE DEFAULT NULL,
  `expiry_date` DATE DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`),
  INDEX `idx_users_status` (`status`),
  INDEX `idx_users_role` (`role`),
  INDEX `idx_users_plan` (`plan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. STUDIO DATASTORES TABLE (Quotations, Leads, Catalog & BHK Templates)
CREATE TABLE IF NOT EXISTS `studio_datastores` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_email` VARCHAR(191) NOT NULL UNIQUE,
  `datastore_json` LONGTEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_datastore_email` (`user_email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. ORDERS TABLE (Razorpay In-App Orders)
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` VARCHAR(191) NOT NULL UNIQUE,
  `user_email` VARCHAR(191) NOT NULL,
  `plan_key` VARCHAR(50) NOT NULL,
  `plan_title` VARCHAR(150) NOT NULL,
  `amount_inr` INT UNSIGNED NOT NULL,
  `amount_paise` BIGINT UNSIGNED NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'created',
  `payment_id` VARCHAR(191) DEFAULT NULL,
  `notes_json` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `paid_at` DATETIME DEFAULT NULL,
  INDEX `idx_orders_order_id` (`order_id`),
  INDEX `idx_orders_user_email` (`user_email`),
  INDEX `idx_orders_status` (`status`),
  INDEX `idx_orders_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. PAYMENTS TABLE (Processed Payments & Cryptographic Anti-Replay Ledger)
CREATE TABLE IF NOT EXISTS `payments` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `payment_id` VARCHAR(191) NOT NULL UNIQUE,
  `order_id` VARCHAR(191) NOT NULL,
  `user_email` VARCHAR(191) NOT NULL,
  `plan` VARCHAR(150) NOT NULL,
  `amount` INT UNSIGNED NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'Success',
  `signature` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_payments_payment_id` (`payment_id`),
  INDEX `idx_payments_order_id` (`order_id`),
  INDEX `idx_payments_user_email` (`user_email`),
  INDEX `idx_payments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. RATE LIMITS TABLE (Persistent Distributed Rate Limiting)
CREATE TABLE IF NOT EXISTS `rate_limits` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `rate_key` VARCHAR(191) NOT NULL UNIQUE,
  `attempts` INT UNSIGNED NOT NULL DEFAULT 1,
  `window_start` BIGINT UNSIGNED NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_rate_key` (`rate_key`),
  INDEX `idx_rate_window` (`window_start`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. CONTACT INQUIRIES TABLE (Lead Inquiries from Landing Page)
CREATE TABLE IF NOT EXISTS `contact_inquiries` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(50) DEFAULT '',
  `city` VARCHAR(100) DEFAULT '',
  `message` TEXT NOT NULL,
  `ip_address` VARCHAR(50) DEFAULT '',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_inquiries_email` (`email`),
  INDEX `idx_inquiries_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. FEEDBACK & SUGGESTIONS TABLE (Suggestions, Feature Requests, Bug Reports & Complaints)
CREATE TABLE IF NOT EXISTS `feedback` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(50) DEFAULT '',
  `type` VARCHAR(50) NOT NULL DEFAULT 'Suggestion',
  `message` TEXT NOT NULL,
  `ip_address` VARCHAR(50) DEFAULT '',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_feedback_email` (`email`),
  INDEX `idx_feedback_type` (`type`),
  INDEX `idx_feedback_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. PASSWORD RESETS TABLE (Cryptographic Single-Use Tokens)
CREATE TABLE IF NOT EXISTS `password_resets` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(191) NOT NULL,
  `token_hash` VARCHAR(191) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_pw_email` (`email`),
  INDEX `idx_pw_token` (`token_hash`),
  INDEX `idx_pw_expires` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

