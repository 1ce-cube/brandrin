# Swagger API Documentation Setup

## Overview

Swagger UI is configured to automatically open in your browser when you run the application. It provides an interactive interface to test all API endpoints.

## Accessing Swagger

### Automatic Launch
When you run the application using Visual Studio or `dotnet run`, Swagger will automatically open in your browser at:
- **HTTP**: `http://localhost:5199/swagger`
- **HTTPS**: `https://localhost:7106/swagger`

### Manual Access
If the browser doesn't open automatically, navigate to:
```
http://localhost:5199/swagger
```

## Features

### 1. JWT Authentication Support
Swagger UI includes JWT Bearer token authentication:
1. Click the **"Authorize"** button at the top right
2. Enter your JWT token in the format: `Bearer <your-token>`
3. Click **"Authorize"** to authenticate
4. All authenticated endpoints will now include the token automatically

### 2. Testing Endpoints
- **Try it out**: Click on any endpoint to expand it
- **Execute**: Click "Try it out" button, fill in parameters, then click "Execute"
- **View Response**: See the response code, headers, and body

### 3. API Documentation
- All endpoints are documented with descriptions
- Request/response schemas are visible
- Example values are provided where applicable

## Available Endpoints

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user (requires authentication)

### Service Management Endpoints
- `GET /api/services` - Get all services
- `GET /api/services/{id}` - Get service by ID
- `GET /api/services/slug/{slug}` - Get service by slug
- `POST /api/services` - Create new service (requires authentication)
- `PUT /api/services/{id}` - Update service (requires authentication)
- `DELETE /api/services/{id}` - Delete service (requires authentication)

## Testing Authentication Flow

1. **Register a new user**:
   - Go to `POST /api/auth/register`
   - Click "Try it out"
   - Enter user details:
     ```json
     {
       "email": "user@example.com",
       "username": "testuser",
       "password": "password123",
       "firstName": "Test",
       "lastName": "User"
     }
     ```
   - Click "Execute"
   - Copy the `token` from the response

2. **Authorize in Swagger**:
   - Click the "Authorize" button
   - Enter: `Bearer <your-token>`
   - Click "Authorize"
   - Close the dialog

3. **Test authenticated endpoints**:
   - Now you can test endpoints that require authentication
   - The token will be automatically included in requests

## Configuration

Swagger is configured in `Program.cs`:
- Enabled in Development environment by default
- JWT Bearer authentication is integrated
- Enhanced UI with better navigation and filtering

## Troubleshooting

### Swagger not opening automatically
- Check `launchSettings.json` has `"launchBrowser": true`
- Verify `"launchUrl": "swagger"` is set
- Manually navigate to `http://localhost:5199/swagger`

### Authentication not working
- Ensure you're using the correct token format: `Bearer <token>`
- Check that the token hasn't expired
- Verify JWT settings in `appsettings.json`

### CORS errors in Swagger
- Swagger runs on the same origin as the API, so CORS shouldn't be an issue
- If testing from a different origin, ensure CORS is configured in `Program.cs`

## Production Considerations

By default, Swagger is enabled in all environments. For production:
- Consider disabling Swagger or restricting access
- Update the condition in `Program.cs` to only enable in Development:
  ```csharp
  if (app.Environment.IsDevelopment())
  {
      // Swagger configuration
  }
  ```




