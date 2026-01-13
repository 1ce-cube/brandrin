# Brandrin Docker Deployment Guide for Hostinger VPS

This guide will help you deploy the Brandrin application on a Hostinger VPS using Docker and Docker Compose.

> **💡 Tip**: Before deploying to production, test locally first! See [LOCAL_TESTING_GUIDE.md](LOCAL_TESTING_GUIDE.md) for local testing instructions.

## Prerequisites

- Hostinger VPS with Ubuntu 20.04+ or similar Linux distribution
- Root or sudo access
- Domain name (optional, for production)
- Basic knowledge of Linux commands

## Quick Start

### 1. Initial Server Setup

SSH into your Hostinger VPS and run the setup script:

```bash
# Download or copy setup.sh to your server
chmod +x setup.sh
sudo ./setup.sh
```

This script will:
- Update system packages
- Install Docker and Docker Compose
- Configure firewall
- Set up project directories
- Create systemd service for auto-start

### 2. Deploy Your Application

1. **Upload your project files** to the server (using SCP, SFTP, or Git):

```bash
# Option 1: Using Git
cd /opt/brandrin
git clone <your-repository-url> .

# Option 2: Using SCP
scp -r /local/path/to/brandrin root@your-server-ip:/opt/brandrin
```

2. **Configure environment variables**:

```bash
cd /opt/brandrin
cp .env.example .env
nano .env  # Edit with your production values
```

**Important**: Update these values in `.env`:
- `MYSQL_ROOT_PASSWORD` - Strong password for MySQL root
- `MYSQL_PASSWORD` - Strong password for application database user
- `JWT_SECRET_KEY` - Strong secret key (at least 32 characters)
- `API_PORT` - Port for API (default: 5000)

3. **Deploy the application**:

```bash
chmod +x deploy.sh
./deploy.sh deploy
```

### 3. Verify Deployment

Check if services are running:

```bash
./deploy.sh status
```

Or manually:

```bash
docker compose ps
docker compose logs -f brandrin-api
```

## Configuration

### Environment Variables

Edit `.env` file with your production settings:

```env
# Database
MYSQL_ROOT_PASSWORD=your_secure_root_password
MYSQL_DATABASE=brandrindb
MYSQL_USER=appuser
MYSQL_PASSWORD=your_secure_app_password
MYSQL_PORT=3306

# API
API_PORT=5000
ASPNETCORE_ENVIRONMENT=Production

# JWT
JWT_SECRET_KEY=your_very_long_secret_key_here
JWT_ISSUER=BrandrinAPI
JWT_AUDIENCE=BrandrinClient
JWT_EXPIRATION_MINUTES=1440
```

### Network Configuration

Services communicate through Docker's internal network (`brandrin_network`):
- API connects to MySQL using hostname: `mysql`
- Services are isolated but can communicate via service names
- External access is through exposed ports

### Port Configuration

- **5000**: API service (HTTP)
- **3306**: MySQL (only accessible from host, not exposed externally by default)

## Deployment Scripts

### deploy.sh

Main deployment script with multiple commands:

```bash
# Full deployment (backup, build, deploy)
./deploy.sh deploy

# Start services
./deploy.sh start

# Stop services
./deploy.sh stop

# Restart services
./deploy.sh restart

# Check status
./deploy.sh status

# View logs
./deploy.sh logs
./deploy.sh logs brandrin-api  # Specific service

# Create database backup
./deploy.sh backup

# Clean up unused Docker resources
./deploy.sh cleanup
```

## Production Setup

### 1. Set Up Reverse Proxy (Nginx)

Install Nginx:

```bash
sudo apt-get update
sudo apt-get install nginx -y
```

Copy the nginx configuration:

```bash
sudo cp nginx.conf.example /etc/nginx/sites-available/brandrin
sudo nano /etc/nginx/sites-available/brandrin  # Edit domain name
sudo ln -s /etc/nginx/sites-available/brandrin /etc/nginx/sites-enabled/
sudo nginx -t  # Test configuration
sudo systemctl reload nginx
```

