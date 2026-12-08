-- Backfill ModelBoard from the legacy single `board` column.
-- Safe to re-run: ignores rows that already exist.
INSERT IGNORE INTO ModelBoard (modelId, board)
SELECT id, board FROM Model WHERE board IS NOT NULL;
