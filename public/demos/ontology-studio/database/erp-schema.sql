PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
CREATE TABLE customers (
  customer_id TEXT PRIMARY KEY NOT NULL,
  customer_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  industry TEXT,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1)
);
CREATE TABLE sales_orders (
  order_id TEXT PRIMARY KEY NOT NULL,
  order_no TEXT NOT NULL UNIQUE,
  customer_id TEXT NOT NULL REFERENCES customers(customer_id),
  order_date TEXT NOT NULL,
  due_date TEXT NOT NULL,
  priority TEXT NOT NULL CHECK(priority IN ('HIGH','NORMAL','LOW')),
  status TEXT NOT NULL CHECK(status IN ('PENDING','CONFIRMED','IN_PRODUCTION','READY_TO_SHIP','COMPLETED','CANCELLED')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  CHECK(due_date>=order_date)
);
CREATE TABLE order_items (
  item_id TEXT PRIMARY KEY NOT NULL,
  order_id TEXT NOT NULL REFERENCES sales_orders(order_id),
  product_code TEXT NOT NULL,
  product_name TEXT NOT NULL,
  ordered_qty INTEGER NOT NULL CHECK(typeof(ordered_qty)='integer' AND ordered_qty>=0),
  delivered_qty INTEGER NOT NULL CHECK(typeof(delivered_qty)='integer' AND delivered_qty>=0),
  unit TEXT NOT NULL,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  CHECK(ordered_qty>0 AND delivered_qty<=ordered_qty)
);
CREATE TABLE suppliers (
  supplier_id TEXT PRIMARY KEY NOT NULL,
  supplier_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1)
);
CREATE TABLE supplier_materials (
  supplier_id TEXT NOT NULL REFERENCES suppliers(supplier_id),
  material_code TEXT NOT NULL,
  lead_time_days INTEGER NOT NULL CHECK(typeof(lead_time_days)='integer' AND lead_time_days>=0),
  preferred INTEGER NOT NULL CHECK(preferred IN (0,1)),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  PRIMARY KEY(supplier_id,material_code)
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
