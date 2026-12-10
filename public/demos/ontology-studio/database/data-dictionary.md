# 数据字典（DDL 派生）

以下为设计草案的物理列、类型与约束摘要；跨库语义约束由服务实现。

## erp.db

### customers

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|customer_id|TEXT|True|1|—|
|customer_code|TEXT|True|—|—|
|name|TEXT|True|—|—|
|industry|TEXT|False|—|—|
|status|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### order_items

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|item_id|TEXT|True|1|—|
|order_id|TEXT|True|—|—|
|product_code|TEXT|True|—|—|
|product_name|TEXT|True|—|—|
|ordered_qty|INTEGER|True|—|—|
|delivered_qty|INTEGER|True|—|—|
|unit|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### outbox_events

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|event_id|TEXT|True|1|—|
|event_type|TEXT|True|—|—|
|entity_type|TEXT|True|—|—|
|entity_id|TEXT|True|—|—|
|entity_version|INTEGER|True|—|—|
|payload_json|TEXT|True|—|—|
|occurred_at|TEXT|True|—|—|
|delivery_status|TEXT|True|—|—|
|attempts|INTEGER|True|—|0|
|next_attempt_at|TEXT|False|—|—|
|delivered_at|TEXT|False|—|—|
|last_error|TEXT|False|—|—|

### sales_orders

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|order_id|TEXT|True|1|—|
|order_no|TEXT|True|—|—|
|customer_id|TEXT|True|—|—|
|order_date|TEXT|True|—|—|
|due_date|TEXT|True|—|—|
|priority|TEXT|True|—|—|
|status|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### supplier_materials

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|supplier_id|TEXT|True|1|—|
|material_code|TEXT|True|2|—|
|lead_time_days|INTEGER|True|—|—|
|preferred|INTEGER|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### suppliers

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|supplier_id|TEXT|True|1|—|
|supplier_code|TEXT|True|—|—|
|name|TEXT|True|—|—|
|status|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

## mes.db

### machine_events

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|event_id|TEXT|True|1|—|
|machine_id|TEXT|True|—|—|
|old_state|INTEGER|True|—|—|
|new_state|INTEGER|True|—|—|
|fault_episode_id|TEXT|False|—|—|
|source_version|INTEGER|True|—|—|
|occurred_at|TEXT|True|—|—|

### machines

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|machine_id|TEXT|True|1|—|
|machine_code|TEXT|True|—|—|
|machine_name|TEXT|True|—|—|
|serial_no|TEXT|True|—|—|
|model|TEXT|True|—|—|
|workshop_id|TEXT|True|—|—|
|run_state|INTEGER|True|—|—|
|temperature_c|REAL|False|—|—|
|fault_code|TEXT|False|—|—|
|fault_episode_id|TEXT|False|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### outbox_events

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|event_id|TEXT|True|1|—|
|event_type|TEXT|True|—|—|
|entity_type|TEXT|True|—|—|
|entity_id|TEXT|True|—|—|
|entity_version|INTEGER|True|—|—|
|payload_json|TEXT|True|—|—|
|occurred_at|TEXT|True|—|—|
|delivery_status|TEXT|True|—|—|
|attempts|INTEGER|True|—|0|
|next_attempt_at|TEXT|False|—|—|
|delivered_at|TEXT|False|—|—|
|last_error|TEXT|False|—|—|

### production_tasks

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|task_id|TEXT|True|1|—|
|task_code|TEXT|True|—|—|
|order_item_ref|TEXT|True|—|—|
|workshop_id|TEXT|True|—|—|
|target_qty|INTEGER|True|—|—|
|good_qty|INTEGER|True|—|—|
|rejected_qty|INTEGER|True|—|—|
|planned_start_at|TEXT|True|—|—|
|planned_end_at|TEXT|True|—|—|
|status|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### task_assignments

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|assignment_id|TEXT|True|1|—|
|task_id|TEXT|True|—|—|
|machine_id|TEXT|True|—|—|
|valid_from|TEXT|True|—|—|
|valid_to|TEXT|False|—|—|
|status|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### task_materials

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|task_id|TEXT|True|1|—|
|material_code|TEXT|True|2|—|
|required_qty|INTEGER|True|—|—|
|issued_qty|INTEGER|True|—|—|
|unit|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### workshops

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|workshop_id|TEXT|True|1|—|
|workshop_code|TEXT|True|—|—|
|name|TEXT|True|—|—|
|status|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

