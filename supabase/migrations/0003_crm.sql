-- CRM Ruby Assur' — clients et contrats issus des extranets des compagnies (PostgreSQL / Supabase, région UE).
-- Même convention que 0002 : dates en texte ISO (AAAA-MM-JJ), RLS activé et AUCUNE politique
-- => aucun accès via l'API publique ; seul le serveur du site (connexion directe) lit et écrit.
-- Minimisation RGPD : ni RIB/IBAN, ni pièce d'identité, ni numéro de permis, ni donnée de santé.

CREATE TABLE IF NOT EXISTS crm_clients(
  id TEXT PRIMARY KEY,                 -- numéro client de la compagnie (ex. C53662)
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  notes TEXT,
  source TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS crm_contracts(
  id TEXT PRIMARY KEY,                 -- numéro de contrat
  client_id TEXT NOT NULL REFERENCES crm_clients(id) ON DELETE CASCADE,
  company TEXT,
  product TEXT,
  branch TEXT,
  formula TEXT,
  risk TEXT,
  payment_split TEXT,
  status TEXT,
  effect_date TEXT,
  created_date TEXT,
  due_date TEXT,                       -- prochaine échéance (saisie ou enrichie, absente de l'export)
  annual_premium DOUBLE PRECISION,     -- cotisation annuelle TTC
  source TEXT NOT NULL,
  in_last_import SMALLINT NOT NULL DEFAULT 1,
  last_seen_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS crm_imports(
  id TEXT PRIMARY KEY,
  at TEXT NOT NULL,
  actor TEXT NOT NULL,
  source TEXT NOT NULL,
  file_name TEXT NOT NULL,
  rows_read INTEGER NOT NULL,
  rows_skipped INTEGER NOT NULL,
  contracts_new INTEGER NOT NULL,
  contracts_updated INTEGER NOT NULL,
  contracts_missing INTEGER NOT NULL,
  clients_new INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_crm_contracts_client ON crm_contracts(client_id);
CREATE INDEX IF NOT EXISTS idx_crm_contracts_due ON crm_contracts(due_date);

ALTER TABLE crm_clients   ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_imports   ENABLE ROW LEVEL SECURITY;
