# Connecting React App to .NET API

## Overview

This guide explains how to connect the React frontend application to the .NET backend API.

## API Configuration

### React App Location
- Path: `C:\Users\ak616k\Desktop\Doc\Web\WebReact`

### .NET API Location
- Path: `C:\Users\ak616k\Desktop\Doc\Web\brandrin\brandrin`
- HTTP URL: `http://localhost:5199`
- HTTPS URL: `https://localhost:7106`
- API Base: `http://localhost:5199/api`

## Setup Steps

### 1. Update React API Configuration

The React app's API service is located at:
```
WebReact/src/services/api.ts
```

The default API base URL is set to:
```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5199/api";
```

### 2. Environment Variable (Optional)

Create a `.env` file in the React app root (`WebReact/.env`):

```env
VITE_API_BASE_URL=http://localhost:5199/api
```

Or for HTTPS:
```env
VITE_API_BASE_URL=https://localhost:7106/api
```

### 3. CORS Configuration

The .NET API is already configured to allow requests from:
- `http://localhost:5173` (Vite default)
- `http://localhost:3000` (Create React App default)
- `http://localhost:5174` (Alternative Vite port)

If your React app runs on a different port, update `Program.cs`:

```csharp
policy.WithOrigins("http://localhost:5173", "http://localhost:3000", "http://localhost:5174", "http://localhost:YOUR_PORT")
```

### 4. Start Both Applications

**Terminal 1 - Start .NET API:**
```bash
cd C:\Users\ak616k\Desktop\Doc\Web\brandrin\brandrin
dotnet run
```

The API will be available at:
- HTTP: `http://localhost:5199`
- HTTPS: `https://localhost:7106`
- Swagger: `http://localhost:5199/swagger`

**Terminal 2 - Start React App:**
```bash
cd C:\Users\ak616k\Desktop\Doc\Web\WebReact
npm run dev
```

The React app will typically run on:
- `http://localhost:5173` (Vite default)

## API Endpoints

### Authentication Endpoints (No Auth Required)
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Authentication Endpoints (Auth Required)
- `GET /api/auth/me` - Get current user

### Service Management Endpoints
- `GET /api/services` - Get all services
- `GET /api/services/{id}` - Get service by ID
- `GET /api/services/slug/{slug}` - Get service by slug
- `POST /api/services` - Create service
- `PUT /api/services/{id}` - Update service
- `DELETE /api/services/{id}` - Delete service

## Testing the Connection

### 1. Test API is Running

Open browser and navigate to:
```
http://localhost:5199/swagger
```

You should see the Swagger UI with all available endpoints.

### 2. Test from React App

The React app's API service (`api.ts`) already includes:
- Automatic token handling from localStorage
- Error handling with localStorage fallback
- Proper headers for authentication

### 3. Test Authentication Flow

1. **Register a user** from React app or Swagger:
   ```json
   POST /api/auth/register
   {
     "email": "test@example.com",
     "username": "testuser",
     "password": "password123",
     "firstName": "Test",
     "lastName": "User"
   }
   ```

2. **Login** to get a token:
   ```json
   POST /api/auth/login
   {
     "email": "test@example.com",
     "password": "password123"
   }
   ```

3. **Store token** in localStorage (React app does this automatically)

4. **Use authenticated endpoints** - token is automatically included

## Troubleshooting

### CORS Errors

If you see CORS errors in the browser console:

1. Check that the React app's origin is in the CORS policy in `Program.cs`
2. Verify the .NET API is running
3. Check browser console for specific CORS error messages

### Connection Refused

If you see "Connection refused" or "Failed to fetch":

1. Verify .NET API is running: `http://localhost:5199/swagger`
2. Check the API base URL in React app matches the .NET API URL
3. Check firewall settings

### 401 Unauthorized

If you get 401 errors on protected endpoints:

1. Ensure you've logged in and received a token
2. Check that the token is stored in localStorage under `auth.token`
3. Verify the token hasn't expired (default: 24 hours)
4. Check the Authorization header format: `Bearer <token>`

### Database Connection Issues

If the API can't connect to MySQL:

1. Ensure MySQL Docker container is running:
   ```bash
   docker ps | grep mysql
   ```

2. Verify connection string in `appsettings.json`:
   ```json
   "DefaultConnection": "Server=localhost;Port=3306;Database=brandrindb;User=appuser;Password=apppass;"
   ```

3. Test database connection:
   ```bash
   docker exec -it brandrin_mysql mysql -u appuser -papppass brandrindb
   ```

## Next Steps

1. ✅ API base URL configured
2. ✅ CORS configured
3. ✅ Authentication endpoints accessible without token
4. ✅ Token-based authentication for protected endpoints
5. 🔄 Test the connection from React app
6. 🔄 Implement login/register UI in React app
7. 🔄 Store and use JWT tokens in React app