## wms.db

### inventory

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|inventory_id|TEXT|True|1|—|
|material_id|TEXT|True|—|—|
|warehouse_id|TEXT|True|—|—|
|on_hand_qty|INTEGER|True|—|—|
|frozen_qty|INTEGER|True|—|—|
|qc_hold_qty|INTEGER|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### materials

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|material_id|TEXT|True|1|—|
|material_code|TEXT|True|—|—|
|name|TEXT|True|—|—|
|unit|TEXT|True|—|—|
|status|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### outbox_events

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|event_id|TEXT|True|1|—|
|event_type|TEXT|True|—|—|
|entity_type|TEXT|True|—|—|
|entity_id|TEXT|True|—|—|
|entity_version|INTEGER|True|—|—|
|payload_json|TEXT|True|—|—|
|occurred_at|TEXT|True|—|—|
|delivery_status|TEXT|True|—|—|
|attempts|INTEGER|True|—|0|
|next_attempt_at|TEXT|False|—|—|
|delivered_at|TEXT|False|—|—|
|last_error|TEXT|False|—|—|

### reservations

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|reservation_id|TEXT|True|1|—|
|inventory_id|TEXT|True|—|—|
|task_ref|TEXT|True|—|—|
|reserved_qty|INTEGER|True|—|—|
|status|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### stock_movements

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|movement_id|TEXT|True|1|—|
|inventory_id|TEXT|True|—|—|
|movement_type|TEXT|True|—|—|
|quantity_delta|INTEGER|True|—|—|
|task_ref|TEXT|False|—|—|
|request_id|TEXT|True|—|—|
|occurred_at|TEXT|True|—|—|

### warehouses

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|warehouse_id|TEXT|True|1|—|
|warehouse_code|TEXT|True|—|—|
|name|TEXT|True|—|—|
|status|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

## eam.db

### action_receipts

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|idempotency_key|TEXT|True|1|—|
|request_hash|TEXT|True|—|—|
|work_order_id|TEXT|True|—|—|
|result_json|TEXT|True|—|—|
|committed_at|TEXT|True|—|—|

### assets

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|asset_id|TEXT|True|1|—|
|asset_code|TEXT|True|—|—|
|asset_name|TEXT|True|—|—|
|serial_no|TEXT|True|—|—|
|maintenance_state|TEXT|True|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

### maintenance_records

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|record_id|TEXT|True|1|—|
|work_order_id|TEXT|True|—|—|
|operator_ref|TEXT|True|—|—|
|description|TEXT|True|—|—|
|result_code|TEXT|True|—|—|
|recorded_at|TEXT|True|—|—|

### outbox_events

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|event_id|TEXT|True|1|—|
|event_type|TEXT|True|—|—|
|entity_type|TEXT|True|—|—|
|entity_id|TEXT|True|—|—|
|entity_version|INTEGER|True|—|—|
|payload_json|TEXT|True|—|—|
|occurred_at|TEXT|True|—|—|
|delivery_status|TEXT|True|—|—|
|attempts|INTEGER|True|—|0|
|next_attempt_at|TEXT|False|—|—|
|delivered_at|TEXT|False|—|—|
|last_error|TEXT|False|—|—|

### work_orders

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|work_order_id|TEXT|True|1|—|
|asset_id|TEXT|True|—|—|
|fault_episode_id|TEXT|True|—|—|
|incident_ref|TEXT|True|—|—|
|fault_description|TEXT|True|—|—|
|priority|TEXT|True|—|—|
|status|TEXT|True|—|—|
|requires_shutdown|INTEGER|True|—|—|
|assigned_to|TEXT|False|—|—|
|completed_at|TEXT|False|—|—|
|created_at|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|
|version|INTEGER|True|—|1|

