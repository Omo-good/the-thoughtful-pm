CREATE TABLE IF NOT EXISTS projects (
  slug VARCHAR(191) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  tagline TEXT,
  category VARCHAR(255),
  platform VARCHAR(255),
  role VARCHAR(255),
  status VARCHAR(64),
  featured TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  cover_url TEXT,
  cover_alt TEXT,
  hero_url TEXT,
  hero_alt TEXT,
  role_image_url TEXT,
  problem MEDIUMTEXT,
  users_json JSON,
  my_role MEDIUMTEXT,
  decisions_json JSON,
  screens_json JSON,
  challenges MEDIUMTEXT,
  outcome MEDIUMTEXT,
  seo_description TEXT,
  published TINYINT(1) NOT NULL DEFAULT 0,
  highlights_json JSON,
  status_note TEXT,
  screenshots_json JSON,
  product_url TEXT,
  store_url TEXT,
  updated_at DATETIME NULL
);

CREATE TABLE IF NOT EXISTS services (
  slug VARCHAR(191) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  short_name VARCHAR(255),
  target_customer TEXT,
  problem TEXT,
  deliverables_json JSON,
  price_ngn VARCHAR(64),
  price_usd VARCHAR(64),
  price_unit VARCHAR(64),
  duration VARCHAR(128),
  cta_label VARCHAR(128),
  enquiry_value VARCHAR(255),
  note TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  visible TINYINT(1) NOT NULL DEFAULT 1,
  updated_at DATETIME NULL
);

CREATE TABLE IF NOT EXISTS site_settings (
  id INT PRIMARY KEY,
  display_name VARCHAR(255),
  brand_name VARCHAR(255),
  email VARCHAR(255),
  linkedin VARCHAR(255),
  notification_email VARCHAR(255),
  open_to_projects TINYINT(1) NOT NULL DEFAULT 1,
  show_insights TINYINT(1) NOT NULL DEFAULT 1,
  show_prices TINYINT(1) NOT NULL DEFAULT 0,
  default_description TEXT,
  portrait_url TEXT,
  portrait_alt TEXT,
  home_portrait_url TEXT,
  home_portrait_alt TEXT,
  about_second_url TEXT,
  about_second_alt TEXT,
  updated_at DATETIME NULL
);

CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS uploads (
  id VARCHAR(64) PRIMARY KEY,
  mime VARCHAR(64) NOT NULL,
  data MEDIUMBLOB NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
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
