# SMTP Email Integration Testing Guide

## 📧 Email System Setup and Testing

### 1. Backend Setup

First, install the new dependencies:

```bash
cd backend
npm install
```

### 2. Database Migration

Run the email configuration migration:

```bash
# For SQLite (development)
sqlite3 ./database.sqlite < database/migrations/003_email_config.sql

# Or run all migrations
./scripts/setup-db.sh sqlite
```

### 3. Start Backend Server

```bash
npm run dev
```

The backend should be running on `http://localhost:3001`

### 4. Test Email API Endpoints

#### Check Email Status
```bash
curl http://localhost:3001/api/v1/email/status
```

Expected response:
```json
{
  "configured": false,
  "active": false,
  "service": null,
  "from_email": null
}
```

#### Configure Email Settings (requires admin auth)
```bash
curl -X POST http://localhost:3001/api/v1/email/config \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -d '{
    "service": "gmail",
    "host": "smtp.gmail.com",
    "port": 587,
    "secure": false,
    "user": "your-email@gmail.com",
    "password": "your-app-password",
    "from_name": "TrustGuard AI",
    "from_email": "your-email@gmail.com"
  }'
```

#### Test Email Configuration
```bash
curl -X POST http://localhost:3001/api/v1/email/test \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -d '{"test_email": "test@example.com"}'
```

### 5. Frontend Testing

Start the frontend:

```bash
npm run dev
```

Visit `http://localhost:5173` and test:

1. **Email Settings Page**: Navigate to `/email-settings`
   - Configure Gmail SMTP settings
   - Test email functionality
   - Verify configuration status

2. **Vendor Profile Page**:
   - Visit any vendor profile
   - Click "Send Questionnaire" button
   - Verify real email is sent (not simulated)

3. **Vendor List Page**:
   - Check vendor dropdown menus
   - Verify "Send Questionnaire" option works

### 6. Gmail Configuration (Recommended)

For Gmail setup:

1. **Enable 2-Factor Authentication** on your Google account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate new app password for "Mail"
3. **Use App Password** in the configuration (not your regular password)

### 7. Configuration Examples

#### Gmail Settings
```
Service: Gmail
Host: smtp.gmail.com
Port: 587
Security: STARTTLS (secure: false)
Username: your-email@gmail.com
Password: your-16-character-app-password
From Name: TrustGuard AI
From Email: your-email@gmail.com
```

#### Outlook Settings
```
Service: Outlook
Host: smtp-mail.outlook.com
Port: 587
Security: STARTTLS
Username: your-email@outlook.com
Password: your-password
From Name: TrustGuard AI
From Email: your-email@outlook.com
```

#### Custom SMTP
```
Service: Custom
Host: your-smtp-server.com
Port: 587 or 465
Security: SSL/TLS or STARTTLS
Username: your-username
Password: your-password
From Name: TrustGuard AI
From Email: noreply@yourdomain.com
```

### 8. Common Test Scenarios

1. **Configuration Flow**:
   - Navigate to Email Settings
   - Enter Gmail credentials
   - Save configuration
   - Send test email
   - Verify receipt

2. **Vendor Invitation**:
   - Go to vendor profile
   - Click "Send Questionnaire"
   - Check vendor's email inbox
   - Verify professional email template

3. **Bulk Email Sending**:
   - Select multiple vendors
   - Send bulk questionnaires
   - Monitor delivery status

4. **Error Handling**:
   - Test with invalid credentials
   - Test with invalid email addresses
   - Test network connectivity issues

### 9. Troubleshooting

**Common Issues:**

1. **Authentication Failed**:
   - Check username/password
   - For Gmail, ensure using App Password
   - Verify 2FA is enabled for App Passwords

2. **Connection Timeout**:
   - Check firewall settings
   - Verify SMTP host and port
   - Test network connectivity

3. **Email Not Received**:
   - Check spam/junk folder
   - Verify recipient email address
   - Check email service logs

4. **Permission Denied**:
   - Ensure user has `manage_settings` permission
   - Verify authentication token is valid
   - Check RBAC configuration

**Debug Commands:**

```bash
# Check backend logs
tail -f backend/logs/combined.log

# Test database email config
sqlite3 ./database.sqlite "SELECT service, host, port, user, is_active FROM email_configs;"

# Test SMTP connection manually
telnet smtp.gmail.com 587
```

### 10. Security Best Practices

- **Never store passwords in plain text** in logs or responses
- **Use environment variables** for sensitive configuration
- **Implement rate limiting** for email sending
- **Validate email addresses** before sending
- **Use App Passwords** instead of regular passwords
- **Encrypt database** containing email credentials

## ✅ Success Criteria

- [ ] Email configuration page loads and saves settings
- [ ] Test emails send successfully
- [ ] Vendor questionnaire emails deliver properly
- [ ] Professional email templates render correctly
- [ ] Error handling works for invalid configurations
- [ ] RBAC permissions protect email settings
- [ ] Bulk email sending functions correctly
- [ ] Email service status displays accurately

The email system is now ready for production use with secure SMTP configuration and professional email templates!