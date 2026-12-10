PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
CREATE TABLE assets (
  asset_id TEXT PRIMARY KEY NOT NULL,
  asset_code TEXT NOT NULL UNIQUE,
  asset_name TEXT NOT NULL,
  serial_no TEXT NOT NULL UNIQUE,
  maintenance_state TEXT NOT NULL CHECK(maintenance_state IN ('NONE','CREATED','ASSIGNED','REPAIRING','PENDING_ACCEPTANCE','COMPLETED','UNKNOWN')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1)
);
CREATE TABLE work_orders (
  work_order_id TEXT PRIMARY KEY NOT NULL,
  asset_id TEXT NOT NULL REFERENCES assets(asset_id),
  fault_episode_id TEXT NOT NULL,
  incident_ref TEXT NOT NULL,
  fault_description TEXT NOT NULL,
  priority TEXT NOT NULL CHECK(priority IN ('HIGH','NORMAL','LOW')),
  status TEXT NOT NULL CHECK(status IN ('CREATED','ASSIGNED','REPAIRING','PENDING_ACCEPTANCE','COMPLETED','CANCELLED')),
  requires_shutdown INTEGER NOT NULL CHECK(requires_shutdown IN (0,1)),
  assigned_to TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1)
);
CREATE TABLE maintenance_records (
  record_id TEXT PRIMARY KEY NOT NULL,
  work_order_id TEXT NOT NULL REFERENCES work_orders(work_order_id),
  operator_ref TEXT NOT NULL,
  description TEXT NOT NULL,
  result_code TEXT NOT NULL,
  recorded_at TEXT NOT NULL
);
CREATE TABLE action_receipts (
  idempotency_key TEXT PRIMARY KEY NOT NULL,
  request_hash TEXT NOT NULL,
  work_order_id TEXT NOT NULL REFERENCES work_orders(work_order_id),
  result_json TEXT NOT NULL CHECK(result_json IS NULL OR json_valid(result_json)),
  committed_at TEXT NOT NULL
);
CREATE UNIQUE INDEX uq_active_fault_order ON work_orders(asset_id,fault_episode_id) WHERE status IN ('CREATED','ASSIGNED','REPAIRING','PENDING_ACCEPTANCE');
CREATE TABLE outbox_events (
  event_id TEXT PRIMARY KEY NOT NULL,
  event_type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  entity_version INTEGER NOT NULL CHECK(entity_version>=1),
  payload_json TEXT NOT NULL CHECK(payload_json IS NULL OR json_valid(payload_json)),
  occurred_at TEXT NOT NULL,
  delivery_status TEXT NOT NULL CHECK(delivery_status IN ('PENDING','DELIVERED','DEAD')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts>=0),
  next_attempt_at TEXT,
  delivered_at TEXT,
  last_error TEXT
);
CREATE INDEX idx_outbox_pending ON outbox_events(delivery_status,next_attempt_at);
