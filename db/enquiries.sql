-- Run once in phpMyAdmin for database u714744085_thoughtfulpm.
CREATE TABLE IF NOT EXISTS enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  company VARCHAR(160),
  building VARCHAR(300),
  website VARCHAR(300),
  location VARCHAR(120),
  service_required VARCHAR(120) NOT NULL,
  project_stage VARCHAR(120),
  budget_range VARCHAR(120),
  project_description TEXT,
  preferred_currency VARCHAR(8),
  handled TINYINT(1) NOT NULL DEFAULT 0
);
