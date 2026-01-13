# API Connection Guide

This document explains how the React application connects to the .NET API backend.

## Overview

The React application is now fully connected to the .NET API backend running at `http://localhost:5199`. The API is connected to a MySQL database.

## API Configuration

### Environment Variables

Create a `.env` file in the root directory of the React app with the following:

```env
VITE_API_BASE_URL=http://localhost:5199/api
```

**Note:** The default API URL is `http://localhost:5199/api` if the environment variable is not set.

### .NET API Port

The .NET API runs on:
- **HTTP:** `http://localhost:5199`
- **HTTPS:** `https://localhost:7106` (if using HTTPS)

Make sure your `.env` file matches the port your .NET API is running on.

## API Services

### Authentication API (`src/services/authApi.ts`)

Handles all authentication-related API calls:

- **Login:** `POST /api/auth/login`
  - Request: `{ email: string, password: string }`
  - Response: `{ token: string, refreshToken: string, expiresAt: string, user: UserDto }`

- **Register:** `POST /api/auth/register`
  - Request: `{ email: string, username: string, password: string, firstName?: string, lastName?: string }`
  - Response: `{ token: string, refreshToken: string, expiresAt: string, user: UserDto }`

- **Get Current User:** `GET /api/auth/me`
  - Requires: Bearer token in Authorization header
  - Response: `UserDto`

### Service Management API (`src/services/api.ts`)

Handles service management operations:

- **Get All Services:** `GET /api/services`
- **Get Service by ID:** `GET /api/services/{id}`
- **Get Service by Slug:** `GET /api/services/slug/{slug}`
- **Create Service:** `POST /api/services`
- **Update Service:** `PUT /api/services/{id}`
- **Delete Service:** `DELETE /api/services/{id}`

## Authentication Flow

1. **Login/Register:** User credentials are sent to the .NET API
2. **Token Storage:** JWT token is received and stored in localStorage
3. **API Calls:** All subsequent API calls include the token in the Authorization header
4. **Token Validation:** Token expiration is checked on app load

## Redux State Management

The authentication state is managed through Redux:

- **State:** `src/store/slices/authSlice.ts`
- **Actions:**
  - `loginAsync(email, password)` - Login user
  - `registerAsync(userData)` - Register new user
  - `logout()` - Logout user
  - `clearError()` - Clear error messages

## CORS Configuration

The .NET API is configured to allow requests from:
- `http://localhost:5173` (Vite default)
- `http://localhost:3000` (Current React app port)
- `http://localhost:5174` (Alternative Vite port)

If you're using a different port, update the CORS configuration in the .NET API's `Program.cs` file.

## Database Connection

The .NET API connects to MySQL using the connection string in `appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=brandrindb;User=appuser;Password=apppass;"
  }
}
```

Make sure:
1. MySQL is running
2. The database `brandrindb` exists
3. The user credentials match your MySQL setup

## Setup Instructions

### 1. Start MySQL Database

Ensure MySQL is running and the database is created.

### 2. Start .NET API

Navigate to the .NET API directory:
```bash
cd C:\Users\ak616k\Desktop\Doc\Web\brandrin\brandrin\brandrin
dotnet run
```

The API will be available at `http://localhost:5199`

### 3. Configure React App

Create a `.env` file in the React app root:
```env
VITE_API_BASE_URL=http://localhost:5199/api
```

### 4. Start React App

```bash
npm run dev
```

The React app will be available at `http://localhost:3000`

## Testing the Connection

1. **Test Login:**
   - Navigate to `/login`
   - Use a registered email and password
   - Check browser console for any errors

2. **Test Registration:**
   - Navigate to `/create-user`
   - Fill in the form with:
     - Email (must be valid email format)
     - Username (min 3 characters)
     - Password (min 6 characters)
   - Submit and verify user is created

3. **Test Service Management:**
   - Login first
   - Navigate to service management page
   - Try creating/updating services

## Troubleshooting

### CORS Errors

If you see CORS errors in the browser console:
1. Check that the React app port is in the CORS allowed origins in `Program.cs`
2. Verify the API is running
3. Check browser console for specific CORS error messages

### Connection Refused

If you see "Failed to fetch" errors:
1. Verify the .NET API is running
2. Check the API URL in `.env` matches the actual API port
3. Verify the API is accessible at the configured URL

### Authentication Errors

If login/registration fails:
1. Check the API logs for error messages
2. Verify the database connection is working
3. Check that the user exists in the database (for login)
4. Verify email format is correct

### Token Expiration

Tokens expire after 24 hours (1440 minutes). If you get unauthorized errors:
1. Logout and login again
2. Check token expiration in localStorage
3. Verify JWT settings in `appsettings.json`

## API Documentation

The .NET API includes Swagger documentation:
- **Swagger UI:** `http://localhost:5199/swagger`
- Use this to test API endpoints directly

## Notes

- The React app falls back to localStorage if the API is unavailable (for development)
- JWT tokens are stored in localStorage under the `auth` key
- All API calls automatically include the authentication token when available
- The API base URL can be changed via the `VITE_API_BASE_URL` environment variable



