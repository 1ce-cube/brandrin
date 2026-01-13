# Production-optimized Dockerfile for Brandrin API
# Multi-stage build for smaller image size

# Base stage - runtime image
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 8080

# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src

# Copy csproj and restore dependencies (layer caching optimization)
COPY ["brandrin/brandrin.csproj", "brandrin/"]
# Clean restore to avoid any Windows path issues
RUN dotnet restore "brandrin/brandrin.csproj" --force

# Copy source code (excluding obj/bin folders via .dockerignore)
COPY . .
WORKDIR "/src/brandrin"

# Clean any obj/bin folders and do a fresh build (will restore again with Linux paths)
RUN rm -rf obj bin 2>/dev/null || true
RUN dotnet build "brandrin.csproj" -c $BUILD_CONFIGURATION -o /app/build

# Publish stage
FROM build AS publish
ARG BUILD_CONFIGURATION=Release
RUN dotnet publish "brandrin.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

# Final stage - production image
FROM base AS final
WORKDIR /app

# Install curl for health checks (as root)
RUN apt-get update && \
    apt-get install -y --no-install-recommends curl && \
    rm -rf /var/lib/apt/lists/*

# Create non-root user for security
RUN groupadd -r appuser && useradd -r -g appuser appuser

# Copy published files
COPY --from=publish /app/publish .

# Create images directory and set permissions
RUN mkdir -p /app/wwwroot/images && \
    chown -R appuser:appuser /app && \
    chmod -R 755 /app

# Set default CORS configuration (can be overridden by docker-compose)
# Default allows localhost and common development origins
ENV CORS_ALLOWED_ORIGINS=http://localhost,http://localhost:80,http://localhost:3000,http://localhost:5173,http://127.0.0.1,http://127.0.0.1:80

# Switch to non-root user
USER appuser

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8080/swagger/index.html || exit 1

ENTRYPOINT ["dotnet", "brandrin.dll"]