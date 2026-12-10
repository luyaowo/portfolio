-- studio.db only; source indexes are in source DDL
CREATE INDEX idx_links_source ON object_links(source_object_id,link_type);
CREATE INDEX idx_links_target ON object_links(target_object_id,link_type);
CREATE INDEX idx_objects_type ON objects(object_type);
CREATE INDEX idx_facts_source ON object_facts(source_system,source_entity_type,source_record_id);
CREATE INDEX idx_jobs_ready ON processing_jobs(status,available_at);
CREATE INDEX idx_commands_ready ON business_commands(status,available_at);
CREATE INDEX idx_incident_state ON incidents(status, severity);
CREATE INDEX idx_approval_action ON approvals(action_id);
CREATE INDEX idx_evidence_source ON evidence(source_system,source_record_id,source_version);
