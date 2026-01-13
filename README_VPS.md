# Brandrin VPS Deployment - Overview

This directory contains everything you need to deploy the Brandrin .NET API and React frontend on a Hostinger VPS using Docker, while connecting to your existing MySQL database and phpMyAdmin.

## 📁 Files Overview

### Docker Configuration
- **`docker-compose.vps.yml`** - Docker Compose configuration for VPS deployment (excludes MySQL/phpMyAdmin as they're already on your VPS)
- **`env.vps.example`** - Environment variables template for VPS deployment

### Deployment Scripts
- **`deploy-vps.sh`** - Automated deployment script that handles the entire deployment process

### Documentation
- **`VPS_QUICK_START.md`** - Quick start guide for fast deployment
- **`VPS_DEPLOYMENT_GUIDE.md`** - Comprehensive deployment guide with detailed instructions
- **`README_VPS.md`** - This file (overview and file structure)

## 🚀 Quick Start

1. **Upload project to VPS**
   ```bash
   git clone your-repo
   cd brandrin
   ```

2. **Configure environment**
   ```bash
   cp env.vps.example .env.vps
   nano .env.vps  # Update with your settings
   ```

3. **Setup MySQL database** (via phpMyAdmin or command line)
   - Create database: `brandrindb`
   - Create user: `appuser` with password
   - Import scripts from `brandrin/DatabaseScripts/`

4. **Deploy**
   ```bash
   chmod +x deploy-vps.sh
   ./deploy-vps.sh
   ```

That's it! Your application should be running.

## 📋 What Gets Deployed

### Services Running in Docker:
- ✅ **Brandrin API** (.NET 8.0) - Port 5000
- ✅ **Brandrin Frontend** (React + Nginx) - Port 80

### Services on VPS (Not in Docker):
- ✅ **MySQL** - Already installed on your VPS
- ✅ **phpMyAdmin** - Already installed on your VPS

## 🔧 Key Configuration

### MySQL Connection
The Docker containers connect to MySQL on your VPS host using:
- **Docker Gateway IP**: `172.17.0.1` (recommended for Linux)
- **Or**: `host.docker.internal` (Docker 20.10+)
- **Or**: Your VPS internal IP address

### Environment Variables
Key variables in `.env.vps`:
- `MYSQL_HOST` - MySQL server address
- `MYSQL_USER` / `MYSQL_PASSWORD` - Database credentials
- `REACT_APP_API_URL` / `VITE_API_BASE_URL` - API endpoint for frontend
- `JWT_SECRET_KEY` - Authentication secret (change in production!)

## 📚 Documentation

- **New to deployment?** → Start with `VPS_QUICK_START.md`
- **Need detailed instructions?** → Read `VPS_DEPLOYMENT_GUIDE.md`
- **Having issues?** → Check troubleshooting section in `VPS_DEPLOYMENT_GUIDE.md`

## 🔍 Architecture

```
┌─────────────────────────────────────────┐
│         Hostinger VPS                   │
│                                         │
│  ┌──────────────┐  ┌──────────────┐   │
│  │   MySQL      │  │  phpMyAdmin  │   │
│  │  (Host)      │  │   (Host)     │   │
│  └──────┬───────┘  └──────────────┘   │
│         │                              │
│         │  Docker Network              │
│  ┌──────▼──────────────────────────┐   │
│  │  ┌──────────────┐               │   │
│  │  │ .NET API    │◄──────────────┼───┼── Port 5000
│  │  │ (Docker)    │               │   │
│  │  └──────┬──────┘               │   │
│  │         │                       │   │
│  │  ┌──────▼──────┐                │   │
│  │  │ React App   │◄───────────────┼───┼── Port 80
│  │  │ (Docker)    │                │   │
│  │  └─────────────┘                │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

## 🛠️ Common Commands

```bash
# Start services
docker-compose -f docker-compose.vps.yml --env-file .env.vps up -d

# Stop services
docker-compose -f docker-compose.vps.yml down

# View logs
docker-compose -f docker-compose.vps.yml logs -f

# Rebuild after code changes
docker-compose -f docker-compose.vps.yml up -d --build

# Restart a service
docker-compose -f docker-compose.vps.yml restart brandrin-api
```

## ⚠️ Important Notes

1. **MySQL Configuration**: Ensure MySQL allows connections from Docker containers
   - Check `bind-address` in MySQL config
   - User should have `%` host or appropriate host permissions

2. **Firewall**: Open necessary ports (80, 5000) in your VPS firewall

3. **SSL/HTTPS**: For production, set up Nginx reverse proxy and SSL certificate (see deployment guide)

4. **Security**: 
   - Change default passwords
   - Use strong JWT secret key
   - Keep Docker and system updated

## 🆘 Need Help?

1. Check `VPS_DEPLOYMENT_GUIDE.md` troubleshooting section
2. View container logs: `docker-compose -f docker-compose.vps.yml logs`
3. Check MySQL connection from Docker
4. Verify environment variables in `.env.vps`

## 📝 Next Steps After Deployment

1. ✅ Configure reverse proxy (Nginx) - See deployment guide
2. ✅ Setup SSL certificate (Let's Encrypt) - See deployment guide
3. ✅ Configure backups (database + images)
4. ✅ Set up monitoring and log rotation
5. ✅ Configure domain DNS if using custom domain

---

**Ready to deploy?** Start with `VPS_QUICK_START.md`!

