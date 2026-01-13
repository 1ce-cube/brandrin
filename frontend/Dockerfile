# Multi-stage build for React Frontend with Vite
# Stage 1: Build the React application using Vite
FROM node:18-alpine AS build

WORKDIR /app

# Accept build arguments for environment variables
# Vite requires VITE_ prefix for environment variables
ARG VITE_API_BASE_URL
ARG VITE_API_URL

# Set as environment variables for the build process
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_API_URL=${VITE_API_URL}
# Set Node memory limit to prevent OOM errors (set early for npm install)
ENV NODE_OPTIONS="--max-old-space-size=4096"
# Disable telemetry for faster builds
ENV CI=true

# Copy package files
COPY package*.json ./

# Install dependencies (including devDependencies for Vite)
# Using npm ci for faster, more reliable builds (requires package-lock.json to be in sync)
# Note: NODE_ENV is NOT set to production here so devDependencies (like Vite) are installed
RUN npm ci

# Set NODE_ENV to production after installing dependencies
ENV NODE_ENV=production

# Copy source code
COPY . .

# Build the application using Vite
# Vite build outputs to 'dist/' directory
RUN echo "=== Building React application with Vite ===" && \
    echo "Node version:" && node --version && \
    echo "NPM version:" && npm --version && \
    echo "Current directory:" && pwd && \
    echo "Listing files before build:" && ls -la && \
    echo "Checking for index.html:" && ls -la index.html && \
    echo "Checking for src directory:" && ls -la src/ && \
    echo "Checking for vite.config.ts:" && ls -la vite.config.ts && \
    echo "Environment variables:" && \
    echo "  VITE_API_BASE_URL=${VITE_API_BASE_URL}" && \
    echo "  VITE_API_URL=${VITE_API_URL}" && \
    echo "Starting Vite build process..." && \
    npm run build && \
    echo "=== Vite build completed successfully! ===" && \
    echo "Listing files after build:" && ls -la && \
    echo "Checking for dist directory:" && \
    if [ -d "dist" ]; then \
        echo "✓ dist directory found!" && \
        ls -la dist/ && \
        echo "File count in dist:" && find dist -type f | wc -l && \
        echo "Checking for index.html in dist:" && ls -la dist/index.html; \
    else \
        echo "ERROR: dist directory not found after Vite build!" && \
        echo "Current directory contents:" && ls -la && \
        exit 1; \
    fi

# Stage 2: Serve with Nginx
FROM nginx:alpine

# Copy built files from build stage (Vite outputs to dist/)
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]

