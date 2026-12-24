-- Run once on the Hostinger MySQL database (u714744085_thoughtfulpm) before deploying the
-- enquiry changes. Adds the notification tracking used by src/lib/enquiry-alerts.ts.
-- Existing enquiries are marked as sent so they don't appear as unsent.
ALTER TABLE enquiries
  ADD COLUMN notify_status ENUM('pending', 'sent', 'failed') NOT NULL DEFAULT 'pending',
  ADD COLUMN notify_attempts INT NOT NULL DEFAULT 0,
  ADD COLUMN notify_error VARCHAR(255) NULL,
  ADD COLUMN notified_at DATETIME NULL;

UPDATE enquiries SET notify_status = 'sent' WHERE notify_status = 'pending';
