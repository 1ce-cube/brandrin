#!/bin/bash

# Brandrin Docker Deployment Script for Hostinger VPS
# This script handles deployment, updates, and maintenance

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="brandrin"
COMPOSE_FILE="docker-compose.yml"
ENV_FILE=".env"
BACKUP_DIR="./backups"
LOG_FILE="./deploy.log"

# Functions
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

# Check if running as root
if [ "$EUID" -eq 0 ]; then 
    warning "Running as root. Consider using a non-root user with sudo privileges."
fi

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    if ! command -v docker &> /dev/null; then
        error "Docker is not installed. Please install Docker first."
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose is not installed. Please install Docker Compose first."
    fi
    
    if [ ! -f "$COMPOSE_FILE" ]; then
        error "docker-compose.yml not found in current directory."
    fi
    
    if [ ! -f "$ENV_FILE" ]; then
        warning ".env file not found. Creating from .env.example..."
        if [ -f ".env.example" ]; then
            cp .env.example .env
            warning "Please update .env file with your production values before continuing."
            exit 1
        else
            error ".env.example not found. Please create .env file manually."
        fi
    fi
    
    log "Prerequisites check passed."
}

# Backup database
backup_database() {
    log "Creating database backup..."
    
    mkdir -p "$BACKUP_DIR"
    BACKUP_FILE="$BACKUP_DIR/backup_$(date +%Y%m%d_%H%M%S).sql"
    
    docker-compose exec -T mysql mysqldump -u root -p"${MYSQL_ROOT_PASSWORD:-root}" \
        "${MYSQL_DATABASE:-brandrindb}" > "$BACKUP_FILE" 2>/dev/null || {
        warning "Database backup failed. Continuing anyway..."
    }
    
    if [ -f "$BACKUP_FILE" ] && [ -s "$BACKUP_FILE" ]; then
        log "Database backup created: $BACKUP_FILE"
        # Keep only last 7 backups
        ls -t "$BACKUP_DIR"/backup_*.sql | tail -n +8 | xargs -r rm
    fi
}

# Pull latest code (if using git)
pull_latest_code() {
    if [ -d ".git" ]; then
        log "Pulling latest code from repository..."
        git pull || warning "Git pull failed. Continuing with current code..."
    fi
}

# Build and deploy
deploy() {
    log "Starting deployment..."
    
    # Stop existing containers
    log "Stopping existing containers..."
    docker-compose down || true
    
    # Pull latest images (if using pre-built images)
    log "Pulling latest Docker images..."
    docker-compose pull || warning "Some images could not be pulled. Will build locally."
    
    # Build images
    log "Building Docker images..."
    docker-compose build --no-cache
    
    # Start services
    log "Starting services..."
    docker-compose up -d
    
    # Wait for services to be healthy
    log "Waiting for services to be healthy..."
    sleep 10
    
    # Check service status
    check_services
    
    log "Deployment completed successfully!"
    log "API is available at: http://localhost:${API_PORT:-5000}"
    log "Swagger UI: http://localhost:${API_PORT:-5000}/swagger"
}

# Check service health
check_services() {
    log "Checking service health..."
    
    # Check MySQL
    if docker-compose ps mysql | grep -q "Up"; then
        log "MySQL is running"
    else
        error "MySQL is not running"
    fi
    
    # Check API
    if docker-compose ps brandrin-api | grep -q "Up"; then
        log "Brandrin API is running"
        
        # Wait a bit more and check if API responds
        sleep 5
        if curl -f -s http://localhost:${API_PORT:-5000}/swagger/index.html > /dev/null 2>&1; then
            log "API is responding correctly"
        else
            warning "API container is running but not responding. Check logs with: docker-compose logs brandrin-api"
        fi
    else
        error "Brandrin API is not running"
    fi
}

# Show logs
show_logs() {
    docker-compose logs -f "$@"
}

# Stop services
stop_services() {
    log "Stopping all services..."
    docker-compose down
    log "Services stopped."
}

# Start services
start_services() {
    log "Starting all services..."
    docker-compose up -d
    log "Services started."
}

# Restart services
restart_services() {
    log "Restarting all services..."
    docker-compose restart
    log "Services restarted."
}

# Show status
show_status() {
    log "Service status:"
    docker-compose ps
    echo ""
    log "Resource usage:"
    docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}" \
        $(docker-compose ps -q)
}

# Clean up
cleanup() {
    log "Cleaning up unused Docker resources..."
    docker system prune -f
    log "Cleanup completed."
}

# Main menu
main() {
    case "${1:-deploy}" in
        deploy)
            check_prerequisites
            backup_database
            pull_latest_code
            deploy
            ;;
        start)
            check_prerequisites
            start_services
            ;;
        stop)
            stop_services
            ;;
        restart)
            check_prerequisites
            restart_services
            ;;
        status)
            show_status
            ;;
        logs)
            show_logs "${@:2}"
            ;;
        backup)
            check_prerequisites
            backup_database
            ;;
        cleanup)
            cleanup
            ;;
        *)
            echo "Usage: $0 {deploy|start|stop|restart|status|logs|backup|cleanup}"
            echo ""
            echo "Commands:"
            echo "  deploy   - Full deployment (backup, build, deploy)"
            echo "  start    - Start all services"
            echo "  stop     - Stop all services"
            echo "  restart  - Restart all services"
            echo "  status   - Show service status and resource usage"
            echo "  logs     - Show logs (optionally specify service: mysql, brandrin-api)"
            echo "  backup   - Create database backup"
            echo "  cleanup  - Clean up unused Docker resources"
            exit 1
            ;;
    esac
}

main "$@"


