CREATE TABLE rank_policy (user_id TEXT PRIMARY KEY REFERENCES profiles(user_id), enabled INTEGER NOT NULL CHECK(enabled IN (0, 1)));
--> statement-breakpoint
INSERT INTO rank_policy (user_id, enabled) SELECT user_id, 1 FROM ranks;
