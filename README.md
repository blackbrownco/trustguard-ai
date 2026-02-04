# TrustGuard AI - Third-Party Risk Management Platform

A comprehensive AI-powered Third-Party Risk Management (TPRM) application for assessing and managing vendor security risks.

## 🌟 Features

### Core Features
- **Vendor Management** - Complete vendor lifecycle management with risk scoring
- **Risk Assessments** - Automated security assessments with customizable questionnaires
- **AI Assistant** - Intelligent AI-powered risk analysis (OpenAI/Qwen integration)
- **Dashboard & Analytics** - Real-time insights and risk metrics visualization
- **Comprehensive Reporting** - Advanced reporting with data export (CSV/JSON)
- **Email Notifications** - SMTP-based email system for alerts and reports

### Advanced Capabilities
- **JWT Authentication & RBAC** - Secure role-based access control
- **CSV Import/Export** - Bulk questionnaire import with standardized templates
- **Multi-Database Support** - SQLite (dev) and PostgreSQL (production)
- **Health Monitoring** - Automatic health checks and system monitoring
- **Automated Backups** - Daily database backups with 7-day retention
- **Docker Deployment** - Production-ready containerization with Caddy reverse proxy

## 🏗️ Architecture

### Frontend
- **React 18** with TypeScript
- **Vite** for blazing-fast development
- **shadcn/ui** component library
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Query** for data fetching
- **Recharts** for data visualization

### Backend
- **Express.js** REST API with TypeScript
- **Sequelize ORM** for database management
- **JWT** authentication
- **Winston** for logging
- **Helmet** for security
- **OpenAI/Qwen** AI integration
- **Nodemailer** for email services

### Infrastructure
- **Docker & Docker Compose** for containerization
- **Caddy** reverse proxy with automatic HTTPS
- **SQLite/PostgreSQL** database
- **Health monitoring** and auto-recovery
- **Automated backup** system

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Docker and Docker Compose (for containerized deployment)

### Option 1: Docker Deployment (Recommended)

```bash
# Clone the repository
git clone <YOUR_GIT_URL>
cd trustguard-ai

# Copy environment template
cp .env.docker .env

# Edit .env and set your JWT_SECRET and other configurations
nano .env

# Start all services with Docker
docker-compose up -d

# Access the application
# Frontend: http://localhost
# Backend API: http://localhost:3001 (internal)
```

### Option 2: Local Development

#### Frontend Setup
```bash
# Install frontend dependencies
npm install

# Start development server
npm run dev
# Access at http://localhost:5173
```

#### Backend Setup
```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Initialize database
npm run migrate

# Start backend server
npm run dev
# API runs at http://localhost:3001
```

## 🐳 Docker Deployment Modes

### Production Mode (Default)
```bash
docker-compose up -d
```

### Development Mode (with hot reload)
```bash
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up
```

### Test Mode
```bash
docker-compose -f docker-compose.yml -f docker-compose.test.yml up --abort-on-container-exit
```

See [DOCKER_GUIDE.md](DOCKER_GUIDE.md) for comprehensive Docker documentation.

## ⚙️ Configuration

### Environment Variables

Create `.env` file in project root:

```env
# Mode
NODE_ENV=production

# Ports
FRONTEND_PORT=80
FRONTEND_HTTPS_PORT=443

# JWT (REQUIRED)
JWT_SECRET=your_secure_random_jwt_secret
JWT_EXPIRES_IN=24h

# Database
DB_DIALECT=sqlite  # or postgres

# Optional: AI Services
OPENAI_API_KEY=sk-your-key
QWEN_API_KEY=your-key
QWEN_MODEL=qwen-plus

# Optional: Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

## 📊 Features in Detail

### 1. Vendor Management
- Add, edit, and delete vendors
- Track vendor status and categories
- Calculate risk scores automatically
- Industry and location tracking

### 2. Risk Assessments
- Customizable security questionnaires
- Multiple question types (boolean, single-choice, multiple-choice, text)
- Automated risk scoring based on responses
- Assessment history and comparison

### 3. AI Assistant
- AI-powered risk analysis and recommendations
- Support for OpenAI GPT models
- Support for Qwen (free alternative)
- Context-aware security insights

### 4. Reporting & Analytics
- Comprehensive risk distribution reports
- Trend analysis over time
- Export data in CSV or JSON format
- Customizable date ranges and filters

### 5. CSV Import/Export
- Bulk import questionnaires from CSV
- Standardized template download
- Row-by-row validation
- Error reporting and success statistics

### 6. Health Monitoring
- Continuous health checks (60-second intervals)
- Backend and frontend monitoring
- Automatic service recovery
- Real-time health status logging

### 7. Automated Backups
- Daily automatic database backups
- 7-day backup retention
- Manual backup/restore scripts
- Backup integrity verification

## 🛠️ Technology Stack

| Category | Technologies |
|----------|-------------|
| **Frontend** | React 18, TypeScript, Vite, shadcn/ui, Tailwind CSS |
| **Backend** | Express.js, TypeScript, Sequelize ORM |
| **Database** | SQLite (dev), PostgreSQL (production) |
| **Authentication** | JWT, bcrypt |
| **AI/ML** | OpenAI API, Qwen API |
| **Email** | Nodemailer, SMTP |
| **Reverse Proxy** | Caddy 2 |
| **Containerization** | Docker, Docker Compose |
| **Monitoring** | Custom health checks, Winston logging |
| **Testing** | Vitest, Jest |

## 📁 Project Structure

```
trusguard-ai/
├── src/                    # Frontend source code
│   ├── components/        # React components
│   ├── pages/            # Page components
│   ├── lib/              # API clients and utilities
│   ├── types/            # TypeScript type definitions
│   └── contexts/         # React contexts
├── backend/               # Backend source code
│   ├── src/
│   │   ├── controllers/  # Request handlers
│   │   ├── models/       # Database models
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   └── utils/        # Utilities
│   └── database/         # Database schema
├── scripts/              # Utility scripts
├── Dockerfile            # Frontend container
├── Caddyfile            # Caddy configuration
├── docker-compose.yml   # Docker orchestration
└── .env.docker          # Environment template
```

## 🔐 Security Features

- JWT-based authentication
- Role-Based Access Control (RBAC)
- Password hashing with bcrypt
- Helmet.js security headers
- CORS configuration
- Input validation
- SQL injection prevention (Sequelize ORM)
- XSS protection
- Rate limiting ready

## 📖 API Documentation

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/me` - Get current user

