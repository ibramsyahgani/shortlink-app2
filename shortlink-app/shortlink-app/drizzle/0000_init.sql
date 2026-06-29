-- Migration: 0000_init
-- Generated for Cloudflare D1 (SQLite)

CREATE TABLE IF NOT EXISTS `users` (
  `id`         INTEGER PRIMARY KEY AUTOINCREMENT,
  `email`      TEXT    NOT NULL UNIQUE,
  `password`   TEXT    NOT NULL,
  `name`       TEXT    NOT NULL,
  `created_at` TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS `links` (
  `id`           INTEGER PRIMARY KEY AUTOINCREMENT,
  `original_url` TEXT    NOT NULL,
  `slug`         TEXT    NOT NULL UNIQUE,
  `clicks`       INTEGER NOT NULL DEFAULT 0,
  `status`       TEXT    NOT NULL DEFAULT 'active' CHECK(`status` IN ('active','inactive')),
  `created_at`   TEXT    NOT NULL DEFAULT (datetime('now')),
  `updated_at`   TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS `links_slug_idx`   ON `links` (`slug`);
CREATE INDEX IF NOT EXISTS `links_status_idx` ON `links` (`status`);

CREATE TABLE IF NOT EXISTS `click_logs` (
  `id`         INTEGER PRIMARY KEY AUTOINCREMENT,
  `link_id`    INTEGER NOT NULL REFERENCES `links`(`id`) ON DELETE CASCADE,
  `ip_address` TEXT,
  `user_agent` TEXT,
  `country`    TEXT,
  `referer`    TEXT,
  `created_at` TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS `click_logs_link_id_idx`    ON `click_logs` (`link_id`);
CREATE INDEX IF NOT EXISTS `click_logs_created_at_idx` ON `click_logs` (`created_at`);

-- Seed admin user (password: admin123 — replace with hashed password in production)
INSERT OR IGNORE INTO `users` (`email`, `password`, `name`)
VALUES ('admin@example.com', 'admin123', 'Admin');
