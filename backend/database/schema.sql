-- TrustGuard AI Database Schema
-- SQLite version for development

-- Drop existing tables if they exist
DROP TABLE IF EXISTS assessments;
DROP TABLE IF EXISTS questions;
DROP TABLE IF EXISTS vendors;

-- Create vendors table
CREATE TABLE vendors (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    risk_score INTEGER NOT NULL DEFAULT 50,
    risk_level TEXT NOT NULL DEFAULT 'medium',
    last_assessment DATE NOT NULL,
    contact_email TEXT NOT NULL,
    industry TEXT NOT NULL,
    contact_person TEXT,
    contact_phone TEXT,
    address_street TEXT,
    address_city TEXT,
    address_state TEXT,
    address_country TEXT,
    address_postal_code TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create questions table
CREATE TABLE questions (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    question TEXT NOT NULL,
    type TEXT NOT NULL,
    options TEXT,
    weight INTEGER NOT NULL DEFAULT 1,
    risk_impact TEXT NOT NULL DEFAULT 'medium',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create assessments table
CREATE TABLE assessments (
    id TEXT PRIMARY KEY,
    vendor_id TEXT NOT NULL,
    vendor_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'not-started',
    responses TEXT NOT NULL DEFAULT '[]',
    overall_score INTEGER NOT NULL DEFAULT 0,
    risk_level TEXT NOT NULL DEFAULT 'medium',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_at DATETIME,
    reviewed_at DATETIME,
    ai_summary TEXT,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_id) REFERENCES vendors (id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_vendors_status ON vendors(status);
CREATE INDEX idx_vendors_risk_level ON vendors(risk_level);
CREATE INDEX idx_vendors_category ON vendors(category);
CREATE INDEX idx_assessments_vendor_id ON assessments(vendor_id);
CREATE INDEX idx_assessments_status ON assessments(status);
CREATE INDEX idx_questions_category ON questions(category);

-- Insert sample data
INSERT INTO vendors (id, name, category, status, risk_score, risk_level, last_assessment, contact_email, industry) VALUES
('vendor_1', 'CloudSecure Inc.', 'Cloud Services', 'approved', 25, 'low', '2024-01-15', 'security@cloudsecure.com', 'Technology'),
('vendor_2', 'DataFlow Systems', 'Data Processing', 'in-review', 58, 'medium', '2024-01-20', 'compliance@dataflow.io', 'Financial Services'),
('vendor_3', 'SecureHost Ltd.', 'Infrastructure', 'pending', 78, 'high', '2024-01-10', 'admin@securehost.net', 'Hosting'),
('vendor_4', 'PaymentPro', 'Payment Processing', 'approved', 15, 'low', '2024-01-18', 'security@paymentpro.com', 'Financial Services'),
('vendor_5', 'LogiTech Solutions', 'Software Development', 'rejected', 92, 'critical', '2024-01-05', 'info@logitech-sol.com', 'Technology'),
('vendor_6', 'AnalyticsPro', 'Analytics', 'in-review', 45, 'medium', '2024-01-22', 'support@analyticspro.io', 'Marketing');

INSERT INTO questions (id, category, question, type, weight, risk_impact) VALUES
('q1', 'Data Protection', 'Does your organization encrypt data at rest?', 'boolean', 10, 'high'),
('q2', 'Data Protection', 'What encryption standards do you use for data in transit?', 'single-choice', 10, 'high'),
('q3', 'Access Control', 'Do you implement multi-factor authentication (MFA)?', 'boolean', 8, 'high'),
('q4', 'Access Control', 'How often do you review user access privileges?', 'single-choice', 6, 'medium'),
('q5', 'Incident Response', 'Do you have a documented incident response plan?', 'boolean', 8, 'high'),
('q6', 'Incident Response', 'What is your average incident response time?', 'single-choice', 7, 'medium'),
('q7', 'Compliance', 'Which compliance certifications does your organization hold?', 'multiple-choice', 9, 'high'),
('q8', 'Security Operations', 'Do you conduct regular penetration testing?', 'boolean', 7, 'medium'),
('q9', 'Security Operations', 'How frequently do you perform vulnerability assessments?', 'single-choice', 7, 'medium'),
('q10', 'Business Continuity', 'What is your Recovery Time Objective (RTO)?', 'single-choice', 6, 'medium');

-- Update questions with options
UPDATE questions SET options = '["TLS 1.3","TLS 1.2","TLS 1.1 or lower","No encryption"]' WHERE id = 'q2';
UPDATE questions SET options = '["Monthly","Quarterly","Annually","Never"]' WHERE id = 'q4';
UPDATE questions SET options = '["Under 1 hour","1-4 hours","4-24 hours","Over 24 hours"]' WHERE id = 'q6';
UPDATE questions SET options = '["SOC 2","ISO 27001","GDPR","HIPAA","PCI DSS","None"]' WHERE id = 'q7';
UPDATE questions SET options = '["Weekly","Monthly","Quarterly","Annually","Never"]' WHERE id = 'q9';
UPDATE questions SET options = '["Under 1 hour","1-4 hours","4-24 hours","Over 24 hours"]' WHERE id = 'q10';

INSERT INTO assessments (id, vendor_id, vendor_name, status, overall_score, risk_level, created_at, submitted_at, reviewed_at, ai_summary) VALUES
('a1', 'vendor_1', 'CloudSecure Inc.', 'reviewed', 25, 'low', '2024-01-10', '2024-01-12', '2024-01-15', 'Strong security posture with comprehensive encryption and access controls. Recommend continued monitoring.'),
('a2', 'vendor_2', 'DataFlow Systems', 'submitted', 58, 'medium', '2024-01-15', '2024-01-20', NULL, 'Moderate risk identified in incident response procedures. Recommend requesting improvement plan.'),
('a3', 'vendor_3', 'SecureHost Ltd.', 'in-progress', 0, 'medium', '2024-01-18', NULL, NULL, NULL);