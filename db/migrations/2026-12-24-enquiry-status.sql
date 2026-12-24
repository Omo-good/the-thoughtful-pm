-- Run once on the Hostinger MySQL database (u714744085_thoughtfulpm) after the
-- 2026-12-23 notification migration. Adds the enquiry status model, private notes
-- and the status history used by the Enquiries admin page.
-- Existing enquiries marked as handled become "Contacted"; the rest stay "New".

ALTER TABLE enquiries
  ADD COLUMN status VARCHAR(40) NOT NULL DEFAULT 'New';

UPDATE enquiries SET status = 'Contacted' WHERE handled = 1;

CREATE TABLE IF NOT EXISTS enquiry_notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  enquiry_id INT NOT NULL,
  body TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_enquiry_notes_enquiry (enquiry_id),
  CONSTRAINT fk_enquiry_notes_enquiry FOREIGN KEY (enquiry_id) REFERENCES enquiries (id) ON DELETE CASCADE
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS enquiry_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  enquiry_id INT NOT NULL,
  from_status VARCHAR(40) NULL,
  to_status VARCHAR(40) NOT NULL,
  reason VARCHAR(500) NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_enquiry_history_enquiry (enquiry_id),
  CONSTRAINT fk_enquiry_history_enquiry FOREIGN KEY (enquiry_id) REFERENCES enquiries (id) ON DELETE CASCADE
) DEFAULT CHARSET = utf8mb4;
