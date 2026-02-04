# TrustGuard AI - Docker Deployment Guide

Complete guide for running TrustGuard AI with Docker, including production, development, and test modes.

## 🚀 Quick Start

### Production Mode (Default)

```bash
# 1. Copy environment template
copy .env.docker .env

# 2. Edit .env and set your JWT_SECRET

# 3. Start all services
docker-compose up -d

# 4. Access the application
# Frontend: http://localhost
# Backend API: http://backend:3001 (internal)
```

### Development Mode

```bash
# Start with hot reload and debugging
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up

# Access:
# Frontend: http://localhost:5173 (Vite dev server)
# Backend: http://localhost:3001 (direct access)
```

### Test Mode

```bash
# Run tests in containers
docker-compose -f docker-compose.yml -f docker-compose.test.yml up --abort-on-container-exit
```

---

## 📦 Architecture

### Services

1. **Backend** - Express.js API (Node.js 18)
2. **Frontend** - React SPA served by Caddy
3. **Health Monitor** - Continuous health checks (60s intervals)
4. **Backup** - Automatic daily database backups

### Volumes

- `backend-data` - SQLite database persistence
- `backup-data` - Database backup storage (7-day retention)
- `caddy-data` - Caddy certificates and data
- `caddy-config` - Caddy configuration
- `caddy-logs` - Caddy access logs

---

## 🔧 Configuration

### Environment Variables (.env)

```env
# Mode
NODE_ENV=production          # production | development | test

# Ports
FRONTEND_PORT=80            # Frontend HTTP port
FRONTEND_HTTPS_PORT=443     # Frontend HTTPS port (for production)

# JWT (REQUIRED)
JWT_SECRET=your_secure_secret_key_change_this
JWT_EXPIRES_IN=24h

# Database
DB_DIALECT=sqlite           # sqlite | postgres

# Client URL
CLIENT_URL=http://localhost:80

# Logging
LOG_LEVEL=info              # error | warn | info | debug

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

---

## 🏥 Health Monitoring

### Built-in Health Checks

All services include Docker health checks:

```bash
# Check service health status
docker-compose ps

# View health check logs
docker-compose logs health-monitor

# Manual health check
curl http://localhost/health          # Frontend
curl http://localhost/api/v1/health   # Backend (via Caddy)
```

### Health Monitor Service

Runs continuous checks every 60 seconds and logs status:

```bash
# View real-time health monitoring
docker-compose logs -f health-monitor
```

---

## 💾 Backup & Restore

### Automatic Backups

- Runs daily at midnight
- Keeps last 7 days of backups
- Stored in `backup-data` volume

```bash
# View backup logs
docker-compose logs backup

# List all backups
docker run --rm -v trustguard-ai-main_backup-data:/backup alpine:latest ls -lh /backup
```

### Manual Backup

**Linux/Mac:**
```bash
chmod +x scripts/backup.sh
./scripts/backup.sh
```

**Windows:**
```powershell
.\scripts\backup.bat
```

### Restore from Backup

**Linux/Mac:**
```bash
chmod +x scripts/restore.sh
./scripts/restore.sh database_20260203_120000.sqlite
```

**Windows:**
```powershell
.\scripts\restore.bat database_20260203_120000.sqlite
```

---

## 🔄 Common Operations

### Start Services

```bash
# Start in background
docker-compose up -d

# Start with logs
docker-compose up

# Start specific service
docker-compose up -d backend
```

### Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (⚠️ deletes data!)
docker-compose down -v
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f health-monitor

# Last 100 lines
docker-compose logs --tail=100 backend
```

### Restart Services

```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Update Services

```bash
# Rebuild and restart
docker-compose up -d --build

# Rebuild specific service
docker-compose build backend
docker-compose up -d backend
```

### Execute Commands in Containers

```bash
# Backend shell
docker-compose exec backend sh

# Frontend shell
docker-compose exec frontend sh

