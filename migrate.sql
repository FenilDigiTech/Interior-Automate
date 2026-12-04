-- ==============================================================================
-- INTERIOR AUTOMATE — PHASE 1 DATABASE MIGRATION
-- Normalizes status vocabulary to: Active, Expired, Deactivated.
-- Safe to run multiple times (idempotent, preserves all existing data).
-- ==============================================================================

SET NAMES utf8mb4;

-- 1. Migrate existing user statuses to the unified vocabulary
UPDATE `users` SET `status` = 'Active' WHERE `status` = 'Approved';
UPDATE `users` SET `status` = 'Deactivated' WHERE `status` IN ('Suspended', 'Blocked');

-- 2. Ensure default status is 'Active'
ALTER TABLE `users` MODIFY COLUMN `status` VARCHAR(50) NOT NULL DEFAULT 'Active';

-- 3. Audit and update currently expired paid subscriptions
UPDATE `users`
SET `status` = 'Expired'
WHERE `status` = 'Active'
  AND `expiry_date` IS NOT NULL
  AND `expiry_date` < CURDATE()
  AND `is_trial` = 0
  AND `plan` NOT LIKE '%Lifetime%'
  AND `plan` NOT LIKE '%Diamond%';
