-- ==============================================================================
-- INTERIOR AUTOMATE — PHASE 2 DATABASE MIGRATION
-- Adds password reset ledger and email verification / reset requirement flags.
-- Safe to run multiple times (idempotent, preserves all existing user data).
-- ==============================================================================

SET NAMES utf8mb4;

-- 1. PASSWORD RESETS TABLE (Cryptographic Single-Use Tokens)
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

-- 2. PROCEDURE TO SAFELY ADD NEW COLUMNS IDEMPOTENTLY
DROP PROCEDURE IF EXISTS IA_AddColumnIfNotExists;
DELIMITER //
CREATE PROCEDURE IA_AddColumnIfNotExists(
    IN tblName VARCHAR(64),
    IN colName VARCHAR(64),
    IN colDef TEXT
)
BEGIN
    IF NOT EXISTS (
        SELECT * FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = tblName
          AND COLUMN_NAME = colName
    ) THEN
        SET @sql = CONCAT('ALTER TABLE `', tblName, '` ADD COLUMN `', colName, '` ', colDef);
        PREPARE stmt FROM @sql;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END IF;
END //
DELIMITER ;

-- 3. Add email verification and reset requirement columns to users table
CALL IA_AddColumnIfNotExists('users', 'email_verified', 'TINYINT(1) NOT NULL DEFAULT 0 AFTER `status`');
CALL IA_AddColumnIfNotExists('users', 'email_verify_token_hash', 'VARCHAR(191) DEFAULT NULL AFTER `email_verified`');
CALL IA_AddColumnIfNotExists('users', 'requires_reset', 'TINYINT(1) NOT NULL DEFAULT 0 AFTER `email_verify_token_hash`');

-- Clean up helper procedure
DROP PROCEDURE IF EXISTS IA_AddColumnIfNotExists;

-- 4. Mark existing active users as verified
UPDATE `users` SET `email_verified` = 1 WHERE `status` = 'Active' AND `email_verified` = 0;
