# Quick Start Guide - Brandrin Docker Deployment

## For Hostinger VPS Deployment

### Step 1: Initial Server Setup (One-time)

```bash
# SSH into your VPS
ssh root@your-server-ip

# Upload and run setup script
chmod +x setup.sh
sudo ./setup.sh
```

### Step 2: Deploy Application

```bash
# Navigate to project directory
cd /opt/brandrin

# Configure environment
cp .env.example .env
nano .env  # Edit with your values

# Deploy
chmod +x deploy.sh
./deploy.sh deploy
```

### Step 3: Verify

```bash
# Check status
./deploy.sh status

# View logs
./deploy.sh logs
```

## Common Commands

```bash
# Deploy/Update
./deploy.sh deploy

# Start services
./deploy.sh start

# Stop services
./deploy.sh stop

# Restart services
./deploy.sh restart

# View logs
./deploy.sh logs
./deploy.sh logs brandrin-api

# Backup database
./deploy.sh backup

# Check status
./deploy.sh status
```

## Service URLs

- **API**: http://your-server-ip:5000
- **Swagger**: http://your-server-ip:5000/swagger
- **phpMyAdmin**: http://your-server-ip:8080 (or 8081 in dev mode)
- **MySQL**: localhost:3306 (internal only)

### phpMyAdmin Access

**Default Login Credentials:**
- **Server**: mysql (or leave as default)
- **Username**: `appuser` (or your `MYSQL_USER` from .env)
- **Password**: `apppass` (or your `MYSQL_PASSWORD` from .env)

**Root Access:**
- **Username**: `root`
- **Password**: `root` (or your `MYSQL_ROOT_PASSWORD` from .env)

**Note**: In development mode, phpMyAdmin runs on port **8081** to avoid conflict with the API.

## Environment Variables

Edit `.env` file:

```env
MYSQL_ROOT_PASSWORD=your_secure_password
MYSQL_PASSWORD=your_secure_password
JWT_SECRET_KEY=your_long_secret_key
API_PORT=5000
```

## Production Setup

1. **Install Nginx** (reverse proxy)
2. **Set up SSL** (Let's Encrypt)
3. **Configure domain** in nginx.conf.example
4. **Update CORS** in Program.cs for your domain

See `DEPLOYMENT_GUIDE.md` for detailed instructions.

## Troubleshooting

```bash
# Check if services are running
docker compose ps

# View all logs
docker compose logs -f

# Check specific service
docker compose logs brandrin-api

# Restart a service
docker compose restart brandrin-api

# Check disk space
df -h
docker system df
```

## Service Communication

Services communicate via Docker network:
- API → MySQL: `mysql:3306`
- All services on `brandrin_network`

To add new services, add to `docker-compose.yml` and use service names for communication.