## studio.db

### action_executions

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|execution_id|TEXT|True|1|—|
|action_id|TEXT|True|—|—|
|idempotency_key|TEXT|True|—|—|
|status|TEXT|True|—|—|
|source_receipt_id|TEXT|False|—|—|
|result_json|TEXT|False|—|—|
|started_at|TEXT|False|—|—|
|finished_at|TEXT|False|—|—|

### action_requests

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|action_id|TEXT|True|1|—|
|incident_id|TEXT|True|—|—|
|target_object_id|TEXT|True|—|—|
|action_type|TEXT|True|—|—|
|parameters_json|TEXT|True|—|—|
|expected_versions_json|TEXT|True|—|—|
|request_hash|TEXT|True|—|—|
|idempotency_key|TEXT|True|—|—|
|requested_by|TEXT|True|—|—|
|status|TEXT|True|—|—|
|created_at|TEXT|True|—|—|

### approvals

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|approval_id|TEXT|True|1|—|
|action_id|TEXT|True|—|—|
|request_hash|TEXT|True|—|—|
|decision|TEXT|True|—|—|
|reviewed_by|TEXT|False|—|—|
|reviewed_at|TEXT|False|—|—|
|expires_at|TEXT|False|—|—|
|comment|TEXT|False|—|—|

### audit_logs

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|audit_id|TEXT|True|1|—|
|actor_id|TEXT|True|—|—|
|actor_type|TEXT|True|—|—|
|operation|TEXT|True|—|—|
|target_id|TEXT|True|—|—|
|request_id|TEXT|True|—|—|
|details_json|TEXT|True|—|—|
|occurred_at|TEXT|True|—|—|

### business_commands

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|command_id|TEXT|True|1|—|
|kind|TEXT|True|—|—|
|payload_json|TEXT|True|—|—|
|status|TEXT|True|—|—|
|attempts|INTEGER|True|—|0|
|available_at|TEXT|True|—|—|
|claimed_at|TEXT|False|—|—|
|lease_owner|TEXT|False|—|—|
|last_error|TEXT|False|—|—|
|dedupe_key|TEXT|False|—|—|
|created_at|TEXT|True|—|—|

### claim_evidence

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|claim_id|TEXT|True|1|—|
|evidence_id|TEXT|True|2|—|

### dead_letter_jobs

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|dead_id|TEXT|True|1|—|
|queue_name|TEXT|True|—|—|
|original_id|TEXT|True|—|—|
|payload_json|TEXT|True|—|—|
|error|TEXT|True|—|—|
|failed_at|TEXT|True|—|—|

### evidence

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|evidence_id|TEXT|True|1|—|
|source_type|TEXT|True|—|—|
|source_system|TEXT|True|—|—|
|source_record_id|TEXT|True|—|—|
|source_version|TEXT|True|—|—|
|object_id|TEXT|False|—|—|
|content_json|TEXT|True|—|—|
|observed_at|TEXT|True|—|—|
|captured_at|TEXT|True|—|—|
|content_hash|TEXT|True|—|—|

### identity_mappings

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|mapping_id|TEXT|True|1|—|
|source_system|TEXT|True|—|—|
|source_entity_type|TEXT|True|—|—|
|source_record_id|TEXT|True|—|—|
|object_id|TEXT|True|—|—|
|mapping_status|TEXT|True|—|—|
|match_method|TEXT|True|—|—|
|evidence_json|TEXT|True|—|—|
|reviewed_by|TEXT|False|—|—|
|reviewed_at|TEXT|False|—|—|
|mapping_version|INTEGER|True|—|—|

### inbox_events

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|source_system|TEXT|True|1|—|
|event_id|TEXT|True|2|—|
|received_at|TEXT|True|—|—|
|processed_at|TEXT|True|—|—|

