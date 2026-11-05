-- Portail documentaire Ruby Assur' — schéma PostgreSQL (Supabase, région UE).
-- Reflète EXACTEMENT le schéma SQLite utilisé et testé en local (dates et JSON stockés en texte).
-- À exécuter UNE fois dans Supabase > SQL Editor. Remplace l'ancien 0001 (jamais exécuté).
-- Sécurité : RLS activé sur toutes les tables et AUCUNE politique => aucun accès via l'API publique ;
-- seul le serveur du site (connexion directe / clé service) lit et écrit.

CREATE TABLE IF NOT EXISTS clients(
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  is_demo SMALLINT NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS templates(
  id TEXT PRIMARY KEY,
  insurance_slug TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  instructions TEXT,
  questions TEXT NOT NULL DEFAULT '[]',
  fields TEXT NOT NULL DEFAULT '[]',
  is_default SMALLINT NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS template_items(
  id TEXT PRIMARY KEY,
  rowid BIGINT GENERATED ALWAYS AS IDENTITY,  -- ordre d\'insertion (équivalent du rowid SQLite)
  template_id TEXT NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  instructions TEXT,
  required SMALLINT NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  allowed_formats TEXT NOT NULL,
  max_mb INTEGER,
  condition_question TEXT,
  condition_equals TEXT
);

CREATE TABLE IF NOT EXISTS requests(
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES clients(id),
  insurance_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  instructions TEXT,
  questions TEXT NOT NULL DEFAULT '[]',
  fields TEXT NOT NULL DEFAULT '[]',
  info TEXT NOT NULL DEFAULT '{}',
  auto_reminders SMALLINT NOT NULL DEFAULT 1,  -- 0 = pas de relance automatique pour ce dossier
  answers TEXT NOT NULL DEFAULT '{}',
  token_hash TEXT UNIQUE,
  token_enc TEXT,
  token_issued_at TEXT,
  expires_at TEXT,
  revoked_at TEXT,
  submitted_at TEXT,
  completed_notified_at TEXT,
  closed_at TEXT,
  is_demo SMALLINT NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_activity_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS request_items(
  id TEXT PRIMARY KEY,
  rowid BIGINT GENERATED ALWAYS AS IDENTITY,  -- ordre d\'insertion (équivalent du rowid SQLite)
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  instructions TEXT,
  required SMALLINT NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  allowed_formats TEXT NOT NULL,
  max_bytes BIGINT NOT NULL,
  condition_question TEXT,
  condition_equals TEXT,
  state TEXT NOT NULL DEFAULT 'to_provide'
    CHECK(state IN ('to_provide','received','to_replace','validated')),
  reject_reason TEXT,
  reject_note TEXT,
  reviewed_at TEXT,
  validated_at TEXT
);

CREATE TABLE IF NOT EXISTS files(
  id TEXT PRIMARY KEY,
  rowid BIGINT GENERATED ALWAYS AS IDENTITY,  -- ordre d\'insertion (équivalent du rowid SQLite)
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL REFERENCES request_items(id) ON DELETE CASCADE,
  storage_key TEXT NOT NULL UNIQUE,
  original_name TEXT NOT NULL,
  size BIGINT NOT NULL,
  detected_type TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  scan_status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS uploads(
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL REFERENCES request_items(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  declared_size BIGINT NOT NULL,
  received_size BIGINT,
  received_sha256 TEXT,
  expires_at TEXT NOT NULL,
  received_at TEXT,
  consumed_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS events(
  id TEXT PRIMARY KEY,
  rowid BIGINT GENERATED ALWAYS AS IDENTITY,  -- ordre d\'insertion (équivalent du rowid SQLite)
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  item_id TEXT,
  actor TEXT NOT NULL,
  type TEXT NOT NULL,
  meta TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reminders(
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  channel TEXT NOT NULL,
  missing_count INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS outbox(
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  request_ref TEXT NOT NULL,
  created_at TEXT NOT NULL,
  sent_at TEXT,
  error TEXT
);

-- Trace minimale conservée même après suppression définitive d'un dossier (aucune donnée personnelle).
CREATE TABLE IF NOT EXISTS audit_log(
  id TEXT PRIMARY KEY,
  at TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  request_ref TEXT
);

CREATE INDEX IF NOT EXISTS idx_requests_client ON requests(client_id);
CREATE INDEX IF NOT EXISTS idx_items_request ON request_items(request_id);
CREATE INDEX IF NOT EXISTS idx_files_item ON files(item_id);
CREATE INDEX IF NOT EXISTS idx_events_request ON events(request_id, created_at);
CREATE INDEX IF NOT EXISTS idx_uploads_request ON uploads(request_id);

-- Verrouillage : RLS sans politique = refus pour les rôles anon et authenticated.
DO $$ DECLARE t text; BEGIN
  FOR t IN SELECT unnest(ARRAY['clients','templates','template_items','requests','request_items','files','uploads','events','reminders','outbox','audit_log']) LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', t);
  END LOOP;
END $$;

-- Bucket de fichiers PRIVÉ (jamais public), limite 15 Mo par fichier.
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('portail-documents', 'portail-documents', false, 15728640)
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 15728640;