### 2. Set Up SSL Certificate (Let's Encrypt)

Install Certbot:

```bash
sudo apt-get install certbot python3-certbot-nginx -y
```

Obtain certificate:

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Certbot will automatically configure Nginx and set up auto-renewal.

### 3. Update CORS Settings

If you have a frontend, update CORS in `Program.cs` or via environment variables to include your domain.

### 4. Firewall Configuration

Ensure only necessary ports are open:

```bash
sudo ufw status
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

## Monitoring and Maintenance

### View Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f brandrin-api
docker compose logs -f mysql

# Last 100 lines
docker compose logs --tail=100 brandrin-api
```

### Database Backups

Automatic backups are created during deployment. Manual backup:

```bash
./deploy.sh backup
```

Backups are stored in `./backups/` directory.

### Update Application

1. Pull latest code:
```bash
git pull
```

2. Redeploy:
```bash
./deploy.sh deploy
```

### Health Checks

Check service health:

```bash
# Docker health status
docker compose ps

# API health
curl http://localhost:5000/swagger/index.html

# Database connection
docker compose exec mysql mysql -u appuser -p brandrindb -e "SELECT 1"
```

## Troubleshooting

### Services Won't Start

1. Check logs:
```bash
docker compose logs
```

2. Check Docker status:
```bash
sudo systemctl status docker
```

3. Check disk space:
```bash
df -h
docker system df
```

### Database Connection Issues

1. Verify MySQL is running:
```bash
docker compose ps mysql
```

2. Check connection string in `.env`:
```bash
cat .env | grep ConnectionStrings
```

3. Test connection:
```bash
docker compose exec mysql mysql -u appuser -p brandrindb
```

### Port Already in Use

If port 5000 is already in use:

1. Change port in `.env`:
```env
API_PORT=5001
```

2. Update nginx configuration if using reverse proxy

3. Redeploy:
```bash
./deploy.sh deploy
```

### Out of Memory

If you encounter memory issues:

1. Check memory usage:
```bash
free -h
docker stats
```

2. Increase swap space or upgrade VPS plan

3. Optimize Docker:
```bash
./deploy.sh cleanup
```

## Service Communication

Services communicate through Docker's internal network:

- **Service Discovery**: Use service names (e.g., `mysql`, `brandrin-api`)
- **Internal Network**: `brandrin_network` (bridge network)
- **Port Mapping**: Only expose necessary ports to host

### Example: Adding Another Service

To add a new service that communicates with the API:

1. Add to `docker-compose.yml`:
```yaml
  new-service:
    build: ./new-service
    networks:
      - brandrin_network
    environment:
      - API_URL=http://brandrin-api:8080
```

2. The new service can call the API using: `http://brandrin-api:8080`

## Security Best Practices

1. **Change Default Passwords**: Always update `.env` with strong passwords
2. **Use HTTPS**: Set up SSL/TLS certificates
3. **Firewall**: Only open necessary ports
4. **Regular Updates**: Keep system and Docker images updated
5. **Backups**: Regular database backups
6. **Non-Root User**: Use a dedicated user for deployment
7. **Secrets Management**: Consider using Docker secrets or external secret management

## Backup and Restore

### Backup Database

```bash
./deploy.sh backup
```

Or manually:

```bash
docker compose exec -T mysql mysqldump -u root -p brandrindb > backup.sql
```

### Restore Database

```bash
docker compose exec -T mysql mysql -u root -p brandrindb < backup.sql
```

## Scaling

### Horizontal Scaling

To run multiple API instances:

1. Update `docker-compose.yml`:
```yaml
  brandrin-api:
    deploy:
      replicas: 3
```

2. Use a load balancer (Nginx) to distribute traffic

### Vertical Scaling

- Increase VPS resources (CPU, RAM)
- Optimize database queries
- Use database connection pooling

## Support

For issues or questions:
- Check logs: `./deploy.sh logs`
- Review Docker documentation
- Check Hostinger VPS documentation

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Let's Encrypt Documentation](https://letsencrypt.org/docs/)

