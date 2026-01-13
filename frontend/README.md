# Frontend Docker Setup

This directory contains the React frontend application that will be containerized with Docker.

## Structure

```
frontend/
├── Dockerfile          # Multi-stage Docker build
├── nginx.conf         # Nginx configuration for serving React app
├── package.json       # Node.js dependencies
├── src/               # React source code
└── public/            # Static assets
```

## Setup Instructions

1. **Place your React app here**: Copy your React application files into this directory.

2. **Update API URL**: Make sure your React app uses environment variables for the API URL:
   - For Vite: Use `import.meta.env.VITE_API_BASE_URL`
   - For Create React App: Use `process.env.REACT_APP_API_URL`

3. **Build Script**: Ensure your `package.json` has a build script:
   ```json
   {
     "scripts": {
       "build": "vite build"  // or "react-scripts build" for CRA
     }
   }
   ```

4. **Build Output**: The build output should be in:
   - Vite: `dist/` directory
   - Create React App: `build/` directory

   If your build output is in a different directory, update the Dockerfile accordingly.

## Environment Variables

The frontend container uses these environment variables (set in `.env` file in project root):

- `VITE_API_BASE_URL`: API base URL for Vite apps
- `REACT_APP_API_URL`: API base URL for Create React App

These are injected at build time, so you need to rebuild the container if you change them.

## Testing Locally

1. Build the Docker image:
   ```bash
   docker build -t brandrin-frontend ./frontend
   ```

2. Run the container:
   ```bash
   docker run -p 3000:80 brandrin-frontend
   ```

3. Access at: http://localhost:3000

## Production Build

The Dockerfile uses a multi-stage build:
1. **Build stage**: Compiles your React app
2. **Production stage**: Serves the built app with Nginx

This results in a small, optimized production image.


