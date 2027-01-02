-- API error log keyed by X-Request-Guid (see docs/design/api-security-and-errors.md).

CREATE TABLE api_error_logs (
  request_guid CHAR(36) NOT NULL,
  occurred_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  method VARCHAR(16) NOT NULL,
  path VARCHAR(512) NOT NULL,
  status_code SMALLINT UNSIGNED NOT NULL,
  error_code VARCHAR(64) NOT NULL,
  message VARCHAR(1024) NOT NULL,
  stack TEXT NULL,
  ip VARCHAR(45) NULL,
  user_id BIGINT UNSIGNED NULL,
  PRIMARY KEY (request_guid),
  KEY idx_api_error_logs_occurred (occurred_at),
  KEY idx_api_error_logs_code (error_code, occurred_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
