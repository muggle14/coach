CREATE EXTENSION IF NOT EXISTS vector;
-- Example table
CREATE TABLE IF NOT EXISTS snippets (
  id BIGSERIAL PRIMARY KEY,
  text TEXT NOT NULL,
  embedding VECTOR(1536),
  meta JSONB DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS idx_snippets_embedding ON snippets USING ivfflat (embedding vector_l2_ops) WITH (lists = 100);

