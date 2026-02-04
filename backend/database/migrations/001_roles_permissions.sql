-- Roles and Permissions Migration
-- This script creates the initial roles and permissions for the TrustGuard AI system

-- Insert default roles
INSERT INTO roles (id, name, description, permissions, created_at, updated_at) VALUES
('role_admin', 'admin', 'Administrator with full system access', '["manage_users","manage_vendors","manage_assessments","view_reports","manage_settings"]', datetime('now'), datetime('now')),
('role_analyst', 'analyst', 'Security analyst with assessment and reporting capabilities', '["manage_vendors","manage_assessments","view_reports"]', datetime('now'), datetime('now')),
('role_viewer', 'viewer', 'Read-only access to view reports and assessments', '["view_reports"]', datetime('now'), datetime('now')),
('role_user', 'user', 'Standard user with basic access', '["view_reports"]', datetime('now'), datetime('now'))
ON CONFLICT(name) DO NOTHING;

-- Insert default admin user (password: admin123)
-- Note: In production, you should change this password immediately
INSERT INTO users (id, email, password, first_name, last_name, role_id, is_active, created_at, updated_at) VALUES
('user_admin', 'admin@trustguard.ai', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', 'Admin', 'User', 'role_admin', 1, datetime('now'), datetime('now'))
ON CONFLICT(email) DO NOTHING;

-- PostgreSQL version (uncomment for PostgreSQL)
/*
INSERT INTO roles (id, name, description, permissions, created_at, updated_at) VALUES
('role_admin', 'admin', 'Administrator with full system access', '["manage_users","manage_vendors","manage_assessments","view_reports","manage_settings"]', NOW(), NOW()),
('role_analyst', 'analyst', 'Security analyst with assessment and reporting capabilities', '["manage_vendors","manage_assessments","view_reports"]', NOW(), NOW()),
('role_viewer', 'viewer', 'Read-only access to view reports and assessments', '["view_reports"]', NOW(), NOW()),
('role_user', 'user', 'Standard user with basic access', '["view_reports"]', NOW(), NOW())
ON CONFLICT (name) DO NOTHING;

INSERT INTO users (id, email, password, first_name, last_name, role_id, is_active, created_at, updated_at) VALUES
('user_admin', 'admin@trustguard.ai', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', 'Admin', 'User', 'role_admin', true, NOW(), NOW())
ON CONFLICT (email) DO NOTHING;
*/