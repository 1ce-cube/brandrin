#!/bin/bash

# Local Testing Script for Brandrin Docker Setup
# This script helps test the Docker setup on your local machine

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log() {
    echo -e "${GREEN}[TEST]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    if ! command -v docker &> /dev/null; then
        error "Docker is not installed. Please install Docker Desktop first."
    fi
    
    if ! docker info &> /dev/null; then
        error "Docker is not running. Please start Docker Desktop."
    fi
    
    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        error "Docker Compose is not installed."
    fi
    
    log "Prerequisites check passed."
}

# Create .env file if it doesn't exist
setup_env() {
    if [ ! -f ".env" ]; then
        warning ".env file not found. Creating from .env.example..."
        if [ -f ".env.example" ]; then
            cp .env.example .env
            info ".env file created. Using default values for local testing."
        else
            error ".env.example not found."
        fi
    else
        info ".env file exists."
    fi
}

# Start services
start_services() {
    log "Starting Docker services for local testing..."
    
    # Use docker-compose or docker compose based on what's available
    if command -v docker-compose &> /dev/null; then
        COMPOSE_CMD="docker-compose"
    else
        COMPOSE_CMD="docker compose"
    fi
    
    # Stop any existing containers
    $COMPOSE_CMD down 2>/dev/null || true
    
    # Build and start services
    log "Building images..."
    $COMPOSE_CMD -f docker-compose.yml -f docker-compose.dev.yml build
    
    log "Starting services..."
    $COMPOSE_CMD -f docker-compose.yml -f docker-compose.dev.yml up -d
    
    log "Waiting for services to be ready..."
    sleep 15
}

# Check service health
check_services() {
    log "Checking service health..."
    
    if command -v docker-compose &> /dev/null; then
        COMPOSE_CMD="docker-compose"
    else
        COMPOSE_CMD="docker compose"
    fi
    
    # Check MySQL
    if $COMPOSE_CMD ps mysql | grep -q "Up"; then
        log "✓ MySQL is running"
    else
        error "✗ MySQL is not running"
    fi
    
    # Check API
    if $COMPOSE_CMD ps brandrin-api | grep -q "Up"; then
        log "✓ Brandrin API is running"
        
        # Wait a bit more and check if API responds
        sleep 5
        if curl -f -s http://localhost:5000/swagger/index.html > /dev/null 2>&1; then
            log "✓ API is responding correctly"
        else
            warning "API container is running but not responding yet. It may need more time to start."
            info "Check logs with: docker-compose logs brandrin-api"
        fi
    else
        error "✗ Brandrin API is not running"
    fi
}

# Test API endpoints
test_api() {
    log "Testing API endpoints..."
    
    API_URL="http://localhost:5000"
    
    # Test Swagger
    if curl -f -s "$API_URL/swagger/index.html" > /dev/null 2>&1; then
        log "✓ Swagger UI is accessible"
    else
        warning "Swagger UI is not accessible"
    fi
    
    # Test API health (if endpoint exists)
    if curl -f -s "$API_URL/api" > /dev/null 2>&1; then
        log "✓ API base endpoint is responding"
    else
        info "API base endpoint test skipped (may not exist)"
    fi
    
    info "API URL: $API_URL"
    info "Swagger UI: $API_URL/swagger"
}

# Show service information
show_info() {
    log "Service Information:"
    echo ""
    
    if command -v docker-compose &> /dev/null; then
        COMPOSE_CMD="docker-compose"
    else
        COMPOSE_CMD="docker compose"
    fi
    
    $COMPOSE_CMD ps
    echo ""
    
    info "Useful commands:"
    echo "  View logs:        $COMPOSE_CMD logs -f"
    echo "  View API logs:    $COMPOSE_CMD logs -f brandrin-api"
    echo "  View MySQL logs:  $COMPOSE_CMD logs -f mysql"
    echo "  Stop services:    $COMPOSE_CMD down"
    echo "  Restart services: $COMPOSE_CMD restart"
    echo ""
    info "Access points:"
    echo "  API:              http://localhost:5000"
    echo "  Swagger:          http://localhost:5000/swagger"
    echo "  MySQL:            localhost:3306"
    echo "    User:           appuser"
    echo "    Password:       apppass (or check .env)"
    echo "    Database:       brandrindb"
}

# Stop services
stop_services() {
    log "Stopping services..."
    
    if command -v docker-compose &> /dev/null; then
        docker-compose down
    else
        docker compose down
    fi
    
    log "Services stopped."
}

# Main menu
main() {
    case "${1:-start}" in
        start)
            check_prerequisites
            setup_env
            start_services
            check_services
            test_api
            show_info
            ;;
        stop)
            stop_services
            ;;
        restart)
            stop_services
            sleep 2
            start_services
            check_services
            ;;
        status)
            check_services
            show_info
            ;;
        test)
            test_api
            ;;
        *)
            echo "Usage: $0 {start|stop|restart|status|test}"
            echo ""
            echo "Commands:"
            echo "  start    - Start all services and run tests"
            echo "  stop     - Stop all services"
            echo "  restart  - Restart all services"
            echo "  status   - Check service status"
            echo "  test     - Test API endpoints"
            exit 1
            ;;
    esac
}

main "$@"


