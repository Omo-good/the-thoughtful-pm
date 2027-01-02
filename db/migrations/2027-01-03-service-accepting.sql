-- Run once on the Hostinger MySQL database (u714744085_thoughtfulpm).
-- Adds the service fields shown on the back office Services list:
--   accepting: 1 = Open (takes new proposals), 0 = Paused (stays on the site, takes none).
--   fee_basis: how the fee is charged, e.g. "Fixed fee", "Monthly package", "Programme".
--   payment_arrangement: read from the approved agreement; shown, not edited in the back office.
-- Until this runs, the Services list shows the older columns and saving a service will fail.

ALTER TABLE services ADD COLUMN accepting TINYINT(1) NOT NULL DEFAULT 1;
ALTER TABLE services ADD COLUMN fee_basis VARCHAR(60) NULL;
ALTER TABLE services ADD COLUMN payment_arrangement VARCHAR(200) NULL;
