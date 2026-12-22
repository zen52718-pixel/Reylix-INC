-- Run only in a NEW, DISPOSABLE MySQL test database during staging verification.
-- Do NOT apply this migration to Hostinger or production before explicit approval.
-- Intended for Hostinger MySQL / MariaDB (UTC dates managed by Node.js app).
CREATE TABLE IF NOT EXISTS website_inquiries (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(200) NOT NULL,
  phone VARCHAR(40) NULL,
  company VARCHAR(160) NULL,
  interest_type VARCHAR(24) NOT NULL,
  message TEXT NULL,
  consent_granted TINYINT(1) NOT NULL DEFAULT 0,
  consent_wording TEXT NULL,
  consent_at DATETIME(3) NULL,
  consent_ip VARCHAR(100) NULL,
  handled TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL,
  KEY idx_website_inquiries_created (created_at),
  KEY idx_website_inquiries_email (email),
  KEY idx_website_inquiries_handled (handled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
