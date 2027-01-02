-- Run once on the Hostinger MySQL database (u714744085_thoughtfulpm).
-- Icons added by upload in the New service and Edit service pages.
-- icon_key is what services.icon_key stores (c- followed by 8 hex characters); upload_url is the file in the uploads table.
-- Until this runs, uploading an icon fails; the built-in icons keep working.

CREATE TABLE IF NOT EXISTS service_icons (
  icon_key VARCHAR(20) NOT NULL PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  upload_url VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
