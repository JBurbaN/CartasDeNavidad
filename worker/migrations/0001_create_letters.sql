CREATE TABLE IF NOT EXISTS letters (
  id TEXT PRIMARY KEY,
  participant_name TEXT NOT NULL,
  content TEXT NOT NULL,
  design_variant TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_letters_created_at ON letters (created_at DESC);