### incident_history

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|history_id|TEXT|True|1|—|
|incident_id|TEXT|True|—|—|
|from_status|TEXT|True|—|—|
|to_status|TEXT|True|—|—|
|reason|TEXT|True|—|—|
|operator_id|TEXT|True|—|—|
|occurred_at|TEXT|True|—|—|

### incident_objects

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|incident_id|TEXT|True|1|—|
|object_id|TEXT|True|2|—|
|relation_role|TEXT|True|3|—|

### incidents

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|incident_id|TEXT|True|1|—|
|rule_id|TEXT|True|—|—|
|subject_id|TEXT|True|—|—|
|business_episode_id|TEXT|False|—|—|
|incident_episode_id|TEXT|True|—|—|
|resolution_policy|TEXT|True|—|—|
|resolution_reason|TEXT|False|—|—|
|severity|TEXT|True|—|—|
|status|TEXT|True|—|—|
|first_seen_at|TEXT|True|—|—|
|last_seen_at|TEXT|True|—|—|
|occurrence_count|INTEGER|True|—|—|
|version|INTEGER|True|—|—|

### investigation_evidence

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|investigation_id|TEXT|True|1|—|
|evidence_id|TEXT|True|2|—|

### investigation_runs

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|run_id|TEXT|True|1|—|
|investigation_id|TEXT|True|—|—|
|status|TEXT|True|—|—|
|started_at|TEXT|True|—|—|
|finished_at|TEXT|False|—|—|
|error_code|TEXT|False|—|—|

### investigations

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|investigation_id|TEXT|True|1|—|
|incident_id|TEXT|True|—|—|
|thread_id|TEXT|True|—|—|
|mode|TEXT|True|—|—|
|status|TEXT|True|—|—|
|graph_version|TEXT|True|—|—|
|max_tool_calls|INTEGER|True|—|—|
|consumed_tool_calls|INTEGER|True|—|—|
|max_attempts|INTEGER|True|—|—|
|deadline_at|TEXT|True|—|—|
|created_by|TEXT|True|—|—|

### knowledge_chunks

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|chunk_id|TEXT|True|1|—|
|document_id|TEXT|True|—|—|
|chunk_index|INTEGER|True|—|—|
|content|TEXT|True|—|—|
|locator|TEXT|True|—|—|

### knowledge_documents

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|document_id|TEXT|True|1|—|
|title|TEXT|True|—|—|
|document_version|TEXT|True|—|—|
|scope_json|TEXT|True|—|—|
|content_hash|TEXT|True|—|—|
|storage_ref|TEXT|True|—|—|
|status|TEXT|True|—|—|

### model_calls

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|model_call_id|TEXT|True|1|—|
|run_id|TEXT|True|—|—|
|model_name|TEXT|True|—|—|
|input_tokens|INTEGER|False|—|—|
|output_tokens|INTEGER|False|—|—|
|duration_ms|INTEGER|False|—|—|
|status|TEXT|True|—|—|

### object_facts

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|fact_id|TEXT|True|1|—|
|object_id|TEXT|True|—|—|
|property_key|TEXT|True|—|—|
|value_json|TEXT|True|—|—|
|fact_kind|TEXT|True|—|—|
|source_system|TEXT|False|—|—|
|source_entity_type|TEXT|False|—|—|
|source_record_id|TEXT|False|—|—|
|source_version|INTEGER|False|—|—|
|mapping_version|INTEGER|False|—|—|
|derivation_version|TEXT|False|—|—|
|input_refs_json|TEXT|False|—|—|
|computed_at|TEXT|False|—|—|
|observed_at|TEXT|True|—|—|
|ingested_at|TEXT|True|—|—|
|quality|TEXT|True|—|—|

### object_links

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|link_id|TEXT|True|1|—|
|link_type|TEXT|True|—|—|
|source_object_id|TEXT|True|—|—|
|target_object_id|TEXT|True|—|—|
|source_system|TEXT|True|—|—|
|source_relation_ref|TEXT|True|—|—|
|properties_json|TEXT|True|—|—|
|valid_from|TEXT|True|—|—|
|valid_to|TEXT|False|—|—|
|revision|INTEGER|True|—|—|

