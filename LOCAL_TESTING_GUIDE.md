# Local Testing Guide - Brandrin Docker Setup

This guide will help you test the Docker setup on your local machine before deploying to Hostinger VPS.

## Prerequisites

### Windows
1. **Docker Desktop** - Download and install from [docker.com](https://www.docker.com/products/docker-desktop)
2. **Git Bash** or **WSL** (for bash scripts) - OR use PowerShell script instead

### Mac/Linux
1. **Docker** and **Docker Compose** - Install via package manager
2. **Bash** (usually pre-installed)

## Quick Start

### Option 1: Using PowerShell (Windows)

```powershell
# Navigate to project directory
cd C:\Users\ak616k\Desktop\Doc\Web\brandrin\brandrin

# Run the test script
.\test-local.ps1 start
```

### Option 2: Using Bash Script (Windows/Mac/Linux)

```bash
# Navigate to project directory
cd /path/to/brandrin

# Make script executable (Mac/Linux)
chmod +x test-local.sh

# Run the test script
./test-local.sh start
```

### Option 3: Manual Docker Compose (All Platforms)

```bash
# Create .env file from example
cp .env.example .env

# Start services with development overrides
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# Or using newer Docker Compose syntax
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d
```

## What Gets Started

The local testing setup will start:

1. **MySQL Database** (port 3306)
   - Database: `brandrindb`
   - User: `appuser`
   - Password: `apppass` (default, check `.env`)

2. **Brandrin API** (port 5000)
   - API: http://localhost:5000
   - Swagger UI: http://localhost:5000/swagger

## Testing Commands

### Using PowerShell Script

```powershell
# Start services
.\test-local.ps1 start

# Check status
.\test-local.ps1 status

# Test API endpoints
.\test-local.ps1 test

# Stop services
.\test-local.ps1 stop

# Restart services
.\test-local.ps1 restart
```

### Using Bash Script

```bash
# Start services
./test-local.sh start

# Check status
./test-local.sh status

# Test API endpoints
./test-local.sh test

# Stop services
./test-local.sh stop

# Restart services
./test-local.sh restart
```

### Using Docker Compose Directly

```bash
# Start services
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f brandrin-api
docker-compose logs -f mysql

# Check status
docker-compose ps

# Stop services
docker-compose down

# Restart a service
docker-compose restart brandrin-api

# Rebuild and restart
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```

## Verify Everything Works

### 1. Check Services Are Running

```bash
docker-compose ps
```

You should see both `brandrin_mysql` and `brandrin_api` with status "Up".

### 2. Test API Endpoints

Open your browser and navigate to:
- **Swagger UI**: http://localhost:5000/swagger
- **API Base**: http://localhost:5000/api

### 3. Test Database Connection

```bash
# Connect to MySQL
docker-compose exec mysql mysql -u appuser -papppass brandrindb

# Or using root
docker-compose exec mysql mysql -u root -proot brandrindb

# Run a test query
SELECT DATABASE();
SHOW TABLES;
EXIT;
```

### 4. Check Logs

```bash
# All services
docker-compose logs -f

# API only
docker-compose logs -f brandrin-api

# MySQL only
docker-compose logs -f mysql
```

## Common Issues and Solutions

### Issue: Port Already in Use

**Error**: `Bind for 0.0.0.0:5000 failed: port is already allocated`

**Solution**:
1. Change the port in `.env` file:
   ```env
   API_PORT=5001
   ```
2. Or stop the service using port 5000:
   ```bash
   # Find what's using the port (Windows)
   netstat -ano | findstr :5000
   
   # Find what's using the port (Mac/Linux)
   lsof -i :5000
   ```

### Issue: MySQL Port Already in Use

**Error**: `Bind for 0.0.0.0:3306 failed: port is already allocated`

**Solution**:
1. Change MySQL port in `.env`:
   ```env
   MYSQL_PORT=3307
   ```
2. Update connection string in `docker-compose.yml` or use environment variable
3. Or stop your local MySQL service

### Issue: Docker Not Running

**Error**: `Cannot connect to the Docker daemon`

**Solution**:
- **Windows/Mac**: Start Docker Desktop
- **Linux**: Start Docker service:
  ```bash
  sudo systemctl start docker
  ```

### Issue: Permission Denied (Linux/Mac)

**Error**: `permission denied while trying to connect to the Docker daemon socket`

**Solution**:
```bash
# Add user to docker group
sudo usermod -aG docker $USER

# Log out and log back in, or:
newgrp docker
```

### Issue: Services Won't Start

**Solution**:
1. Check logs:
   ```bash
   docker-compose logs
   ```
2. Check disk space:
   ```bash
   docker system df
   ```
3. Clean up:
   ```bash
   docker system prune -a
   ```

### Issue: API Not Responding

**Solution**:
1. Wait a bit longer (API may need time to start)
2. Check API logs:
   ```bash
   docker-compose logs brandrin-api
   ```
3. Check if database is ready:
   ```bash
   docker-compose logs mysql
   ```
4. Restart services:
   ```bash
   docker-compose restart
   ```

## Development Workflow

### Making Code Changes

1. **Stop services**:
   ```bash
   docker-compose down
   ```

2. **Make your code changes**

3. **Rebuild and restart**:
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
   ```

### Database Changes

1. **Update SQL scripts** in `brandrin/DatabaseScripts/`

2. **Recreate database** (⚠️ This will delete data):
   ```bash
   docker-compose down -v  # Remove volumes
   docker-compose up -d     # Recreate with new scripts
   ```

### Viewing Database

Use a MySQL client:
- **MySQL Workbench**: Connect to `localhost:3306`
- **DBeaver**: Connect to `localhost:3306`
- **Command line**: `docker-compose exec mysql mysql -u appuser -papppass brandrindb`

## Environment Variables

The `.env` file controls the configuration. For local testing, defaults are usually fine:

```env
MYSQL_ROOT_PASSWORD=root
MYSQL_DATABASE=brandrindb
MYSQL_USER=appuser
MYSQL_PASSWORD=apppass
MYSQL_PORT=3306

API_PORT=5000
ASPNETCORE_ENVIRONMENT=Development

JWT_SECRET_KEY=YourSuperSecretKeyThatShouldBeAtLeast32CharactersLong!ChangeThisInProduction!
```

## Next Steps

Once local testing is successful:

1. ✅ Verify all services start correctly
2. ✅ Test API endpoints
3. ✅ Verify database connectivity
4. ✅ Test authentication (if implemented)
5. ✅ Test file uploads (if implemented)

Then proceed to deploy to Hostinger VPS using the deployment guide.

## Troubleshooting

### View All Container Logs
```bash
docker-compose logs -f --tail=100
```

### Check Container Resource Usage
```bash
docker stats
```

### Access Container Shell
```bash
# API container
docker-compose exec brandrin-api sh

# MySQL container
docker-compose exec mysql bash
```

### Remove Everything and Start Fresh
```bash
# Stop and remove containers, networks, and volumes
docker-compose down -v

# Remove images
docker-compose down --rmi all

# Start fresh
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- See `DEPLOYMENT_GUIDE.md` for production deployment
- See `QUICK_START.md` for quick reference


