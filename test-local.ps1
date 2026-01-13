# Local Testing Script for Brandrin Docker Setup (PowerShell)
# This script helps test the Docker setup on your local Windows machine

param(
    [Parameter(Position=0)]
    [ValidateSet("start", "stop", "restart", "status", "test")]
    [string]$Action = "start"
)

$ErrorActionPreference = "Stop"

function Write-Log {
    param([string]$Message, [string]$Color = "Green")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Write-Host "[$timestamp] $Message" -ForegroundColor $Color
}

function Write-Error-Log {
    param([string]$Message)
    Write-Log $Message "Red"
    exit 1
}

function Write-Warning-Log {
    param([string]$Message)
    Write-Log $Message "Yellow"
}

function Write-Info-Log {
    param([string]$Message)
    Write-Log $Message "Cyan"
}

# Check prerequisites
function Test-Prerequisites {
    Write-Log "Checking prerequisites..."
    
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        Write-Error-Log "Docker is not installed. Please install Docker Desktop first."
    }
    
    try {
        docker info | Out-Null
    } catch {
        Write-Error-Log "Docker is not running. Please start Docker Desktop."
    }
    
    $composeAvailable = (Get-Command docker-compose -ErrorAction SilentlyContinue) -or 
                        (docker compose version 2>$null)
    
    if (-not $composeAvailable) {
        Write-Error-Log "Docker Compose is not available."
    }
    
    Write-Log "Prerequisites check passed."
}

# Setup .env file
function Setup-Env {
    if (-not (Test-Path ".env")) {
        Write-Warning-Log ".env file not found. Creating from .env.example..."
        if (Test-Path ".env.example") {
            Copy-Item ".env.example" ".env"
            Write-Info-Log ".env file created. Using default values for local testing."
        } else {
            Write-Error-Log ".env.example not found."
        }
    } else {
        Write-Info-Log ".env file exists."
    }
}

# Get Docker Compose command
function Get-ComposeCommand {
    if (Get-Command docker-compose -ErrorAction SilentlyContinue) {
        return "docker-compose"
    } else {
        return "docker", "compose"
    }
}

# Start services
function Start-Services {
    Write-Log "Starting Docker services for local testing..."
    
    $compose = Get-ComposeCommand
    
    # Stop any existing containers
    Write-Log "Stopping existing containers..."
    & $compose down 2>$null
    
    # Build and start services
    Write-Log "Building images..."
    & $compose -f docker-compose.yml -f docker-compose.dev.yml build
    
    Write-Log "Starting services..."
    & $compose -f docker-compose.yml -f docker-compose.dev.yml up -d
    
    Write-Log "Waiting for services to be ready..."
    Start-Sleep -Seconds 15
}

# Check service health
function Test-Services {
    Write-Log "Checking service health..."
    
    $compose = Get-ComposeCommand
    
    # Check MySQL
    $mysqlStatus = & $compose ps mysql 2>$null | Select-String "Up"
    if ($mysqlStatus) {
        Write-Log "✓ MySQL is running"
    } else {
        Write-Error-Log "✗ MySQL is not running"
    }
    
    # Check API
    $apiStatus = & $compose ps brandrin-api 2>$null | Select-String "Up"
    if ($apiStatus) {
        Write-Log "✓ Brandrin API is running"
        
        Start-Sleep -Seconds 5
        
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:5000/swagger/index.html" -UseBasicParsing -TimeoutSec 5
            if ($response.StatusCode -eq 200) {
                Write-Log "✓ API is responding correctly"
            }
        } catch {
            Write-Warning-Log "API container is running but not responding yet. It may need more time to start."
            Write-Info-Log "Check logs with: docker-compose logs brandrin-api"
        }
    } else {
        Write-Error-Log "✗ Brandrin API is not running"
    }
}

# Test API endpoints
function Test-Api {
    Write-Log "Testing API endpoints..."
    
    $apiUrl = "http://localhost:5000"
    
    # Test Swagger
    try {
        $response = Invoke-WebRequest -Uri "$apiUrl/swagger/index.html" -UseBasicParsing -TimeoutSec 5
        if ($response.StatusCode -eq 200) {
            Write-Log "✓ Swagger UI is accessible"
        }
    } catch {
        Write-Warning-Log "Swagger UI is not accessible"
    }
    
    Write-Info-Log "API URL: $apiUrl"
    Write-Info-Log "Swagger UI: $apiUrl/swagger"
}

# Show service information
function Show-Info {
    Write-Log "Service Information:"
    Write-Host ""
    
    $compose = Get-ComposeCommand
    & $compose ps
    Write-Host ""
    
    Write-Info-Log "Useful commands:"
    Write-Host "  View logs:        docker-compose logs -f"
    Write-Host "  View API logs:    docker-compose logs -f brandrin-api"
    Write-Host "  View MySQL logs:  docker-compose logs -f mysql"
    Write-Host "  Stop services:    docker-compose down"
    Write-Host "  Restart services: docker-compose restart"
    Write-Host ""
    Write-Info-Log "Access points:"
    Write-Host "  API:              http://localhost:5000"
    Write-Host "  Swagger:          http://localhost:5000/swagger"
    Write-Host "  MySQL:            localhost:3306"
    Write-Host "    User:           appuser"
    Write-Host "    Password:       apppass (or check .env)"
    Write-Host "    Database:       brandrindb"
}

# Stop services
function Stop-Services {
    Write-Log "Stopping services..."
    $compose = Get-ComposeCommand
    & $compose down
    Write-Log "Services stopped."
}

# Main execution
switch ($Action) {
    "start" {
        Test-Prerequisites
        Setup-Env
        Start-Services
        Test-Services
        Test-Api
        Show-Info
    }
    "stop" {
        Stop-Services
    }
    "restart" {
        Stop-Services
        Start-Sleep -Seconds 2
        Start-Services
        Test-Services
    }
    "status" {
        Test-Services
        Show-Info
    }
    "test" {
        Test-Api
    }
    default {
        Write-Host "Usage: .\test-local.ps1 {start|stop|restart|status|test}"
        Write-Host ""
        Write-Host "Commands:"
        Write-Host "  start    - Start all services and run tests"
        Write-Host "  stop     - Stop all services"
        Write-Host "  restart  - Restart all services"
        Write-Host "  status   - Check service status"
        Write-Host "  test     - Test API endpoints"
    }
}