### objects

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|object_id|TEXT|True|1|—|
|object_type|TEXT|True|—|—|
|display_name|TEXT|True|—|—|
|lifecycle|TEXT|True|—|—|
|projection_revision|INTEGER|True|—|—|
|schema_version|TEXT|True|—|—|
|updated_at|TEXT|True|—|—|

### processing_jobs

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|job_id|TEXT|True|1|—|
|kind|TEXT|True|—|—|
|payload_json|TEXT|True|—|—|
|status|TEXT|True|—|—|
|attempts|INTEGER|True|—|0|
|available_at|TEXT|True|—|—|
|claimed_at|TEXT|False|—|—|
|lease_owner|TEXT|False|—|—|
|last_error|TEXT|False|—|—|
|dedupe_key|TEXT|False|—|—|
|created_at|TEXT|True|—|—|

### report_claims

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|claim_id|TEXT|True|1|—|
|report_id|TEXT|True|—|—|
|claim_type|TEXT|True|—|—|
|statement|TEXT|True|—|—|
|verification_status|TEXT|True|—|—|

### reports

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|report_id|TEXT|True|1|—|
|investigation_id|TEXT|True|—|—|
|report_version|INTEGER|True|—|—|
|mode|TEXT|True|—|—|
|content_json|TEXT|True|—|—|
|created_at|TEXT|True|—|—|

### roles

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|role_id|TEXT|True|1|—|
|role_name|TEXT|True|—|—|

### rule_hits

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|hit_id|TEXT|True|1|—|
|scan_id|TEXT|True|—|—|
|rule_id|TEXT|True|—|—|
|rule_version|INTEGER|True|—|—|
|subject_id|TEXT|True|—|—|
|evidence_json|TEXT|True|—|—|
|outcome|TEXT|True|—|—|

### rule_versions

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|rule_id|TEXT|True|1|—|
|version|INTEGER|True|2|—|
|parameters_json|TEXT|True|—|—|
|logic_version|TEXT|True|—|—|
|created_by|TEXT|True|—|—|
|published_at|TEXT|True|—|—|

### rules

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|rule_id|TEXT|True|1|—|
|name|TEXT|True|—|—|
|category|TEXT|True|—|—|
|enabled|INTEGER|True|—|—|
|active_version|INTEGER|True|—|—|

### scan_runs

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|scan_id|TEXT|True|1|—|
|trigger_type|TEXT|True|—|—|
|status|TEXT|True|—|—|
|as_of|TEXT|True|—|—|
|started_at|TEXT|True|—|—|
|finished_at|TEXT|False|—|—|

### schema_versions

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|schema_version|TEXT|True|1|—|
|schema_json|TEXT|True|—|—|
|content_hash|TEXT|True|—|—|
|published_at|TEXT|True|—|—|

### source_sync_state

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|source_system|TEXT|True|1|—|
|entity_type|TEXT|True|2|—|
|watermark|TEXT|False|—|—|
|last_success_at|TEXT|False|—|—|
|sync_status|TEXT|True|—|—|
|availability|TEXT|True|—|—|

### tool_calls

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|call_id|TEXT|True|1|—|
|run_id|TEXT|True|—|—|
|tool_name|TEXT|True|—|—|
|arguments_json|TEXT|True|—|—|
|result_ref|TEXT|False|—|—|
|status|TEXT|True|—|—|
|duration_ms|INTEGER|False|—|—|
|error_code|TEXT|False|—|—|

### user_roles

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|user_id|TEXT|True|1|—|
|role_id|TEXT|True|2|—|

### users

|字段|类型|非空|PK 顺序|默认值|
|---|---|---|---|---|
|user_id|TEXT|True|1|—|
|username|TEXT|True|—|—|
|password_hash|TEXT|True|—|—|
|active|INTEGER|True|—|—|
