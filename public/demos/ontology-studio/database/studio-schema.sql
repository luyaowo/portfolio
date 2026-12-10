PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
CREATE TABLE schema_versions (
  schema_version TEXT PRIMARY KEY NOT NULL,
  schema_json TEXT NOT NULL CHECK(schema_json IS NULL OR json_valid(schema_json)),
  content_hash TEXT NOT NULL,
  published_at TEXT NOT NULL
);
CREATE TABLE objects (
  object_id TEXT PRIMARY KEY NOT NULL,
  object_type TEXT NOT NULL CHECK(object_type IN ('Customer','Order','Task','Equipment','Workshop','Material','Supplier','WorkOrder','Incident')),
  display_name TEXT NOT NULL,
  lifecycle TEXT NOT NULL CHECK(lifecycle IN ('ACTIVE','INACTIVE')),
  projection_revision INTEGER NOT NULL CHECK(projection_revision>=1),
  schema_version TEXT NOT NULL REFERENCES schema_versions(schema_version),
  updated_at TEXT NOT NULL
);
CREATE TABLE identity_mappings (
  mapping_id TEXT PRIMARY KEY NOT NULL,
  source_system TEXT NOT NULL CHECK(source_system IN ('ERP','MES','WMS','EAM')),
  source_entity_type TEXT NOT NULL,
  source_record_id TEXT NOT NULL,
  object_id TEXT NOT NULL REFERENCES objects(object_id),
  mapping_status TEXT NOT NULL CHECK(mapping_status IN ('PENDING','VERIFIED','REJECTED','REVOKED')),
  match_method TEXT NOT NULL,
  evidence_json TEXT NOT NULL CHECK(evidence_json IS NULL OR json_valid(evidence_json)),
  reviewed_by TEXT,
  reviewed_at TEXT,
  mapping_version INTEGER NOT NULL CHECK(mapping_version>=1),
  UNIQUE(source_system,source_entity_type,source_record_id,mapping_version),
  CHECK(mapping_status<>'VERIFIED' OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL))
);
CREATE UNIQUE INDEX uq_identity_active ON identity_mappings(source_system,source_entity_type,source_record_id) WHERE mapping_status='VERIFIED';
CREATE TABLE object_facts (
  fact_id TEXT PRIMARY KEY NOT NULL,
  object_id TEXT NOT NULL REFERENCES objects(object_id),
  property_key TEXT NOT NULL,
  value_json TEXT NOT NULL CHECK(value_json IS NULL OR json_valid(value_json)),
  fact_kind TEXT NOT NULL CHECK(fact_kind IN ('SOURCE','DERIVED')),
  source_system TEXT,
  source_entity_type TEXT,
  source_record_id TEXT,
  source_version INTEGER,
  mapping_version INTEGER,
  derivation_version TEXT,
  input_refs_json TEXT CHECK(input_refs_json IS NULL OR json_valid(input_refs_json)),
  computed_at TEXT,
  observed_at TEXT NOT NULL,
  ingested_at TEXT NOT NULL,
  quality TEXT NOT NULL CHECK(quality IN ('VERIFIED','STALE','UNKNOWN','INVALID')),
  UNIQUE(object_id,property_key),
  CHECK((fact_kind='SOURCE' AND source_system IS NOT NULL AND source_entity_type IS NOT NULL AND source_record_id IS NOT NULL AND source_version IS NOT NULL AND source_version>=1 AND mapping_version IS NOT NULL) OR (fact_kind='DERIVED' AND derivation_version IS NOT NULL AND input_refs_json IS NOT NULL AND computed_at IS NOT NULL))
);
CREATE TABLE object_links (
  link_id TEXT PRIMARY KEY NOT NULL,
  link_type TEXT NOT NULL CHECK(link_type IN ('PLACES','HAS_TASK','ASSIGNED_TO','REQUIRES','RUNS_IN','LOCATED_IN','SUPPLIES','HAS_WORK_ORDER','AFFECTS')),
  source_object_id TEXT NOT NULL REFERENCES objects(object_id),
  target_object_id TEXT NOT NULL REFERENCES objects(object_id),
  source_system TEXT NOT NULL,
  source_relation_ref TEXT NOT NULL,
  properties_json TEXT NOT NULL CHECK(properties_json IS NULL OR json_valid(properties_json)),
  valid_from TEXT NOT NULL,
  valid_to TEXT,
  revision INTEGER NOT NULL CHECK(revision>=1),
  UNIQUE(link_type,source_system,source_relation_ref),
  CHECK(valid_to IS NULL OR valid_to>valid_from)
);
CREATE TABLE source_sync_state (
  source_system TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  watermark TEXT,
  last_success_at TEXT,
  sync_status TEXT NOT NULL CHECK(sync_status IN ('IDLE','RUNNING','FAILED')),
  availability TEXT NOT NULL CHECK(availability IN ('ONLINE','OFFLINE','UNKNOWN')),
  PRIMARY KEY(source_system,entity_type)
);
CREATE TABLE inbox_events (
  source_system TEXT NOT NULL,
  event_id TEXT NOT NULL,
  received_at TEXT NOT NULL,
  processed_at TEXT NOT NULL,
  PRIMARY KEY(source_system,event_id)
);
CREATE TABLE processing_jobs (
  job_id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL,
  payload_json TEXT NOT NULL CHECK(payload_json IS NULL OR json_valid(payload_json)),
  status TEXT NOT NULL CHECK(status IN ('PENDING','RUNNING','RETRY','SUCCEEDED','DEAD')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts>=0),
  available_at TEXT NOT NULL,
  claimed_at TEXT,
  lease_owner TEXT,
  last_error TEXT,
  dedupe_key TEXT UNIQUE,
  created_at TEXT NOT NULL
);
CREATE TABLE business_commands (
  command_id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL,
  payload_json TEXT NOT NULL CHECK(payload_json IS NULL OR json_valid(payload_json)),
  status TEXT NOT NULL CHECK(status IN ('PENDING','RUNNING','RETRY','SUCCEEDED','DEAD')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts>=0),
  available_at TEXT NOT NULL,
  claimed_at TEXT,
  lease_owner TEXT,
  last_error TEXT,
  dedupe_key TEXT UNIQUE,
  created_at TEXT NOT NULL
);
CREATE TABLE dead_letter_jobs (
  dead_id TEXT PRIMARY KEY NOT NULL,
  queue_name TEXT NOT NULL,
  original_id TEXT NOT NULL,
  payload_json TEXT NOT NULL CHECK(payload_json IS NULL OR json_valid(payload_json)),
  error TEXT NOT NULL,
  failed_at TEXT NOT NULL
);
CREATE TABLE rules (
  rule_id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('BUSINESS','QUALITY')),
  enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
  active_version INTEGER NOT NULL CHECK(active_version>=1)
);
CREATE TABLE rule_versions (
  rule_id TEXT NOT NULL REFERENCES rules(rule_id),
  version INTEGER NOT NULL CHECK(version>=1),
  parameters_json TEXT NOT NULL CHECK(parameters_json IS NULL OR json_valid(parameters_json)),
  logic_version TEXT NOT NULL,
  created_by TEXT NOT NULL,
  published_at TEXT NOT NULL,
  PRIMARY KEY(rule_id,version)
);
CREATE TABLE scan_runs (
  scan_id TEXT PRIMARY KEY NOT NULL,
  trigger_type TEXT NOT NULL CHECK(trigger_type IN ('EVENT','SCHEDULE','MANUAL')),
  status TEXT NOT NULL CHECK(status IN ('RUNNING','SUCCEEDED','FAILED')),
  as_of TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT
);
CREATE TABLE rule_hits (
  hit_id TEXT PRIMARY KEY NOT NULL,
  scan_id TEXT NOT NULL REFERENCES scan_runs(scan_id),
  rule_id TEXT NOT NULL REFERENCES rules(rule_id),
  rule_version INTEGER NOT NULL,
  subject_id TEXT NOT NULL,
  evidence_json TEXT NOT NULL CHECK(evidence_json IS NULL OR json_valid(evidence_json)),
  outcome TEXT NOT NULL CHECK(outcome IN ('MATCH','CLEAR','UNKNOWN')),
  FOREIGN KEY(rule_id,rule_version) REFERENCES rule_versions(rule_id,version),
  UNIQUE(scan_id,rule_id,subject_id)
);
CREATE TABLE incidents (
  incident_id TEXT PRIMARY KEY NOT NULL,
  rule_id TEXT NOT NULL REFERENCES rules(rule_id),
  subject_id TEXT NOT NULL,
  business_episode_id TEXT,
  incident_episode_id TEXT NOT NULL,
  resolution_policy TEXT NOT NULL,
  resolution_reason TEXT,
  severity TEXT NOT NULL CHECK(severity IN ('HIGH','MEDIUM','LOW')),
  status TEXT NOT NULL CHECK(status IN ('OPEN','INVESTIGATING','PENDING_APPROVAL','HANDLING','VERIFYING','RESOLVED')),
  first_seen_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  occurrence_count INTEGER NOT NULL CHECK(typeof(occurrence_count)='integer' AND occurrence_count>=0),
  version INTEGER NOT NULL CHECK(version>=1),
  UNIQUE(rule_id,subject_id,incident_episode_id)
);
CREATE UNIQUE INDEX uq_incident_open ON incidents(rule_id,subject_id) WHERE status<>'RESOLVED';
CREATE TABLE incident_objects (
  incident_id TEXT NOT NULL REFERENCES incidents(incident_id),
  object_id TEXT NOT NULL REFERENCES objects(object_id),
  relation_role TEXT NOT NULL,
  PRIMARY KEY(incident_id,object_id,relation_role)
);
CREATE TABLE incident_history (
  history_id TEXT PRIMARY KEY NOT NULL,
  incident_id TEXT NOT NULL REFERENCES incidents(incident_id),
  from_status TEXT NOT NULL,
  to_status TEXT NOT NULL,
  reason TEXT NOT NULL,
  operator_id TEXT NOT NULL,
  occurred_at TEXT NOT NULL
);
CREATE TABLE users (
  user_id TEXT PRIMARY KEY NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  active INTEGER NOT NULL CHECK(active IN (0,1))
);
CREATE TABLE roles (
  role_id TEXT PRIMARY KEY NOT NULL,
  role_name TEXT NOT NULL UNIQUE
);
CREATE TABLE user_roles (
  user_id TEXT NOT NULL REFERENCES users(user_id),
  role_id TEXT NOT NULL REFERENCES roles(role_id),
  PRIMARY KEY(user_id,role_id)
);
CREATE TABLE action_requests (
  action_id TEXT PRIMARY KEY NOT NULL,
  incident_id TEXT NOT NULL REFERENCES incidents(incident_id),
  target_object_id TEXT NOT NULL REFERENCES objects(object_id),
  action_type TEXT NOT NULL,
  parameters_json TEXT NOT NULL CHECK(parameters_json IS NULL OR json_valid(parameters_json)),
  expected_versions_json TEXT NOT NULL CHECK(expected_versions_json IS NULL OR json_valid(expected_versions_json)),
  request_hash TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  requested_by TEXT NOT NULL REFERENCES users(user_id),
  status TEXT NOT NULL CHECK(status IN ('DRAFT','PENDING_APPROVAL','READY','EXECUTING','SUCCEEDED','REJECTED','INVALIDATED','UNKNOWN','FAILED')),
  created_at TEXT NOT NULL
);
CREATE TABLE approvals (
  approval_id TEXT PRIMARY KEY NOT NULL,
  action_id TEXT NOT NULL REFERENCES action_requests(action_id),
  request_hash TEXT NOT NULL,
  decision TEXT NOT NULL CHECK(decision IN ('PENDING','APPROVED','REJECTED','INVALIDATED')),
  reviewed_by TEXT REFERENCES users(user_id),
  reviewed_at TEXT,
  expires_at TEXT,
  comment TEXT
);
CREATE TABLE action_executions (
  execution_id TEXT PRIMARY KEY NOT NULL,
  action_id TEXT NOT NULL REFERENCES action_requests(action_id),
  idempotency_key TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK(status IN ('READY','EXECUTING','UNKNOWN','SUCCEEDED','FAILED')),
  source_receipt_id TEXT,
  result_json TEXT CHECK(result_json IS NULL OR json_valid(result_json)),
  started_at TEXT,
  finished_at TEXT
);
CREATE TABLE audit_logs (
  audit_id TEXT PRIMARY KEY NOT NULL,
  actor_id TEXT NOT NULL,
  actor_type TEXT NOT NULL,
  operation TEXT NOT NULL,
  target_id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  details_json TEXT NOT NULL CHECK(details_json IS NULL OR json_valid(details_json)),
  occurred_at TEXT NOT NULL
);
CREATE TABLE investigations (
  investigation_id TEXT PRIMARY KEY NOT NULL,
  incident_id TEXT NOT NULL REFERENCES incidents(incident_id),
  thread_id TEXT NOT NULL UNIQUE,
  mode TEXT NOT NULL CHECK(mode IN ('DETERMINISTIC','LLM')),
  status TEXT NOT NULL CHECK(status IN ('QUEUED','RUNNING','WAITING','FINISHED','FAILED','CANCELLED')),
  graph_version TEXT NOT NULL,
  max_tool_calls INTEGER NOT NULL CHECK(typeof(max_tool_calls)='integer' AND max_tool_calls>=0),
  consumed_tool_calls INTEGER NOT NULL CHECK(typeof(consumed_tool_calls)='integer' AND consumed_tool_calls>=0),
  max_attempts INTEGER NOT NULL CHECK(max_attempts>=1),
  deadline_at TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(user_id),
  CHECK(consumed_tool_calls<=max_tool_calls)
);
CREATE TABLE investigation_runs (
  run_id TEXT PRIMARY KEY NOT NULL,
  investigation_id TEXT NOT NULL REFERENCES investigations(investigation_id),
  status TEXT NOT NULL CHECK(status IN ('RUNNING','FINISHED','FAILED','WAITING')),
  started_at TEXT NOT NULL,
  finished_at TEXT,
  error_code TEXT
);
CREATE TABLE tool_calls (
  call_id TEXT PRIMARY KEY NOT NULL,
  run_id TEXT NOT NULL REFERENCES investigation_runs(run_id),
  tool_name TEXT NOT NULL,
  arguments_json TEXT NOT NULL CHECK(arguments_json IS NULL OR json_valid(arguments_json)),
  result_ref TEXT,
  status TEXT NOT NULL CHECK(status IN ('RESERVED','RUNNING','SUCCEEDED','FAILED','UNKNOWN')),
  duration_ms INTEGER,
  error_code TEXT
);
CREATE TABLE evidence (
  evidence_id TEXT PRIMARY KEY NOT NULL,
  source_type TEXT NOT NULL CHECK(source_type IN ('BUSINESS_FACT','COMPUTED','KNOWLEDGE')),
  source_system TEXT NOT NULL,
  source_record_id TEXT NOT NULL,
  source_version TEXT NOT NULL,
  object_id TEXT REFERENCES objects(object_id),
  content_json TEXT NOT NULL CHECK(content_json IS NULL OR json_valid(content_json)),
  observed_at TEXT NOT NULL,
  captured_at TEXT NOT NULL,
  content_hash TEXT NOT NULL
);
CREATE TABLE investigation_evidence (
  investigation_id TEXT NOT NULL REFERENCES investigations(investigation_id),
  evidence_id TEXT NOT NULL REFERENCES evidence(evidence_id),
  PRIMARY KEY(investigation_id,evidence_id)
);
CREATE TABLE reports (
  report_id TEXT PRIMARY KEY NOT NULL,
  investigation_id TEXT NOT NULL REFERENCES investigations(investigation_id),
  report_version INTEGER NOT NULL,
  mode TEXT NOT NULL CHECK(mode IN ('DETERMINISTIC','LLM')),
  content_json TEXT NOT NULL CHECK(content_json IS NULL OR json_valid(content_json)),
  created_at TEXT NOT NULL,
  UNIQUE(investigation_id,report_version)
);
CREATE TABLE report_claims (
  claim_id TEXT PRIMARY KEY NOT NULL,
  report_id TEXT NOT NULL REFERENCES reports(report_id),
  claim_type TEXT NOT NULL CHECK(claim_type IN ('FACT','COMPUTED','INFERENCE','RECOMMENDATION','UNKNOWN')),
  statement TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK(verification_status IN ('VERIFIED','UNVERIFIED','REJECTED'))
);
CREATE TABLE claim_evidence (
  claim_id TEXT NOT NULL REFERENCES report_claims(claim_id),
  evidence_id TEXT NOT NULL REFERENCES evidence(evidence_id),
  PRIMARY KEY(claim_id,evidence_id)
);
CREATE TABLE knowledge_documents (
  document_id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  document_version TEXT NOT NULL,
  scope_json TEXT NOT NULL CHECK(scope_json IS NULL OR json_valid(scope_json)),
  content_hash TEXT NOT NULL,
  storage_ref TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE'))
);
CREATE TABLE knowledge_chunks (
  chunk_id TEXT PRIMARY KEY NOT NULL,
  document_id TEXT NOT NULL REFERENCES knowledge_documents(document_id),
  chunk_index INTEGER NOT NULL CHECK(typeof(chunk_index)='integer' AND chunk_index>=0),
  content TEXT NOT NULL,
  locator TEXT NOT NULL,
  UNIQUE(document_id,chunk_index)
);
CREATE TABLE model_calls (
  model_call_id TEXT PRIMARY KEY NOT NULL,
  run_id TEXT NOT NULL REFERENCES investigation_runs(run_id),
  model_name TEXT NOT NULL,
  input_tokens INTEGER,
  output_tokens INTEGER,
  duration_ms INTEGER,
  status TEXT NOT NULL CHECK(status IN ('SUCCEEDED','FAILED','UNKNOWN'))
);