### Vendors
- `GET /api/v1/vendors` - List all vendors
- `POST /api/v1/vendors` - Create vendor
- `GET /api/v1/vendors/:id` - Get vendor details
- `PUT /api/v1/vendors/:id` - Update vendor
- `DELETE /api/v1/vendors/:id` - Delete vendor

### Assessments
- `GET /api/v1/assessments` - List assessments
- `POST /api/v1/assessments` - Create assessment
- `GET /api/v1/assessments/:id` - Get assessment
- `PUT /api/v1/assessments/:id` - Update assessment

### Reports
- `POST /api/v1/reports/comprehensive` - Generate report
- `POST /api/v1/reports/export` - Export data
- `POST /api/v1/reports/import/questions` - Import CSV
- `GET /api/v1/reports/template/:type` - Download template

### AI Assistant
- `POST /api/v1/ai/analyze` - AI risk analysis
- `GET /api/v1/ai/config` - Get AI configuration

### Health
- `GET /health` - Application health
- `GET /api/v1/health` - API health check

See [backend/swagger.yaml](backend/swagger.yaml) for complete API documentation.

## 🧪 Testing

```bash
# Frontend tests
npm run test

# Backend tests
cd backend
npm run test

# Run tests in Docker
docker-compose -f docker-compose.yml -f docker-compose.test.yml up
```

## 📦 Database Backup & Restore

### Automatic Backups
Backups run daily at midnight and retain 7 days of history.

### Manual Backup
```bash
# Windows
.\scripts\backup.bat

# Linux/Mac
./scripts/backup.sh
```

### Restore from Backup
```bash
# Windows
.\scripts\restore.bat database_20260203_120000.sqlite

# Linux/Mac
./scripts/restore.sh database_20260203_120000.sqlite
```

## 🔧 Development

### Frontend Development
```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

### Backend Development
```bash
cd backend
npm run dev      # Start with hot reload
npm run build    # Compile TypeScript
npm start        # Start production server
npm run migrate  # Run migrations
```

## 🚢 Production Deployment

### Using Docker (Recommended)

1. **Clone and configure**
   ```bash
   git clone <YOUR_REPO_URL>
   cd trustguard-ai
   cp .env.docker .env
   # Edit .env with production values
   ```

2. **Configure PostgreSQL** (optional but recommended)
   - Uncomment PostgreSQL service in `docker-compose.yml`
   - Set `DB_DIALECT=postgres` in `.env`

3. **Configure domain and HTTPS**
   - Edit `Caddyfile` with your domain
   - Caddy will automatically handle SSL certificates

4. **Deploy**
   ```bash
   docker-compose up -d
   ```

### Manual Deployment

See [backend/README.md](backend/README.md) for detailed backend deployment instructions.

## 🐛 Troubleshooting

### Common Issues

**Port already in use**
```bash
# Change ports in .env
FRONTEND_PORT=8080
```

**Database connection errors**
```bash
# Reset database
docker-compose down -v
docker-compose up -d
```

**Health check failures**
```bash
# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

See [DOCKER_GUIDE.md](DOCKER_GUIDE.md) for comprehensive troubleshooting.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with [Lovable](https://lovable.dev)
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Icons from [Lucide](https://lucide.dev)

## 📞 Support

For issues and questions:
- Check [DOCKER_GUIDE.md](DOCKER_GUIDE.md) for deployment help
- Check [backend/README.md](backend/README.md) for API documentation
- Open an issue on GitHub

---

**Built with ❤️ for Third-Party Risk Management**
