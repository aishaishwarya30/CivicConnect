-- =============================================================================
-- CivicConnect — MySQL schema: users, admins, complaints
-- Aligns with backend Flyway (V1–V3) and Spring Data JPA entities.
-- InnoDB + utf8mb4 recommended.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS civicconnect
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE civicconnect;

-- -----------------------------------------------------------------------------
-- USERS: registration/login; role USER or ADMIN (same table)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id BIGINT NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'USER',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email),
  KEY idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- ADMINS: extension profile for operator accounts (optional; keys off users.id)
-- Only create rows where users.role = 'ADMIN' (enforce in application).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
  user_id BIGINT NOT NULL,
  department VARCHAR(150) NULL COMMENT 'e.g. Municipal ops, Ward office',
  job_title VARCHAR(150) NULL,
  phone VARCHAR(40) NULL,
  notes VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_admins_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- COMPLAINTS: raised by users; user_id FK (nullable only for legacy/unmigrated rows)
-- Valid status values used by API: OPEN, IN_PROGRESS, RESOLVED, CLOSED
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS complaints (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id BIGINT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100) NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'OPEN',
  priority VARCHAR(50) NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_complaints_user_id (user_id),
  KEY idx_complaints_status (status),
  KEY idx_complaints_created_at (created_at),
  CONSTRAINT fk_complaints_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- Example SQL queries
-- =============================================================================

-- --- Register user (hash passwords in the application, e.g. BCrypt)
-- INSERT INTO users (email, password_hash, first_name, last_name, role)
-- VALUES ('citizen@example.com', '$2a$10$REPLACE_WITH_BCRYPT_HASH', 'Ada', 'Lovelace', 'USER');

-- --- Grant admin role + admin profile
-- UPDATE users SET role = 'ADMIN' WHERE id = 1;
-- INSERT INTO admins (user_id, department, job_title) VALUES (1, 'Public Works', 'Coordinator')
-- ON DUPLICATE KEY UPDATE department = VALUES(department), job_title = VALUES(job_title);

-- --- List administrators with optional profile fields
-- SELECT u.id, u.email, u.first_name, u.last_name,
--        a.department, a.job_title, a.phone
-- FROM users u
-- LEFT JOIN admins a ON a.user_id = u.id
-- WHERE u.role = 'ADMIN'
-- ORDER BY u.email;

-- --- Insert complaint
-- INSERT INTO complaints (user_id, title, description, category, status, priority, latitude, longitude)
-- VALUES (
--   1,
--   'Broken streetlight',
--   'Light out for several nights on 2nd Cross.',
--   'Lighting',
--   'OPEN',
--   'medium',
--   12.9715987,
--   77.5945627
-- );

-- --- View complaints for logged-in user (dashboard)
-- SELECT id, title, category, status, priority, created_at, updated_at
-- FROM complaints
-- WHERE user_id = ?
-- ORDER BY created_at DESC;

-- --- View all complaints (admin); join reporter
-- SELECT c.id, c.title, c.status, c.priority, c.created_at,
--        u.email AS reporter_email
-- FROM complaints c
-- LEFT JOIN users u ON u.id = c.user_id
-- ORDER BY c.created_at DESC;

-- --- Open / active queue
-- SELECT c.id, c.title, c.status, c.created_at
-- FROM complaints c
-- WHERE c.status IN ('OPEN', 'IN_PROGRESS')
-- ORDER BY c.created_at ASC;

-- --- Update complaint status (admin / workflow)
-- UPDATE complaints SET status = 'IN_PROGRESS' WHERE id = ?;

-- --- Delete complaint
-- DELETE FROM complaints WHERE id = ?;

-- --- Aggregates
-- SELECT status, COUNT(*) AS total FROM complaints GROUP BY status;
-- SELECT COUNT(*) FROM users WHERE role = 'USER';
-- SELECT COUNT(*) FROM users WHERE role = 'ADMIN';
