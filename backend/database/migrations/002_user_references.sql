-- Update existing tables to include user references
-- This migration adds user_id references to vendors and assessments

-- Add user_id column to vendors table
ALTER TABLE vendors ADD COLUMN created_by TEXT REFERENCES users(id);
ALTER TABLE vendors ADD COLUMN updated_by TEXT REFERENCES users(id);

-- Add user_id column to assessments table
ALTER TABLE assessments ADD COLUMN created_by TEXT REFERENCES users(id);
ALTER TABLE assessments ADD COLUMN updated_by TEXT REFERENCES users(id);

-- Set default values for existing records
UPDATE vendors SET created_by = 'user_admin', updated_by = 'user_admin' WHERE created_by IS NULL;
UPDATE assessments SET created_by = 'user_admin', updated_by = 'user_admin' WHERE created_by IS NULL;

-- Make columns NOT NULL
-- SQLite note: This requires recreating the table in SQLite
-- For PostgreSQL:
/*
ALTER TABLE vendors ALTER COLUMN created_by SET NOT NULL;
ALTER TABLE vendors ALTER COLUMN updated_by SET NOT NULL;
ALTER TABLE assessments ALTER COLUMN created_by SET NOT NULL;
ALTER TABLE assessments ALTER COLUMN updated_by SET NOT NULL;
*/