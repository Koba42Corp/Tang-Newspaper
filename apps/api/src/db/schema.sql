DROP TABLE IF EXISTS nft_access_log;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS submissions;
DROP TABLE IF EXISTS articles;
DROP TABLE IF EXISTS sections;

CREATE TABLE sections (
  id         TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(8)))),
  name       TEXT NOT NULL UNIQUE,
  slug       TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  icon       TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE articles (
  id            TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(8)))),
  section_id    TEXT NOT NULL REFERENCES sections(id),
  title         TEXT NOT NULL,
  subtitle      TEXT,
  byline        TEXT NOT NULL,
  body          TEXT NOT NULL,
  excerpt       TEXT,
  image_url     TEXT,
  image_caption TEXT,
  priority      INTEGER NOT NULL DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'draft'
                CHECK(status IN ('draft','pending','published','archived')),
  published_at  TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_articles_section ON articles(section_id, status, priority DESC);
CREATE INDEX idx_articles_status ON articles(status, published_at DESC);

CREATE TABLE submissions (
  id                TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(8)))),
  section_id        TEXT NOT NULL REFERENCES sections(id),
  title             TEXT NOT NULL,
  body              TEXT NOT NULL,
  byline            TEXT NOT NULL,
  submitter_address TEXT NOT NULL,
  image_url         TEXT,
  status            TEXT NOT NULL DEFAULT 'pending'
                    CHECK(status IN ('pending','approved','rejected')),
  reviewer_note     TEXT,
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  reviewed_at       TEXT
);

CREATE INDEX idx_submissions_status ON submissions(status, created_at DESC);

CREATE TABLE nft_access_log (
  id             TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(8)))),
  wallet_address TEXT NOT NULL,
  nft_id         TEXT NOT NULL,
  collection_id  TEXT NOT NULL,
  verified_at    TEXT NOT NULL DEFAULT (datetime('now')),
  ip_address     TEXT
);

CREATE INDEX idx_nft_access ON nft_access_log(wallet_address, verified_at DESC);

CREATE TABLE admins (
  wallet_address TEXT PRIMARY KEY,
  role           TEXT NOT NULL DEFAULT 'moderator'
                 CHECK(role IN ('moderator','editor','admin')),
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
