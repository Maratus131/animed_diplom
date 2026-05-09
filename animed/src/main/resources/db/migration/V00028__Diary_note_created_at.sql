ALTER TABLE diary_note
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT NOW();

UPDATE diary_note
SET created_at = date::timestamp
WHERE created_at IS NULL;

ALTER TABLE diary_note
DROP COLUMN IF EXISTS date;

