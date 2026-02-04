# TrustGuard AI Backend API

RESTful API backend for the TrustGuard AI Third-Party Risk Management system.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- SQLite (for development) or PostgreSQL (for production)

### Installation

1. **Install dependencies:**
```bash
cd backend
npm install
```

2. **Configure environment:**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Setup database:**
```bash
# For SQLite (development)
./scripts/setup-db.sh sqlite

# For PostgreSQL (production)  
./scripts/setup-db.sh postgres
```

On Windows:
```cmd
scripts\setup-db.bat sqlite
```

4. **Start development server:**
```bash
npm run dev
```

The API will be available at `http://localhost:3001`

## 📁 Project Structure

```
backend/
├── src/
│   ├── controllers/     # Request handlers
│   ├── database/        # Database configuration
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   └── server.ts        # Main server file
├── database/            # Database schema and migrations
├── scripts/             # Setup and utility scripts
├── swagger.yaml         # API documentation
└── package.json         # Dependencies and scripts
```

## 🛠️ Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run migrate` - Run database migrations

## 📊 API Endpoints

### Base URL
`http://localhost:3001/api/v1`

### Vendors
- `GET /vendors` - Get all vendors
- `GET /vendors/:id` - Get vendor by ID
- `POST /vendors` - Create new vendor
- `PUT /vendors/:id` - Update vendor
- `DELETE /vendors/:id` - Delete vendor

### Assessments
- `GET /assessments` - Get all assessments
- `GET /assessments/:id` - Get assessment by ID
- `GET /assessments/vendor/:vendorId` - Get assessments by vendor
- `POST /assessments` - Create new assessment
- `PUT /assessments/:id` - Update assessment
- `DELETE /assessments/:id` - Delete assessment

### Questions
- `GET /questions` - Get all questions
- `GET /questions/:id` - Get question by ID
- `POST /questions` - Create new question
- `PUT /questions/:id` - Update question
- `DELETE /questions/:id` - Delete question

### Dashboard
- `GET /dashboard/stats` - Get dashboard statistics

## 📖 API Documentation

API documentation is available in OpenAPI 3.0 format:
- **Swagger YAML**: `swagger.yaml`
- **Interactive Docs**: Visit `/api-docs` when running the server

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `NODE_ENV` | Environment | `development` |
| `DB_DIALECT` | Database type | `sqlite` |
| `DB_STORAGE` | SQLite file path | `./database.sqlite` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Database name | `trustguard` |
| `DB_USER` | Database user | `trustguard_user` |
| `DB_PASSWORD` | Database password | - |
| `JWT_SECRET` | JWT secret key | - |
| `CLIENT_URL` | Frontend URL | `http://localhost:5173` |

## 🗄️ Database

### Supported Databases
- **SQLite** - For development and testing
- **PostgreSQL** - For production environments

### Schema Overview
- **vendors** - Vendor information and risk scores
- **questions** - Security questionnaire questions
- **assessments** - Vendor assessment responses and scores

## 🔒 Security Features

- Helmet.js for security headers
- CORS configuration
- Input validation
- Rate limiting (to be implemented)
- Authentication (to be implemented)

## 🧪 Testing

```bash
npm test
```

## 🚢 Deployment

### Production Build
```bash
npm run build
npm start
```

### Docker (Coming Soon)
Docker configuration will be added for containerized deployment.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

This project is licensed under the MIT License.