# Docker Setup Summary

## What Was Created

This Docker setup allows you to deploy both your .NET API and React frontend applications together, with easy communication between them.

### Files Created/Modified

1. **`frontend/Dockerfile`** - Multi-stage Docker build for React app
   - Builds your React app (supports both Vite and Create React App)
   - Serves with Nginx for production

2. **`frontend/nginx.conf`** - Nginx configuration for serving React app
   - Handles routing for SPA
   - Includes security headers and caching

3. **`frontend/.dockerignore`** - Excludes unnecessary files from Docker build

4. **`docker-compose.yml`** - Updated to include frontend service
   - MySQL database
   - .NET API service
   - React frontend service
   - All services on the same Docker network for communication

5. **`docker-compose.simple.yml`** - Simplified version for quick testing
   - Same services, fewer health checks
   - Faster startup for local testing

6. **`env.example`** - Environment variables template
   - Copy to `.env` and configure

7. **`brandrin/Program.cs`** - Updated CORS settings
   - Now configurable via environment variables
   - Allows frontend container communication

8. **Documentation**:
   - `DOCKER_DEPLOYMENT.md` - Complete deployment guide
   - `QUICK_DOCKER_START.md` - Quick start guide
   - `frontend/README.md` - Frontend setup instructions

## How Services Communicate

### Internal Docker Network
All services are on the `brandrin_network`:
- **Frontend → API**: Can use `http://brandrin-api:8080/api` (internal)
- **API → MySQL**: Uses `mysql:3306` (internal)
- **External Access**: Through exposed ports

### For Browser Requests
Since browsers run outside Docker, they need external URLs:
- Frontend calls API using: `http://localhost:5000/api` (local) or `http://your-server-ip:5000/api` (production)

## Quick Start

### Local Testing

1. **Place your React app** in the `frontend/` directory

2. **Configure environment** (optional):
   ```bash
   cp env.example .env
   # Edit .env if needed
   ```

3. **Start everything**:
   ```bash
   docker-compose up -d --build
   ```

4. **Access**:
   - Frontend: http://localhost:3000
   - API: http://localhost:5000
   - Swagger: http://localhost:5000/swagger

### Deploy to Hostinger VPS

1. **Upload project** to your VPS:
   ```bash
   scp -r . root@your-server-ip:/opt/brandrin
   ```

2. **SSH and configure**:
   ```bash
   ssh root@your-server-ip
   cd /opt/brandrin
   cp env.example .env
   nano .env  # Update with production values
   ```

3. **Deploy**:
   ```bash
   docker-compose up -d --build
   ```

4. **Access**:
   - Frontend: http://your-server-ip:3000
   - API: http://your-server-ip:5000

## Environment Variables

Key variables in `.env`:

```env
# Database
MYSQL_ROOT_PASSWORD=your_password
MYSQL_PASSWORD=your_password

# Ports
API_PORT=5000
FRONTEND_PORT=3000

# Frontend API URL (for browser requests)
VITE_API_BASE_URL=http://localhost:5000/api  # Local
# VITE_API_BASE_URL=http://your-server-ip:5000/api  # Production
```

## Important Notes

1. **Frontend Directory**: Your React app must be in the `frontend/` directory with:
   - `package.json`
   - `src/` folder
   - Build script configured

2. **API URL in Frontend**: 
   - For Vite: Use `import.meta.env.VITE_API_BASE_URL`
   - For CRA: Use `process.env.REACT_APP_API_URL`
   - These are set at build time, so rebuild container if changed

3. **CORS**: The API is configured to allow requests from:
   - `http://localhost:3000`
   - `http://localhost:5173`
   - `http://brandrin-frontend:80` (internal)
   - Add more in `Program.cs` if needed

4. **Build Output**: The Dockerfile automatically detects:
   - `dist/` (Vite)
   - `build/` (Create React App)

## Troubleshooting

**Frontend can't reach API?**
- Check API is running: `docker-compose ps`
- Verify API URL in frontend environment variables
- Check browser console for CORS errors
- Ensure API URL uses external address (not Docker service name)

**Services won't start?**
- Check logs: `docker-compose logs -f`
- Verify `.env` file exists and is configured
- Check Docker resources: `docker system df`

**Need to rebuild after code changes?**
```bash
docker-compose up -d --build
```

## Next Steps

1. Test locally first
2. Configure production environment variables
3. Deploy to Hostinger VPS
4. (Optional) Set up reverse proxy (Nginx) for domain
5. (Optional) Set up SSL certificate

For detailed instructions, see:
- `QUICK_DOCKER_START.md` - Quick reference
- `DOCKER_DEPLOYMENT.md` - Complete guide


