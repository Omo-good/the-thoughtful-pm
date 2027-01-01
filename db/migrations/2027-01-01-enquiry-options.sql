-- Run once on the Hostinger MySQL database (u714744085_thoughtfulpm).
-- Enquiry options are the non-service choices in the contact form's dropdown,
-- such as partnership or speaking enquiries. Services stay in the services table.

CREATE TABLE IF NOT EXISTS enquiry_options (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  visible TINYINT(1) NOT NULL DEFAULT 1,
  UNIQUE KEY uniq_enquiry_options_name (name)
) DEFAULT CHARSET = utf8mb4;

INSERT IGNORE INTO enquiry_options (name, sort_order, visible) VALUES
  ('Partnership / Collaboration', 1, 1),
  ('Speaking / Other', 2, 1);
