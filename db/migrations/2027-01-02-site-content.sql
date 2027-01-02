-- Editable site text: About page copy, footer tagline and copyright, privacy "last updated",
-- and the Instagram link. Values not yet saved fall back to the defaults in src/lib/site-content.ts.
CREATE TABLE IF NOT EXISTS site_content (
  k VARCHAR(120) NOT NULL PRIMARY KEY,
  v MEDIUMTEXT NULL,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) DEFAULT CHARSET = utf8mb4;
