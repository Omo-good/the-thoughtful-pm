-- Run once on the Hostinger MySQL database (u714744085_thoughtfulpm) after the
-- 2026-12-24 enquiry status migration. Adds the Phase 2 workspace tables:
-- clients, proposals (with versions and acceptance), engagements, invoices,
-- payments, receipts, the per-year numbering counters and an audit log.

CREATE TABLE IF NOT EXISTS counters (
  kind VARCHAR(10) NOT NULL,
  year INT NOT NULL,
  last_seq INT NOT NULL DEFAULT 0,
  PRIMARY KEY (kind, year)
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kind VARCHAR(20) NOT NULL DEFAULT 'Individual',
  name VARCHAR(200) NOT NULL,
  contact_name VARCHAR(200) NULL,
  email VARCHAR(200) NULL,
  phone VARCHAR(60) NULL,
  billing_details TEXT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Active',
  notes TEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_clients_email (email)
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS proposals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  enquiry_id INT NOT NULL,
  version INT NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'Draft',
  service_name VARCHAR(200) NOT NULL,
  scope TEXT NULL,
  deliverables TEXT NULL,
  timeline TEXT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'NGN',
  fee DECIMAL(14,2) NOT NULL DEFAULT 0,
  sent_at DATETIME NULL,
  link_token VARCHAR(64) NULL,
  link_expires_at DATETIME NULL,
  acceptance_method VARCHAR(20) NULL,
  acceptance_evidence VARCHAR(500) NULL,
  accepted_at DATETIME NULL,
  verified_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_proposal_version (enquiry_id, version),
  CONSTRAINT fk_proposals_enquiry FOREIGN KEY (enquiry_id) REFERENCES enquiries (id) ON DELETE CASCADE
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS engagements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  enquiry_id INT NOT NULL,
  proposal_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  fee DECIMAL(14,2) NOT NULL,
  first_payment_pct INT NOT NULL DEFAULT 60,
  status VARCHAR(40) NOT NULL DEFAULT 'Awaiting Initial Payment',
  onboarding_done TINYINT(1) NOT NULL DEFAULT 0,
  exception_reason VARCHAR(500) NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_engagements_client FOREIGN KEY (client_id) REFERENCES clients (id),
  CONSTRAINT fk_engagements_enquiry FOREIGN KEY (enquiry_id) REFERENCES enquiries (id),
  CONSTRAINT fk_engagements_proposal FOREIGN KEY (proposal_id) REFERENCES proposals (id)
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  engagement_id INT NOT NULL,
  number VARCHAR(30) NULL UNIQUE,
  milestone VARCHAR(200) NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  due_date DATE NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Draft',
  note VARCHAR(500) NULL,
  issued_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_invoices_engagement FOREIGN KEY (engagement_id) REFERENCES engagements (id) ON DELETE CASCADE
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  paid_on DATE NOT NULL,
  method VARCHAR(40) NOT NULL DEFAULT 'Bank transfer',
  reference VARCHAR(200) NULL,
  notes VARCHAR(500) NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending Verification',
  rejected_reason VARCHAR(500) NULL,
  verified_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_invoice FOREIGN KEY (invoice_id) REFERENCES invoices (id) ON DELETE CASCADE
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS receipts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  payment_id INT NOT NULL UNIQUE,
  number VARCHAR(30) NOT NULL UNIQUE,
  issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_receipts_payment FOREIGN KEY (payment_id) REFERENCES payments (id) ON DELETE CASCADE
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS audit_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  action VARCHAR(60) NOT NULL,
  entity VARCHAR(40) NOT NULL,
  entity_id INT NULL,
  detail VARCHAR(500) NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_entity (entity, entity_id)
) DEFAULT CHARSET = utf8mb4;
