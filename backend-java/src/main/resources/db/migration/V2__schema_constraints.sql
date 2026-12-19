-- =============================================================================
-- V2__schema_constraints.sql
-- Align relational NOT NULL constraints with JPA entity definitions
-- =============================================================================

DELETE FROM learning_path_courses WHERE learning_path_id IS NULL OR course_id IS NULL;

ALTER TABLE learning_path_courses
    ALTER COLUMN learning_path_id SET NOT NULL,
    ALTER COLUMN course_id SET NOT NULL;

UPDATE audit_logs SET status = 'SUCCESS' WHERE status IS NULL;

ALTER TABLE audit_logs
    ALTER COLUMN status SET NOT NULL;
