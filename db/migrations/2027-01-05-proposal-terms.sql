-- Run once on the Hostinger MySQL database (u714744085_thoughtfulpm).
-- Adds the proposal fields shown on the Proposal detail board:
--   fee_basis: how the fee is charged (for example Fixed fee).
--   payment_arrangement: how payment is made (for example 50% up front).
--   terms: the terms shown on the proposal.
-- Until this runs, those three fields are not saved; everything else still saves.

ALTER TABLE proposals ADD COLUMN fee_basis VARCHAR(60) NULL;
ALTER TABLE proposals ADD COLUMN payment_arrangement VARCHAR(200) NULL;
ALTER TABLE proposals ADD COLUMN terms TEXT NULL;
