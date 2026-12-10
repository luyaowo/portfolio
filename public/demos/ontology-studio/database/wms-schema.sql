PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
CREATE TABLE materials (
  material_id TEXT PRIMARY KEY NOT NULL,
  material_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  unit TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1)
);
CREATE TABLE warehouses (
  warehouse_id TEXT PRIMARY KEY NOT NULL,
  warehouse_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1)
);
CREATE TABLE inventory (
  inventory_id TEXT PRIMARY KEY NOT NULL,
  material_id TEXT NOT NULL REFERENCES materials(material_id),
  warehouse_id TEXT NOT NULL REFERENCES warehouses(warehouse_id),
  on_hand_qty INTEGER NOT NULL CHECK(typeof(on_hand_qty)='integer' AND on_hand_qty>=0),
  frozen_qty INTEGER NOT NULL CHECK(typeof(frozen_qty)='integer' AND frozen_qty>=0),
  qc_hold_qty INTEGER NOT NULL CHECK(typeof(qc_hold_qty)='integer' AND qc_hold_qty>=0),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  UNIQUE(material_id,warehouse_id),
  CHECK(frozen_qty+qc_hold_qty<=on_hand_qty)
);
CREATE TABLE reservations (
  reservation_id TEXT PRIMARY KEY NOT NULL,
  inventory_id TEXT NOT NULL REFERENCES inventory(inventory_id),
  task_ref TEXT NOT NULL,
  reserved_qty INTEGER NOT NULL CHECK(typeof(reserved_qty)='integer' AND reserved_qty>=0),
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','RELEASED','CONSUMED')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1)
);
CREATE TABLE stock_movements (
  movement_id TEXT PRIMARY KEY NOT NULL,
  inventory_id TEXT NOT NULL REFERENCES inventory(inventory_id),
  movement_type TEXT NOT NULL CHECK(movement_type IN ('RECEIPT','ISSUE','ADJUSTMENT')),
  quantity_delta INTEGER NOT NULL CHECK(quantity_delta<>0),
  task_ref TEXT,
  request_id TEXT NOT NULL UNIQUE,
  occurred_at TEXT NOT NULL
);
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
