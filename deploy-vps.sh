#!/bin/bash

# Hostinger VPS Deployment Script for Brandrin
# This script helps deploy the .NET API and React frontend on a VPS

set -e  # Exit on error

echo "=========================================="
echo "Brandrin VPS Deployment Script"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Docker is not installed. Please install Docker first.${NC}"
    echo "Run: curl -fsSL https://get.docker.com -o get-docker.sh && sudo sh get-docker.sh"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}Docker Compose is not installed. Please install Docker Compose first.${NC}"
    exit 1
fi

# Check if .env.vps exists
if [ ! -f ".env.vps" ]; then
    echo -e "${YELLOW}Warning: .env.vps file not found!${NC}"
    echo "Creating .env.vps from template..."
    
    if [ -f ".env.vps.example" ]; then
        cp .env.vps.example .env.vps
        echo -e "${GREEN}Created .env.vps from template.${NC}"
        echo -e "${YELLOW}Please edit .env.vps with your actual configuration before continuing!${NC}"
        echo ""
        read -p "Press Enter after you've configured .env.vps, or Ctrl+C to exit..."
    else
        echo -e "${RED}Error: .env.vps.example not found!${NC}"
        exit 1
    fi
fi

# Load environment variables
export $(grep -v '^#' .env.vps | xargs)

# Detect MySQL host IP
echo "Detecting MySQL connection method..."
if [ -z "$MYSQL_HOST" ] || [ "$MYSQL_HOST" == "host.docker.internal" ]; then
    # Try to get Docker bridge gateway IP
    DOCKER_GATEWAY=$(docker network inspect bridge | grep -oP '"Gateway": "\K[^"]+' | head -1 || echo "172.17.0.1")
    echo -e "${YELLOW}Using Docker gateway IP: $DOCKER_GATEWAY${NC}"
    echo -e "${YELLOW}If MySQL connection fails, update MYSQL_HOST in .env.vps with your VPS IP${NC}"
fi

# Create images directory if it doesn't exist
mkdir -p ./brandrin/wwwroot/images
chmod -R 755 ./brandrin/wwwroot/images

echo ""
echo "=========================================="
echo "Building and starting containers..."
echo "=========================================="
echo ""

# Build and start containers
docker-compose -f docker-compose.vps.yml --env-file .env.vps up -d --build

echo ""
echo "=========================================="
echo "Waiting for services to start..."
echo "=========================================="
sleep 10

# Check container status
echo ""
echo "=========================================="
echo "Container Status:"
echo "=========================================="
docker-compose -f docker-compose.vps.yml ps

echo ""
echo "=========================================="
echo "Checking service health..."
echo "=========================================="

# Check API health
echo -n "API Health: "
if curl -f -s http://localhost:${API_PORT:-5000}/swagger/index.html > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Healthy${NC}"
else
    echo -e "${YELLOW}⚠ Not responding yet (may need more time)${NC}"
fi

# Check Frontend health
echo -n "Frontend Health: "
if curl -f -s http://localhost:${FRONTEND_PORT:-80}/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Healthy${NC}"
else
    echo -e "${YELLOW}⚠ Not responding yet (may need more time)${NC}"
fi

echo ""
echo "=========================================="
echo "Deployment Complete!"
echo "=========================================="
echo ""
echo "Services are running:"
echo "  - API: http://localhost:${API_PORT:-5000}"
echo "  - API Swagger: http://localhost:${API_PORT:-5000}/swagger"
echo "  - Frontend: http://localhost:${FRONTEND_PORT:-80}"
echo ""
echo "Useful commands:"
echo "  - View logs: docker-compose -f docker-compose.vps.yml logs -f"
echo "  - Stop: docker-compose -f docker-compose.vps.yml down"
echo "  - Restart: docker-compose -f docker-compose.vps.yml restart"
echo ""
echo -e "${YELLOW}Note: Make sure your firewall allows ports ${API_PORT:-5000} and ${FRONTEND_PORT:-80}${NC}"
echo ""

