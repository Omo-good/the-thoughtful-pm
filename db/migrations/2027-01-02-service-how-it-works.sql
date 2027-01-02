-- Run once on the Hostinger MySQL database (u714744085_thoughtfulpm).
-- Adds two service fields, edited in the back office:
--   how_it_works: the "How it works" text in the service modal. Paragraphs are separated by a blank line.
--   icon_key: the card icon (document, target, search, people, mentor). Empty uses the default icon.
-- The site works before and after this runs.

ALTER TABLE services ADD COLUMN how_it_works TEXT NULL;
ALTER TABLE services ADD COLUMN icon_key VARCHAR(20) NULL;
