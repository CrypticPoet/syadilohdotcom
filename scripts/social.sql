BEGIN;
CREATE TABLE IF NOT EXISTS social_state(id integer PRIMARY KEY CHECK(id=1),data text NOT NULL,due bigint);
INSERT INTO social_state(id,data) VALUES(1,'{"posts":[],"events":[],"guides":[]}') ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS social_media(post_id uuid NOT NULL,version integer NOT NULL,name text NOT NULL,bytes bytea NOT NULL,PRIMARY KEY(post_id,version,name));
CREATE TABLE IF NOT EXISTS social_generation_cache(
  key text PRIMARY KEY,
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS social_generation_cache_created_at ON social_generation_cache(created_at);
COMMIT;