# Run backend migrations
docker-compose exec backend npm run migrate
```

---

## 🌐 Caddy Reverse Proxy

### Features

✅ Automatic HTTPS with Let's Encrypt (when domain configured)
✅ HTTP/2 support
✅ Gzip compression
✅ Security headers
✅ Health-aware load balancing
✅ Automatic failover
✅ Access logging

### Configuration

Edit `Caddyfile` for custom configuration:

```caddyfile
# Production with domain
yourdomain.com {
    encode gzip
    reverse_proxy backend:3001 {
        health_uri /api/v1/health
        health_interval 30s
    }
    # ... rest of config
}
```

### View Caddy Logs

```bash
# Access logs
docker-compose exec frontend cat /var/log/caddy/access.log

# Caddy container logs
docker-compose logs -f frontend
```

---

## 🧪 Development Mode

### Features

- Hot reload for both frontend and backend
- Source code mounted as volumes
- Debug logging enabled
- Direct port access for debugging
- Health monitor and backup disabled

### Usage

```bash
# Start development environment
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up

# Rebuild and start
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

### Access Points

- Frontend: http://localhost:5173 (Vite dev server)
- Backend: http://localhost:3001 (direct access)

---

## 🧪 Test Mode

### Features

- In-memory database
- Tests run automatically
- Production services disabled
- Isolated test environment

### Usage

```bash
# Run all tests
docker-compose -f docker-compose.yml -f docker-compose.test.yml up --abort-on-container-exit

# Run specific test service
docker-compose -f docker-compose.yml -f docker-compose.test.yml run backend-test
docker-compose -f docker-compose.yml -f docker-compose.test.yml run frontend-test
```

---

## 🗄️ PostgreSQL Setup (Optional)

### Enable PostgreSQL

1. Edit `docker-compose.yml` and uncomment the `postgres` service
2. Update `.env`:

```env
DB_DIALECT=postgres
DB_USER=trustguard_user
DB_PASSWORD=your_secure_password
DB_NAME=trustguard
```

3. Update backend environment in docker-compose.yml:

```yaml
backend:
  environment:
    - DB_DIALECT=postgres
    - DB_HOST=postgres
    - DB_PORT=5432
    - DB_NAME=${DB_NAME}
    - DB_USER=${DB_USER}
    - DB_PASSWORD=${DB_PASSWORD}
```

4. Restart services:

```bash
docker-compose up -d
```

---

## 🔒 Production Checklist

- [ ] Set strong `JWT_SECRET` in `.env`
- [ ] Configure domain in `Caddyfile` for HTTPS
- [ ] Enable PostgreSQL for production
- [ ] Set `NODE_ENV=production`
- [ ] Configure backup retention policy
- [ ] Set up external monitoring
- [ ] Configure firewall rules
- [ ] Enable log rotation
- [ ] Set resource limits (CPU/memory)
- [ ] Configure backup offsite sync
- [ ] Test restore procedures
- [ ] Set up SSL certificates
- [ ] Configure CDN (optional)

---

## 📊 Monitoring & Maintenance

### Check Service Status

```bash
# Service health
docker-compose ps

# Resource usage
docker stats

# Disk usage
docker system df
```

### Cleanup

```bash
# Remove unused images
docker image prune -a

# Remove unused volumes (⚠️ careful!)
docker volume prune

# Complete cleanup
docker system prune -a --volumes
```

---

## 🐛 Troubleshooting

### Services Won't Start

```bash
# Check logs
docker-compose logs

# Check specific service
docker-compose logs backend

# Rebuild from scratch
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

### Database Issues

```bash
# Restore from backup
./scripts/restore.sh database_YYYYMMDD_HHMMSS.sqlite

# Reset database (⚠️ deletes all data!)
docker-compose down -v
docker-compose up -d
```

### Port Conflicts

Edit `docker-compose.yml` or set in `.env`:

```env
FRONTEND_PORT=8080
```

### Permission Issues

```bash
# Fix volume permissions
docker-compose down
docker volume rm trustguard-ai-main_backend-data
docker-compose up -d
```

---

## 📝 Additional Resources

- [Caddy Documentation](https://caddyserver.com/docs/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [TrustGuard AI Backend README](backend/README.md)
- [Project README](README.md)

---

## 🆘 Support

For issues and questions:
1. Check logs: `docker-compose logs -f`
2. Check health: `docker-compose ps`
3. Review this guide
4. Check backend/frontend README files
