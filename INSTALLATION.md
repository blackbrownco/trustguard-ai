# TrustGuard AI - Installation and Testing Guide

## 🚀 Getting Started

### Prerequisites
Make sure you have the following installed:
- Node.js 16+ (https://nodejs.org/)
- npm (comes with Node.js)
- Git (optional, for cloning)

### Quick Setup

#### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Setup SQLite database (development)
./scripts/setup-db.sh sqlite
# On Windows: scripts\setup-db.bat sqlite

# Start backend server
npm run dev
```

The backend API will be available at: `http://localhost:3001`

#### 2. Frontend Setup

In a new terminal window:

```bash
# Navigate to project root
cd ..

# Install frontend dependencies
npm install

# Start frontend development server
npm run dev
```

The frontend will be available at: `http://localhost:5173`

## 🔧 Configuration

### Backend Configuration (.env)
```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration (SQLite for development)
DB_DIALECT=sqlite
DB_STORAGE=./database.sqlite

# CORS Configuration
CLIENT_URL=http://localhost:5173
```

### For Production (PostgreSQL)
```env
# Database Configuration
DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=trustguard
DB_USER=trustguard_user
DB_PASSWORD=your_password
```

## 🧪 Testing the API

### Using curl

```bash
# Test health endpoint
curl http://localhost:3001/health

# Get all vendors
curl http://localhost:3001/api/v1/vendors

# Get dashboard stats
curl http://localhost:3001/api/v1/dashboard/stats
```

### Using the Frontend

1. Visit `http://localhost:5173`
2. The dashboard should load data from the backend
3. Navigate to different pages to test API integration

## 📊 Sample Data

The database is pre-populated with sample data:

**Vendors:**
- CloudSecure Inc. (Low risk)
- DataFlow Systems (Medium risk)
- SecureHost Ltd. (High risk)
- PaymentPro (Low risk)
- LogiTech Solutions (Critical risk)
- AnalyticsPro (Medium risk)

**Questions:**
- 10 security questionnaire questions across 6 categories
- Various question types (boolean, single-choice, multiple-choice)

**Assessments:**
- Sample assessments with different statuses
- Pre-calculated risk scores

## 🔍 API Endpoints

### Health Check
- `GET /health` - Server status

### Vendors
- `GET /api/v1/vendors` - List all vendors
- `GET /api/v1/vendors/:id` - Get vendor by ID
- `POST /api/v1/vendors` - Create new vendor
- `PUT /api/v1/vendors/:id` - Update vendor
- `DELETE /api/v1/vendors/:id` - Delete vendor

### Assessments
- `GET /api/v1/assessments` - List all assessments
- `GET /api/v1/assessments/:id` - Get assessment by ID
- `GET /api/v1/assessments/vendor/:vendorId` - Get vendor assessments
- `POST /api/v1/assessments` - Create new assessment
- `PUT /api/v1/assessments/:id` - Update assessment
- `DELETE /api/v1/assessments/:id` - Delete assessment

### Questions
- `GET /api/v1/questions` - List all questions
- `GET /api/v1/questions/:id` - Get question by ID
- `POST /api/v1/questions` - Create new question
- `PUT /api/v1/questions/:id` - Update question
- `DELETE /api/v1/questions/:id` - Delete question

### Dashboard
- `GET /api/v1/dashboard/stats` - Get dashboard statistics

## 🛠️ Development Commands

### Backend
```bash
# Development with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test
```

### Frontend
```bash
# Development with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm test
```

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Kill process using port 3001
   # Linux/Mac:
   lsof -ti:3001 | xargs kill -9
   
   # Windows:
   netstat -ano | findstr :3001
   taskkill /PID <PID> /F
   ```

2. **Database connection errors**
   - Ensure `.env` file is properly configured
   - For SQLite: Check file permissions
   - For PostgreSQL: Ensure service is running

3. **CORS errors**
   - Verify `CLIENT_URL` in `.env` matches frontend URL
   - Check browser console for specific error messages

4. **API not responding**
   - Check if backend server is running
   - Verify port 3001 is accessible
   - Check server logs for errors

### Debugging Tips

1. **Check backend logs**
   ```bash
   # Look for error messages in terminal where backend is running
   ```

2. **Check browser console**
   - Open Developer Tools (F12)
   - Check Network tab for failed requests
   - Check Console tab for JavaScript errors

3. **Test API directly**
   ```bash
   curl http://localhost:3001/health
   ```

## 📚 API Documentation

Detailed API documentation is available in OpenAPI 3.0 format:
- **File**: `backend/swagger.yaml`
- **Interactive docs**: Coming soon with Swagger UI integration

## 🤝 Next Steps

1. **Explore the frontend** - Navigate through all pages
2. **Test CRUD operations** - Create, read, update, delete vendors and assessments
3. **Review the code** - Examine the backend controllers and frontend components
4. **Extend functionality** - Add new features or modify existing ones

## 🔒 Security Notes

This is a development setup. For production:
- Enable authentication/authorization
- Use HTTPS
- Configure proper rate limiting
- Set up database backups
- Review security headers
- Implement input validation

## 🆘 Need Help?

If you encounter issues:
1. Check the troubleshooting section above
2. Review server logs for error messages
3. Verify all prerequisites are installed
4. Ensure configuration files are correct