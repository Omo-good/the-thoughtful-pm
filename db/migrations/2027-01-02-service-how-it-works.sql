-- Run once on the Hostinger MySQL database (u714744085_thoughtfulpm), BEFORE deploying this change.
-- Adds the "How it works" text shown in each service's modal. Edit it in the back office.
-- Paragraphs are separated by a blank line. Empty means the section is not shown.

ALTER TABLE services ADD COLUMN how_it_works TEXT NULL;
