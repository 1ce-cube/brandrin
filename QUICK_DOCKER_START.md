# Quick Docker Start Guide

## Local Testing (5 minutes)

### 1. Prepare Frontend
Place your React app in the `frontend/` directory with:
- `package.json`
- `src/` folder
- Build script configured

### 2. Configure Environment
```bash
cp env.example .env
# Edit .env with your settings (optional for local testing)
```

### 3. Start Everything
```bash
docker-compose up -d --build
```

### 4. Access Applications
- Frontend: http://localhost:3000
- API: http://localhost:5000
- Swagger: http://localhost:5000/swagger
- **phpMyAdmin**: http://localhost:8080 (or 8081 in dev mode)
  - Username: `appuser` (or from .env)
  - Password: `apppass` (or from .env)

### 5. Stop Services
```bash
docker-compose down
```

## Deploy to Hostinger VPS

### 1. Upload Project
```bash
# On your local machine
scp -r . root@your-server-ip:/opt/brandrin
```

### 2. SSH to Server
```bash
ssh root@your-server-ip
cd /opt/brandrin
```

### 3. Configure
```bash
cp env.example .env
nano .env  # Update with production values
```

### 4. Deploy
```bash
docker-compose up -d --build
```

### 5. Access
- Frontend: http://your-server-ip:3000
- API: http://your-server-ip:5000
- phpMyAdmin: http://your-server-ip:8080 (if enabled in production)

## Troubleshooting

**Services won't start?**
```bash
docker-compose logs -f
```

**Frontend can't reach API?**
- Check API is running: `docker-compose ps`
- Verify API URL in frontend `.env`
- Check CORS settings in `Program.cs`

**Need to rebuild?**
```bash
docker-compose up -d --build
```

For detailed instructions, see [DOCKER_DEPLOYMENT.md](DOCKER_DEPLOYMENT.md)

