# Hostinger VPS Deployment Guide

This guide will help you deploy the Brandrin .NET API and React frontend on a Hostinger VPS using Docker, while connecting to the existing MySQL database and phpMyAdmin.

## Prerequisites

- Hostinger VPS with:
  - MySQL 8.0+ installed and running
  - phpMyAdmin installed and accessible
  - Docker and Docker Compose installed
  - SSH access to the VPS

## Step 1: Install Docker and Docker Compose

If Docker is not already installed on your VPS:

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add your user to docker group (optional, to run without sudo)
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker --version
docker-compose --version
```

## Step 2: Prepare MySQL Database

### 2.1. Create Database and User

Connect to MySQL (via phpMyAdmin or command line):

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS brandrindb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user (replace 'your_secure_password' with a strong password)
CREATE USER IF NOT EXISTS 'appuser'@'%' IDENTIFIED BY 'your_secure_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'%';
FLUSH PRIVILEGES;
```

**Note:** The `'%'` host allows connections from any IP. For better security, you can restrict it to `'localhost'` or your Docker network IP range.

### 2.2. Configure MySQL to Accept External Connections

If MySQL is not accepting connections from Docker containers:

1. Edit MySQL configuration:
```bash
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
```

2. Find and update the `bind-address` line:
```ini
bind-address = 0.0.0.0  # Allow connections from any IP
# OR
bind-address = 127.0.0.1  # Only localhost (use host.docker.internal)
```

3. Restart MySQL:
```bash
sudo systemctl restart mysql
```

### 2.3. Run Database Scripts

Upload and execute the database initialization scripts from `brandrin/DatabaseScripts/`:

1. Via phpMyAdmin:
   - Open phpMyAdmin
   - Select `brandrindb` database
   - Go to "Import" tab
   - Upload and execute scripts in order (00_CreateAllTables.sql, etc.)

2. Via command line:
```bash
# Upload scripts to VPS first, then:
mysql -u appuser -p brandrindb < /path/to/00_CreateAllTables.sql
mysql -u appuser -p brandrindb < /path/to/01_Services.sql
# ... continue with other scripts
```

## Step 3: Upload Project Files

Upload your project to the VPS:

```bash
# On your local machine, create a tarball
tar -czf brandrin.tar.gz brandrin/ frontend/ docker-compose.vps.yml .env.vps.example

# Upload to VPS (replace with your VPS IP and user)
scp brandrin.tar.gz user@your-vps-ip:/home/user/

# On VPS, extract
ssh user@your-vps-ip
cd /home/user
tar -xzf brandrin.tar.gz
cd brandrin
```

Or use Git:

```bash
# On VPS
git clone your-repository-url
cd brandrin
```

## Step 4: Configure Environment Variables

1. Copy the example environment file:
```bash
cp env.vps.example .env.vps
```

2. Edit `.env.vps` with your actual values:
```bash
nano .env.vps
```

**Important settings:**
- `MYSQL_HOST`: 
  - Use `172.17.0.1` (Docker bridge gateway - recommended for Linux)
  - Or `host.docker.internal` (works on Docker Desktop and Linux Docker 20.10+)
  - Or your VPS internal IP address
- `MYSQL_USER` and `MYSQL_PASSWORD`: Your MySQL credentials
- `REACT_APP_API_URL` and `VITE_API_BASE_URL`: Your VPS domain or IP with API port
- `JWT_SECRET_KEY`: Generate a strong random key (at least 32 characters):
  ```bash
  openssl rand -base64 32
  ```

## Step 5: Build and Start Docker Containers

**Option A: Using the deployment script (recommended)**
```bash
# Make script executable
chmod +x deploy-vps.sh

# Run deployment script
./deploy-vps.sh
```

The script will:
- Check prerequisites
- Create `.env.vps` if it doesn't exist
- Build and start containers
- Check service health
- Display useful information

**Option B: Manual deployment**
```bash
# Build and start containers
docker-compose -f docker-compose.vps.yml --env-file .env.vps up -d --build

# Check container status
docker-compose -f docker-compose.vps.yml ps

# View logs
docker-compose -f docker-compose.vps.yml logs -f
```

## Step 6: Configure Firewall

Allow necessary ports through the firewall:

