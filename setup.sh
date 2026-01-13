#!/bin/bash

# Initial Setup Script for Brandrin on Hostinger VPS
# Run this script once to set up the server environment

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log() {
    echo -e "${GREEN}[SETUP]${NC} $1"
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

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    error "This setup script must be run as root or with sudo"
fi

log "Starting Brandrin VPS Setup..."

# Update system packages
log "Updating system packages..."
apt-get update -y
apt-get upgrade -y

# Install required packages
log "Installing required packages..."
apt-get install -y \
    curl \
    wget \
    git \
    unzip \
    software-properties-common \
    apt-transport-https \
    ca-certificates \
    gnupg \
    lsb-release

# Install Docker
if ! command -v docker &> /dev/null; then
    log "Installing Docker..."
    
    # Add Docker's official GPG key
    install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    chmod a+r /etc/apt/keyrings/docker.gpg
    
    # Set up Docker repository
    echo \
      "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
      $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null
    
    # Install Docker Engine
    apt-get update -y
    apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    
    log "Docker installed successfully"
else
    info "Docker is already installed"
fi

# Install Docker Compose (standalone if not using plugin)
if ! docker compose version &> /dev/null && ! command -v docker-compose &> /dev/null; then
    log "Installing Docker Compose..."
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    log "Docker Compose installed successfully"
else
    info "Docker Compose is already installed"
fi

# Start and enable Docker
log "Starting Docker service..."
systemctl start docker
systemctl enable docker

# Add current user to docker group (if not root)
if [ -n "$SUDO_USER" ]; then
    log "Adding $SUDO_USER to docker group..."
    usermod -aG docker "$SUDO_USER"
    warning "User $SUDO_USER added to docker group. You may need to log out and back in for this to take effect."
fi

# Configure firewall (if ufw is installed)
if command -v ufw &> /dev/null; then
    log "Configuring firewall..."
    ufw allow 22/tcp   # SSH
    ufw allow 80/tcp   # HTTP
    ufw allow 443/tcp  # HTTPS
    ufw allow 5000/tcp # API (adjust if needed)
    ufw --force enable
    info "Firewall configured. Ports 22, 80, 443, and 5000 are open."
else
    warning "UFW not found. Please configure your firewall manually."
fi

# Create project directory structure
PROJECT_DIR="/opt/brandrin"
log "Creating project directory: $PROJECT_DIR"
mkdir -p "$PROJECT_DIR"
mkdir -p "$PROJECT_DIR/backups"
mkdir -p "$PROJECT_DIR/logs"

# Set up log rotation
log "Setting up log rotation..."
cat > /etc/logrotate.d/brandrin << EOF
$PROJECT_DIR/logs/*.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    notifempty
    create 0644 root root
}
EOF

# Create systemd service for auto-start (optional)
log "Creating systemd service for auto-start..."
cat > /etc/systemd/system/brandrin.service << EOF
[Unit]
Description=Brandrin Docker Compose Application
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=$PROJECT_DIR
ExecStart=/usr/bin/docker compose up -d
ExecStop=/usr/bin/docker compose down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
EOF

# Enable but don't start (user will start manually after deployment)
systemctl daemon-reload
systemctl enable brandrin.service
info "Systemd service created and enabled (not started yet)"

# Install monitoring tools (optional)
log "Installing monitoring tools..."
apt-get install -y htop net-tools

# Create deployment user (optional, recommended for security)
read -p "Do you want to create a dedicated deployment user? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    DEPLOY_USER="brandrin-deploy"
    log "Creating deployment user: $DEPLOY_USER"
    useradd -m -s /bin/bash "$DEPLOY_USER"
    usermod -aG docker "$DEPLOY_USER"
    
    # Set up SSH key directory
    mkdir -p "/home/$DEPLOY_USER/.ssh"
    chmod 700 "/home/$DEPLOY_USER/.ssh"
    chown -R "$DEPLOY_USER:$DEPLOY_USER" "/home/$DEPLOY_USER/.ssh"
    
    info "Deployment user created. Add your SSH public key to /home/$DEPLOY_USER/.ssh/authorized_keys"
fi

# Summary
log "Setup completed successfully!"
echo ""
info "Next steps:"
echo "  1. Copy your project files to $PROJECT_DIR"
echo "  2. Create .env file from .env.example and configure it"
echo "  3. Run ./deploy.sh deploy to deploy the application"
echo "  4. Configure reverse proxy (nginx) if needed"
echo ""
info "Useful commands:"
echo "  - Check status: docker compose ps"
echo "  - View logs: docker compose logs -f"
echo "  - Stop services: docker compose down"
echo "  - Start services: docker compose up -d"
echo ""
warning "Remember to:"
echo "  - Update .env file with secure passwords"
echo "  - Configure firewall rules"
echo "  - Set up SSL/TLS certificates"
echo "  - Configure reverse proxy for production"


