# Changelog

## [2.0.0] - Refactoring and Authentication

### Added
- ✅ **One Class Per File**: Split all model classes into separate files
  - `Service.cs`, `ServiceHero.cs`, `ServiceAbout.cs`, etc.
- ✅ **One Table Per SQL Script**: Split SQL scripts into individual files
  - `01_Services.sql`, `02_ServiceHero.sql`, etc.
- ✅ **Authentication System**:
  - User model and repository
  - JWT authentication
  - Login API endpoint (`POST /api/auth/login`)
  - User registration API endpoint (`POST /api/auth/register`)
  - Get current user endpoint (`GET /api/auth/me`)
- ✅ **Microservices Architecture Documentation**
  - Complete guide for migrating to microservices
  - Service breakdown strategy
  - Docker Compose configuration
  - API Gateway setup

### Changed
- Refactored `Service.cs` into 10 separate class files
- Refactored SQL scripts into 11 individual table scripts
- Added JWT authentication packages
- Updated `Program.cs` with JWT configuration
- Added `Users` table to database schema

### Security
- Password hashing using BCrypt
- JWT token-based authentication
- Secure password validation

## [1.0.0] - Initial Release

### Added
- Service Management API
- Entity Framework Core with MySQL
- Repository Pattern implementation
- Service Layer with SOLID principles
- CRUD operations for services
- Database scripts




