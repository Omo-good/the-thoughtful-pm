-- Run once on the Hostinger MySQL database (u714744085_thoughtfulpm).
-- Adds the project fields used by the New project editor:
--   strategy: the "Strategy and scope" text of the case study.
--   written_sections: the sections marked Written by hand, as a comma-separated list of keys.
-- Until this runs, saving a project fails.

ALTER TABLE projects ADD COLUMN strategy TEXT NULL;
ALTER TABLE projects ADD COLUMN written_sections VARCHAR(255) NULL;
