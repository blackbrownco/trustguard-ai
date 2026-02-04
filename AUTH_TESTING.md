# Authentication and RBAC Testing Guide

## 🧪 Testing Authentication System

### 1. Backend Setup

First, ensure the backend dependencies are installed:

```bash
cd backend
npm install
```

### 2. Database Setup

Run the database migrations:

```bash
# For SQLite (development)
./scripts/setup-db.sh sqlite

# Or manually execute the migration files:
sqlite3 ./database.sqlite < database/migrations/001_roles_permissions.sql
sqlite3 ./database.sqlite < database/migrations/002_user_references.sql
```

### 3. Start Backend Server

```bash
npm run dev
```

The backend should be running on `http://localhost:3001`

### 4. Test Authentication Endpoints

#### Test Registration
```bash
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

#### Test Login
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@trustguard.ai",
    "password": "admin123"
  }'
```

Expected response:
```json
{
  "message": "Login successful",
  "user": {
    "id": "user_admin",
    "email": "admin@trustguard.ai",
    "firstName": "Admin",
    "lastName": "User",
    "fullName": "Admin User",
    "roleId": "role_admin",
    "roleName": "admin",
    "isActive": true
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Test Protected Route (with token)
```bash
curl -X GET http://localhost:3001/api/v1/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### 5. Frontend Testing

Start the frontend:

```bash
npm run dev
```

Visit `http://localhost:5173` and test:

1. **Login Page**: Navigate to `/login`
   - Test with admin credentials: `admin@trustguard.ai` / `admin123`
   - Test with invalid credentials to see error handling

2. **Registration Page**: Navigate to `/register`
   - Create a new user account
   - Verify automatic login after registration

3. **Protected Routes**: 
   - Try accessing `/vendors` without login (should redirect to login)
   - After login, verify navigation works correctly

4. **User Menu**:
   - Click avatar in top-right corner
   - Verify user info displays correctly
   - Test logout functionality

### 6. RBAC Testing

Test different user roles and permissions:

#### Admin User (Full Access)
- Email: `admin@trustguard.ai`
- Password: `admin123`
- Should have access to all features

#### Test Permission Hooks (Frontend)
In any component, use the permission hook:
```typescript
import { usePermission } from '@/contexts/AuthContext';

const canManageVendors = usePermission('manage_vendors');
const canViewReports = usePermission('view_reports');
```

### 7. Common Test Scenarios

1. **Session Expiration**: 
   - Login and wait for token to expire
   - Try accessing protected routes
   - Should redirect to login

2. **Concurrent Sessions**:
   - Login from two different browsers
   - Verify both sessions work independently

3. **Password Change**:
   - Login and go to profile settings
   - Change password
   - Logout and login with new password

4. **Role-based Access**:
   - Create users with different roles
   - Test access restrictions based on role

### 8. Troubleshooting

**Common Issues:**

1. **CORS Errors**: Ensure backend `.env` has correct `CLIENT_URL`
2. **Database Connection**: Check if SQLite file exists and is writable
3. **JWT Secret**: Ensure `JWT_SECRET` is set in backend `.env`
4. **Port Conflicts**: Make sure ports 3001 (backend) and 5173 (frontend) are free

**Debug Commands:**

```bash
# Check backend health
curl http://localhost:3001/health

# Check database tables
sqlite3 ./database.sqlite ".tables"

# View roles
sqlite3 ./database.sqlite "SELECT * FROM roles;"

# View users
sqlite3 ./database.sqlite "SELECT id, email, role_id, is_active FROM users;"
```

## ✅ Success Criteria

- [ ] User can register new accounts
- [ ] User can login with valid credentials
- [ ] Invalid credentials show proper error messages
- [ ] Protected routes redirect unauthenticated users
- [ ] Authenticated users can access protected routes
- [ ] User menu shows correct user information
- [ ] Logout works and clears session
- [ ] Token refresh/expiry handled gracefully
- [ ] Different roles have appropriate permissions
- [ ] RBAC middleware protects API endpoints