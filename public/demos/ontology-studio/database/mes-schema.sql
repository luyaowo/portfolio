PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
CREATE TABLE workshops (
  workshop_id TEXT PRIMARY KEY NOT NULL,
  workshop_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1)
);
CREATE TABLE machines (
  machine_id TEXT PRIMARY KEY NOT NULL,
  machine_code TEXT NOT NULL UNIQUE,
  machine_name TEXT NOT NULL,
  serial_no TEXT NOT NULL UNIQUE,
  model TEXT NOT NULL,
  workshop_id TEXT NOT NULL REFERENCES workshops(workshop_id),
  run_state INTEGER NOT NULL CHECK(run_state IN (0,1,2,3,4)),
  temperature_c REAL,
  fault_code TEXT,
  fault_episode_id TEXT,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  CHECK(run_state<>2 OR fault_episode_id IS NOT NULL)
);
CREATE TABLE production_tasks (
  task_id TEXT PRIMARY KEY NOT NULL,
  task_code TEXT NOT NULL UNIQUE,
  order_item_ref TEXT NOT NULL,
  workshop_id TEXT NOT NULL REFERENCES workshops(workshop_id),
  target_qty INTEGER NOT NULL CHECK(typeof(target_qty)='integer' AND target_qty>=0),
  good_qty INTEGER NOT NULL CHECK(typeof(good_qty)='integer' AND good_qty>=0),
  rejected_qty INTEGER NOT NULL CHECK(typeof(rejected_qty)='integer' AND rejected_qty>=0),
  planned_start_at TEXT NOT NULL,
  planned_end_at TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('PLANNED','IN_PROGRESS','PAUSED','COMPLETED','CANCELLED')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  CHECK(target_qty>0 AND good_qty<=target_qty AND planned_end_at>=planned_start_at)
);
CREATE TABLE task_assignments (
  assignment_id TEXT PRIMARY KEY NOT NULL,
  task_id TEXT NOT NULL REFERENCES production_tasks(task_id),
  machine_id TEXT NOT NULL REFERENCES machines(machine_id),
  valid_from TEXT NOT NULL,
  valid_to TEXT,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','ENDED')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  CHECK(valid_to IS NULL OR valid_to>valid_from),
  CHECK(status<>'ENDED' OR valid_to IS NOT NULL)
);
CREATE TABLE task_materials (
  task_id TEXT NOT NULL REFERENCES production_tasks(task_id),
  material_code TEXT NOT NULL,
  required_qty INTEGER NOT NULL CHECK(typeof(required_qty)='integer' AND required_qty>=0),
  issued_qty INTEGER NOT NULL CHECK(typeof(issued_qty)='integer' AND issued_qty>=0),
  unit TEXT NOT NULL,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  PRIMARY KEY(task_id,material_code),
  CHECK(issued_qty<=required_qty)
);
CREATE TABLE machine_events (
  event_id TEXT PRIMARY KEY NOT NULL,
  machine_id TEXT NOT NULL REFERENCES machines(machine_id),
  old_state INTEGER NOT NULL,
  new_state INTEGER NOT NULL,
  fault_episode_id TEXT,
  source_version INTEGER NOT NULL CHECK(source_version>=1),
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
