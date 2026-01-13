# Hostinger VPS Quick Start Guide

Quick deployment guide for Brandrin on Hostinger VPS.

## Prerequisites Checklist

- [ ] MySQL 8.0+ installed and running on VPS
- [ ] phpMyAdmin accessible
- [ ] Docker and Docker Compose installed
- [ ] SSH access to VPS
- [ ] Database `brandrindb` created
- [ ] MySQL user `appuser` created with proper permissions

## Quick Deployment Steps

### 1. Upload Project to VPS

```bash
# Option A: Using Git
git clone your-repository-url
cd brandrin

# Option B: Using SCP
scp -r brandrin/ user@your-vps-ip:/home/user/brandrin
ssh user@your-vps-ip
cd /home/user/brandrin
```

### 2. Configure Environment

```bash
# Copy environment template
cp env.vps.example .env.vps

# Edit with your settings
nano .env.vps
```

**Key settings to update:**
- `MYSQL_HOST`: Use `172.17.0.1` (Docker gateway) or your VPS IP
- `MYSQL_PASSWORD`: Your MySQL appuser password
- `REACT_APP_API_URL` and `VITE_API_BASE_URL`: Your VPS domain/IP

### 3. Setup MySQL Database

```sql
-- Connect to MySQL via phpMyAdmin or command line
CREATE DATABASE IF NOT EXISTS brandrindb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'appuser'@'%' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'%';
FLUSH PRIVILEGES;
```

Then import database scripts from `brandrin/DatabaseScripts/` via phpMyAdmin.

### 4. Deploy with Docker

**Option A: Using the deployment script (recommended)**
```bash
chmod +x deploy-vps.sh
./deploy-vps.sh
```

**Option B: Manual deployment**
```bash
docker-compose -f docker-compose.vps.yml --env-file .env.vps up -d --build
```

### 5. Verify Deployment

```bash
# Check container status
docker-compose -f docker-compose.vps.yml ps

# View logs
docker-compose -f docker-compose.vps.yml logs -f

# Test API
curl http://localhost:5000/swagger

# Test Frontend
curl http://localhost:80
```

### 6. Configure Firewall

```bash
sudo ufw allow 80/tcp    # Frontend
sudo ufw allow 5000/tcp  # API
```

## Troubleshooting

### MySQL Connection Issues

**Problem:** API can't connect to MySQL

**Solutions:**
1. Check MySQL is running: `sudo systemctl status mysql`
2. Verify MySQL bind-address allows connections:
   ```bash
   sudo grep bind-address /etc/mysql/mysql.conf.d/mysqld.cnf
   ```
   Should be `bind-address = 0.0.0.0` or `127.0.0.1`
3. Test connection from Docker:
   ```bash
   docker run --rm mysql:8.0 mysql -h 172.17.0.1 -u appuser -p brandrindb
   ```
4. Update `MYSQL_HOST` in `.env.vps`:
   - Try `172.17.0.1` (Docker gateway)
   - Or use your VPS IP: `hostname -I | awk '{print $1}'`

### Frontend Can't Reach API

**Problem:** Frontend shows API connection errors

**Solution:** Update API URLs in `.env.vps`:
```bash
REACT_APP_API_URL=http://your-vps-ip:5000/api
VITE_API_BASE_URL=http://your-vps-ip:5000/api
```

Then rebuild frontend:
```bash
docker-compose -f docker-compose.vps.yml up -d --build brandrin-frontend
```

### Container Won't Start

```bash
# Check logs for errors
docker-compose -f docker-compose.vps.yml logs

# Rebuild from scratch
docker-compose -f docker-compose.vps.yml down
docker-compose -f docker-compose.vps.yml up -d --build
```

## Common Commands

```bash
# Start services
docker-compose -f docker-compose.vps.yml up -d

# Stop services
docker-compose -f docker-compose.vps.yml down

# View logs
docker-compose -f docker-compose.vps.yml logs -f

# Restart a service
docker-compose -f docker-compose.vps.yml restart brandrin-api

# Rebuild after code changes
docker-compose -f docker-compose.vps.yml up -d --build

# Check resource usage
docker stats
```

## Next Steps

1. **Setup Reverse Proxy** (Nginx) - See `VPS_DEPLOYMENT_GUIDE.md`
2. **Configure SSL** (Let's Encrypt) - See `VPS_DEPLOYMENT_GUIDE.md`
3. **Setup Backups** - Regular database and image backups
4. **Monitor Logs** - Set up log rotation and monitoring

## Support

For detailed information, see `VPS_DEPLOYMENT_GUIDE.md`

