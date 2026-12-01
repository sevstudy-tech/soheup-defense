CREATE TABLE profiles (user_id TEXT PRIMARY KEY, nickname TEXT NOT NULL, nickname_key TEXT NOT NULL UNIQUE);
CREATE TABLE ranks (user_id TEXT PRIMARY KEY REFERENCES profiles(user_id), stage INTEGER NOT NULL, stars INTEGER NOT NULL, updated_at INTEGER NOT NULL);
CREATE INDEX sort_ranking ON ranks(stage DESC, stars DESC, updated_at ASC);
