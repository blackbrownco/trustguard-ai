-- Permission Definitions
-- This file documents the available permissions in the system

/*
PERMISSIONS LIST:

USER MANAGEMENT:
- manage_users: Create, edit, delete users and assign roles

VENDOR MANAGEMENT:
- manage_vendors: Create, edit, delete vendors
- view_vendors: View vendor list and details

ASSESSMENT MANAGEMENT:
- manage_assessments: Create, edit, submit, review assessments
- view_assessments: View assessment list and details

REPORTING:
- view_reports: View dashboard statistics and reports
- export_reports: Export reports to PDF/CSV

SYSTEM SETTINGS:
- manage_settings: Configure system-wide settings
- view_audit_logs: View system audit logs

ROLE PERMISSION MAPPINGS:

ADMIN (role_admin):
- All permissions

ANALYST (role_analyst):
- manage_vendors
- manage_assessments
- view_reports
- view_audit_logs

VIEWER (role_viewer):
- view_reports

USER (role_user):
- view_reports (limited to own data)
*/

-- This is documentation only - no SQL execution needed