```bash
# If using UFW
sudo ufw allow 80/tcp    # Frontend
sudo ufw allow 5000/tcp  # API
sudo ufw allow 3306/tcp  # MySQL (if needed externally)
sudo ufw allow 8080/tcp  # phpMyAdmin (if needed)

# If using iptables
sudo iptables -A INPUT -p tcp --dport 80 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 5000 -j ACCEPT
```

## Step 7: Configure Reverse Proxy (Optional but Recommended)

For production, use Nginx as a reverse proxy:

### 7.1. Install Nginx

```bash
sudo apt install nginx -y
```

### 7.2. Create Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/brandrin
```

Add configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:80;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Swagger
    location /swagger {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### 7.3. Enable Site and Restart Nginx

```bash
sudo ln -s /etc/nginx/sites-available/brandrin /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Step 8: SSL Certificate (Optional but Recommended)

Install Let's Encrypt SSL certificate:

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

## Step 9: Verify Deployment

1. **Check API**: Visit `http://your-vps-ip:5000/swagger` or `http://your-domain.com/swagger`
2. **Check Frontend**: Visit `http://your-vps-ip` or `http://your-domain.com`
3. **Check Logs**: 
   ```bash
   docker-compose -f docker-compose.vps.yml logs brandrin-api
   docker-compose -f docker-compose.vps.yml logs brandrin-frontend
   ```

## Troubleshooting

### MySQL Connection Issues

If the API cannot connect to MySQL:

1. **Check MySQL is accessible from Docker:**
   ```bash
   # Try with Docker gateway IP
   docker run --rm mysql:8.0 mysql -h 172.17.0.1 -u appuser -p brandrindb
   
   # Or try with host.docker.internal
   docker run --rm mysql:8.0 mysql -h host.docker.internal -u appuser -p brandrindb
   ```

2. **Try different MYSQL_HOST values in .env.vps:**
   - `172.17.0.1` (Docker bridge gateway - recommended for Linux)
   - `host.docker.internal` (if Docker 20.10+)
   - Your VPS internal IP: `hostname -I | awk '{print $1}'`

3. **Check MySQL bind-address:**
   ```bash
   sudo grep bind-address /etc/mysql/mysql.conf.d/mysqld.cnf
   ```
   Should be `bind-address = 0.0.0.0` to allow Docker connections, or `127.0.0.1` if using gateway IP.

4. **Verify MySQL user permissions:**
   ```sql
   SELECT user, host FROM mysql.user WHERE user = 'appuser';
   ```
   The host should be `%` (any host) or match your Docker network.

### Container Won't Start

```bash
# Check logs
docker-compose -f docker-compose.vps.yml logs

# Rebuild containers
docker-compose -f docker-compose.vps.yml down
docker-compose -f docker-compose.vps.yml up -d --build
```

### Frontend Can't Connect to API

1. Update `REACT_APP_API_URL` and `VITE_API_BASE_URL` in `.env.vps`
2. Rebuild frontend container:
   ```bash
   docker-compose -f docker-compose.vps.yml up -d --build brandrin-frontend
   ```

### Permission Issues

```bash
# Fix image upload directory permissions
sudo chown -R $USER:$USER ./brandrin/wwwroot/images
sudo chmod -R 755 ./brandrin/wwwroot/images
```

## Maintenance Commands

```bash
# Stop containers
docker-compose -f docker-compose.vps.yml down

# Start containers
docker-compose -f docker-compose.vps.yml up -d

# View logs
docker-compose -f docker-compose.vps.yml logs -f

# Restart a specific service
docker-compose -f docker-compose.vps.yml restart brandrin-api

# Update and rebuild
git pull
docker-compose -f docker-compose.vps.yml up -d --build
```

## Security Recommendations

1. **Change default passwords** in `.env.vps`
2. **Use strong JWT secret key** (generate with: `openssl rand -base64 32`)
3. **Restrict MySQL user permissions** to only necessary databases
4. **Use SSL/HTTPS** in production
5. **Keep Docker and system updated**: `sudo apt update && sudo apt upgrade`
6. **Configure firewall** to only allow necessary ports
7. **Regular backups** of database and uploaded images

## Support

For issues or questions, check:
- API logs: `docker-compose -f docker-compose.vps.yml logs brandrin-api`
- Frontend logs: `docker-compose -f docker-compose.vps.yml logs brandrin-frontend`
- MySQL logs: `sudo tail -f /var/log/mysql/error.log`

