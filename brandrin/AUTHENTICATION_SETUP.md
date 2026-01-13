# Authentication Setup

## Overview

The API uses JWT (JSON Web Token) authentication. Some endpoints require authentication, while others (like login and registration) are publicly accessible.

## Public Endpoints (No Authentication Required)

These endpoints can be called without an authentication token:

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

These are marked with `[AllowAnonymous]` attribute.

## Protected Endpoints (Authentication Required)

These endpoints require a valid JWT token in the Authorization header:

- `GET /api/auth/me` - Get current user information
- `POST /api/services` - Create new service
- `PUT /api/services/{id}` - Update service
- `DELETE /api/services/{id}` - Delete service

## Public Service Endpoints (No Authentication Required)

These service endpoints are currently public (can be made protected if needed):

- `GET /api/services` - Get all services
- `GET /api/services/{id}` - Get service by ID
- `GET /api/services/slug/{slug}` - Get service by slug

## How to Use Authentication

### 1. Register a User

```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "testuser",
  "password": "password123",
  "firstName": "Test",
  "lastName": "User"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "...",
  "expiresAt": "2024-01-01T12:00:00Z",
  "user": { ... }
}
```

### 2. Login

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Response: Same as registration (includes token)

### 3. Use Token in Requests

Include the token in the Authorization header:

```bash
GET /api/auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Token Format

The token should be included in the Authorization header as:
```
Authorization: Bearer <your-jwt-token>
```

## Token Expiration

Default token expiration is 24 hours (1440 minutes). This can be configured in `appsettings.json`:

```json
{
  "JwtSettings": {
    "ExpirationMinutes": "1440"
  }
}
```

## Security Notes

1. **Password Hashing**: Passwords are hashed using Microsoft's native PBKDF2 (Rfc2898DeriveBytes) algorithm, the same used by ASP.NET Core Identity
2. **Token Security**: JWT tokens are signed and validated
3. **HTTPS**: Use HTTPS in production to protect tokens in transit
4. **Token Storage**: Store tokens securely (not in localStorage for production apps)

## Protecting Additional Endpoints

To protect service management endpoints, add `[Authorize]` attribute:

```csharp
[HttpPost]
[Authorize]
public async Task<ActionResult<ServiceConfigDto>> CreateService([FromBody] ServiceConfigDto dto)
{
    // ...
}
```

## Testing in Swagger

1. Register or login to get a token
2. Click the "Authorize" button in Swagger UI
3. Enter: `Bearer <your-token>`
4. Click "Authorize"
5. All protected endpoints will now include the token automatically

