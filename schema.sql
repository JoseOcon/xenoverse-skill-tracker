-- One row per code. "code_hash" is the hash of the code, never the code itself.
CREATE TABLE IF NOT EXISTS progress (
  code_hash TEXT PRIMARY KEY,
  data TEXT NOT NULL,          -- {"owned":[...],"custom":[...]}
  version INTEGER NOT NULL,    -- goes up with every change
  updated TEXT NOT NULL        -- date only
);
