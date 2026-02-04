-- Email Configuration Migration
-- This script creates the email configuration table for SMTP settings

-- Create email_configs table
CREATE TABLE email_configs (
    id TEXT PRIMARY KEY,
    service TEXT NOT NULL DEFAULT 'gmail',
    host TEXT NOT NULL DEFAULT 'smtp.gmail.com',
    port INTEGER NOT NULL DEFAULT 587,
    secure BOOLEAN NOT NULL DEFAULT 0,
    user TEXT NOT NULL,
    password TEXT NOT NULL,
    from_name TEXT NOT NULL DEFAULT 'TrustGuard AI',
    from_email TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create index for active config
CREATE INDEX idx_email_configs_active ON email_configs(is_active);

-- Insert default Gmail configuration (inactive by default)
-- Users need to configure this with their own credentials
INSERT INTO email_configs (id, service, host, port, secure, user, password, from_name, from_email, is_active) VALUES
('email_config_default', 'gmail', 'smtp.gmail.com', 587, 0, '', '', 'TrustGuard AI', '', 0);

-- PostgreSQL version (uncomment for PostgreSQL)
/*
CREATE TABLE email_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service VARCHAR(50) NOT NULL DEFAULT 'gmail',
    host VARCHAR(255) NOT NULL DEFAULT 'smtp.gmail.com',
    port INTEGER NOT NULL DEFAULT 587,
    secure BOOLEAN NOT NULL DEFAULT FALSE,
    user VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    from_name VARCHAR(255) NOT NULL DEFAULT 'TrustGuard AI',
    from_email VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_email_configs_active ON email_configs(is_active);

INSERT INTO email_configs (id, service, host, port, secure, user, password, from_name, from_email, is_active) VALUES
(gen_random_uuid(), 'gmail', 'smtp.gmail.com', 587, FALSE, '', '', 'TrustGuard AI', '', FALSE);
*/