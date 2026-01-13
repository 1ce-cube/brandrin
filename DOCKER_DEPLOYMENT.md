# Docker Deployment Guide for Brandrin Application

This guide will help you deploy both the .NET API and React frontend applications on Hostinger VPS using Docker Compose.

## Quick Start

### 1. Prerequisites

- Docker installed on your system
- Docker Compose installed
- Your React frontend code in the `frontend/` directory

### 2. Local Testing

#### Step 1: Prepare Your Frontend

1. Place your React application in the `frontend/` directory:
   ```
   frontend/
   ├── Dockerfile
   ├── nginx.conf
   ├── package.json
   ├── src/
   └── ...
   ```

2. Update your React app's API configuration:
   - For Vite: Set `VITE_API_BASE_URL` in `.env` file
   - For Create React App: Set `REACT_APP_API_URL` in `.env` file
   - Example: `VITE_API_BASE_URL=http://localhost:5000/api`

#### Step 2: Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp env.example .env
   ```

2. Edit `.env` file with your settings:
   ```env
   MYSQL_ROOT_PASSWORD=your_secure_password
   MYSQL_PASSWORD=your_secure_password
   API_PORT=5000
   FRONTEND_PORT=3000
   REACT_APP_API_URL=http://localhost:5000/api
   VITE_API_BASE_URL=http://localhost:5000/api
   ```

#### Step 3: Build and Run

```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Check status
docker-compose ps
```

#### Step 4: Access Applications

- **Frontend**: http://localhost:3000
- **API**: http://localhost:5000
- **Swagger UI**: http://localhost:5000/swagger
- **MySQL**: localhost:3306 (if exposed)

### 3. Deploy to Hostinger VPS

#### Step 1: Connect to Your VPS

```bash
ssh root@your-server-ip
```

#### Step 2: Install Docker and Docker Compose

```bash
# Update system
sudo apt-get update

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker --version
docker-compose --version
```

#### Step 3: Upload Your Project

**Option A: Using Git (Recommended)**
```bash
cd /opt
sudo git clone <your-repository-url> brandrin
cd brandrin
```

**Option B: Using SCP**
```bash
# From your local machine
scp -r . root@your-server-ip:/opt/brandrin
```

#### Step 4: Prepare Frontend Directory

Make sure your React frontend is in the `frontend/` directory:
```bash
cd /opt/brandrin
ls -la frontend/  # Should show your React app files
```

#### Step 5: Configure Environment Variables

```bash
cd /opt/brandrin
cp env.example .env
nano .env  # Edit with production values
```

**Important Production Settings:**
```env
# Use your server IP or domain
REACT_APP_API_URL=http://your-server-ip:5000/api
VITE_API_BASE_URL=http://your-server-ip:5000/api

# Or if using domain with reverse proxy:
# REACT_APP_API_URL=https://api.yourdomain.com/api
# VITE_API_BASE_URL=https://api.yourdomain.com/api

# Strong passwords
MYSQL_ROOT_PASSWORD=strong_password_here
MYSQL_PASSWORD=strong_password_here
JWT_SECRET_KEY=very_long_secret_key_at_least_32_characters
```

#### Step 6: Deploy

```bash
# Build and start all services
docker-compose up -d --build

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

#### Step 7: Configure Firewall

```bash
# Allow necessary ports
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP (if using reverse proxy)
sudo ufw allow 443/tcp  # HTTPS (if using reverse proxy)
sudo ufw allow 3000/tcp # Frontend
sudo ufw allow 5000/tcp # API
sudo ufw enable
```

#### Step 8: Test Deployment

- Frontend: http://your-server-ip:3000
- API: http://your-server-ip:5000
- Swagger: http://your-server-ip:5000/swagger

## Service Communication

Both services communicate through Docker's internal network:

- **Frontend → API**: Uses `http://brandrin-api:8080/api` internally
- **API → MySQL**: Uses `mysql:3306` internally
- **External Access**: Through exposed ports (3000 for frontend, 5000 for API)

### Updating Frontend API URL

If your frontend needs to call the API from the browser, you have two options:

1. **Use External URL** (Recommended for production):
   - Set `VITE_API_BASE_URL=http://your-server-ip:5000/api` in `.env`
   - Frontend will call API using the external URL

2. **Use Internal Docker Network** (For server-side rendering):
   - Set `VITE_API_BASE_URL=http://brandrin-api:8080/api`
   - Only works for server-side requests

## Using Reverse Proxy (Nginx) - Recommended for Production

### Step 1: Install Nginx

```bash
sudo apt-get install nginx -y
```

### Step 2: Create Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/brandrin
```

Add this configuration:

```nginx
# Frontend
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Step 3: Enable Site

```bash
sudo ln -s /etc/nginx/sites-available/brandrin /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Step 4: Update Environment Variables

Update `.env` to use domain names:
```env
REACT_APP_API_URL=https://api.yourdomain.com/api
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

### Step 5: Set Up SSL (Let's Encrypt)

```bash
sudo apt-get install certbot python3-certbot-nginx -y
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com
```

## Common Commands

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Restart all services
docker-compose restart

# View logs
docker-compose logs -f
docker-compose logs -f brandrin-api
docker-compose logs -f brandrin-frontend

# Rebuild after code changes
docker-compose up -d --build

# Check service status
docker-compose ps

# Access API container shell
docker-compose exec brandrin-api sh

# Access MySQL
docker-compose exec mysql mysql -u appuser -p brandrindb
```

## Troubleshooting

### Frontend Can't Connect to API

1. Check if API is running:
   ```bash
   docker-compose ps brandrin-api
   curl http://localhost:5000/swagger
   ```

2. Check CORS settings in `Program.cs`

3. Verify API URL in frontend `.env` file

4. Check network connectivity:
   ```bash
   docker-compose exec brandrin-frontend ping brandrin-api
   ```

### Services Won't Start

1. Check logs:
   ```bash
   docker-compose logs
   ```

2. Check Docker resources:
   ```bash
   docker system df
   free -h
   ```

3. Rebuild containers:
   ```bash
   docker-compose down
   docker-compose up -d --build
   ```

### Port Already in Use

Change ports in `.env`:
```env
API_PORT=5001
FRONTEND_PORT=3001
```

## Production Checklist

- [ ] Strong passwords in `.env`
- [ ] JWT secret key changed
- [ ] Firewall configured
- [ ] Reverse proxy set up (optional but recommended)
- [ ] SSL certificate installed (if using domain)
- [ ] CORS settings updated for production domain
- [ ] Database backups configured
- [ ] Monitoring set up
- [ ] Logs rotation configured

## Backup and Restore

### Backup Database

```bash
docker-compose exec -T mysql mysqldump -u root -p brandrindb > backup.sql
```

### Restore Database

```bash
docker-compose exec -T mysql mysql -u root -p brandrindb < backup.sql
```

## Updating Application

```bash
# Pull latest code
git pull

# Rebuild and restart
docker-compose up -d --build

# Or use the deploy script
./deploy.sh deploy
```

## Support

For issues:
- Check logs: `docker-compose logs -f`
- Review Docker documentation
- Check Hostinger VPS documentation


