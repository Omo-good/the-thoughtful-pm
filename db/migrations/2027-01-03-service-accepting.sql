-- Run once on the Hostinger MySQL database (u714744085_thoughtfulpm).
-- Adds the service fields used by the back office Services screens:
--   accepting: 1 = Open (takes new proposals), 0 = Paused (stays on the site, takes none).
--   fee_basis: how the fee is charged, e.g. "Fixed fee", "Monthly package", "Programme".
--   payment_arrangement: read from the approved agreement; shown in the back office.
--   show_price: 1 = show the price on the site.
--   show_on_home: 1 = show the service on the homepage.
-- Until this runs, the Services list shows the older fields and saving a service will fail.

ALTER TABLE services ADD COLUMN accepting TINYINT(1) NOT NULL DEFAULT 1;
ALTER TABLE services ADD COLUMN fee_basis VARCHAR(60) NULL;
ALTER TABLE services ADD COLUMN payment_arrangement VARCHAR(200) NULL;
ALTER TABLE services ADD COLUMN show_price TINYINT(1) NOT NULL DEFAULT 1;
ALTER TABLE services ADD COLUMN show_on_home TINYINT(1) NOT NULL DEFAULT 1;
