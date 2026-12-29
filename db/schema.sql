-- The 2027 Take Over : schéma de la base (PostgreSQL / Neon)
-- Lancer avec : npm run db:setup

CREATE TABLE IF NOT EXISTS settings (
  id          INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  data        JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS promo_codes (
  id              SERIAL PRIMARY KEY,
  code            TEXT NOT NULL UNIQUE,          -- toujours stocké en MAJUSCULES
  discount_type   TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
  discount_value  NUMERIC(10, 2) NOT NULL CHECK (discount_value > 0),
  tiers           TEXT[] NOT NULL DEFAULT '{}',  -- vide = tous les tarifs
  starts_at       TIMESTAMPTZ,
  ends_at         TIMESTAMPTZ,
  partner         TEXT,
  active          BOOLEAN NOT NULL DEFAULT TRUE,
  validations     INTEGER NOT NULL DEFAULT 0,
  clicks          INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS counters (
  key    TEXT PRIMARY KEY,
  value  INTEGER NOT NULL DEFAULT 0
);

-- Limite des essais (codes promo, connexion admin)
CREATE TABLE IF NOT EXISTS attempts (
  key           TEXT NOT NULL,
  window_start  TIMESTAMPTZ NOT NULL,
  count         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, window_start)
);
