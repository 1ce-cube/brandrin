# Native Microsoft Libraries Usage

## Overview

This project uses only native Microsoft libraries and .NET built-in functionality, avoiding third-party dependencies where possible.

## Libraries Used

### ✅ Microsoft Libraries (Native)

1. **Password Hashing**
   - **Library**: `System.Security.Cryptography.Rfc2898DeriveBytes`
   - **Algorithm**: PBKDF2 (Password-Based Key Derivation Function 2)
   - **Implementation**: Custom `PasswordHasher` class
   - **Why**: Same algorithm used by ASP.NET Core Identity
   - **Security**: Industry-standard, NIST-approved algorithm

2. **JWT Authentication**
   - **Library**: `System.IdentityModel.Tokens.Jwt` (Microsoft)
   - **Package**: `Microsoft.AspNetCore.Authentication.JwtBearer`
   - **Why**: Official Microsoft JWT implementation

3. **Entity Framework Core**
   - **Library**: `Microsoft.EntityFrameworkCore`
   - **Package**: `Microsoft.EntityFrameworkCore.Design`
   - **Why**: Official Microsoft ORM

4. **MySQL Provider**
   - **Library**: `Pomelo.EntityFrameworkCore.MySql`
   - **Note**: This is a community-maintained provider, but it's the recommended provider for MySQL with EF Core

5. **Swagger/OpenAPI**
   - **Library**: `Swashbuckle.AspNetCore`
   - **Note**: This is the standard Swagger implementation for ASP.NET Core

## Password Hashing Implementation

### Custom PasswordHasher Class

Located at: `Services/PasswordHasher.cs`

**Features:**
- Uses PBKDF2 with SHA-256
- 100,000 iterations (same as ASP.NET Core Identity default)
- 16-byte salt (128 bits)
- 32-byte hash (256 bits)
- Constant-time comparison to prevent timing attacks
- Base64 encoding for storage

**Usage:**
```csharp
// Hash a password
string hashedPassword = PasswordHasher.HashPassword("userPassword");

// Verify a password
bool isValid = PasswordHasher.VerifyPassword("userPassword", hashedPassword);
```

**Security Features:**
- Unique salt per password
- High iteration count (100,000)
- SHA-256 hashing algorithm
- Constant-time comparison
- No external dependencies

## Removed Dependencies

### ❌ BCrypt.Net-Next
- **Removed**: Replaced with native `Rfc2898DeriveBytes`
- **Reason**: Use Microsoft's native cryptographic libraries
- **Migration**: Existing BCrypt hashes will need to be re-hashed on next login

## Benefits of Using Native Libraries

1. **No External Dependencies**: Reduced attack surface
2. **Microsoft Support**: Official support and updates
3. **Consistency**: Same algorithms used by ASP.NET Core Identity
4. **Performance**: Optimized by Microsoft
5. **Security**: Regularly updated by Microsoft security team
6. **Compatibility**: Guaranteed compatibility with .NET versions

## Migration Notes

### Password Hash Migration

If you have existing users with BCrypt hashes, you'll need to migrate them:

1. **Option 1: Force Password Reset**
   - Require all users to reset their passwords
   - New passwords will use PBKDF2

2. **Option 2: Gradual Migration**
   - Check hash format on login
   - If BCrypt format, verify and re-hash with PBKDF2
   - Update stored hash

3. **Option 3: One-Time Migration Script**
   - Run a migration script to re-hash all passwords
   - Requires temporary access to plain-text passwords (not recommended)

## Current Package Dependencies

```xml
<PackageReference Include="Microsoft.EntityFrameworkCore" Version="8.0.0" />
<PackageReference Include="Microsoft.EntityFrameworkCore.Design" Version="8.0.0" />
<PackageReference Include="Pomelo.EntityFrameworkCore.MySql" Version="8.0.0" />
<PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="8.0.0" />
<PackageReference Include="System.IdentityModel.Tokens.Jwt" Version="7.0.3" />
<PackageReference Include="Swashbuckle.AspNetCore" Version="6.6.2" />
```

All packages are either:
- Official Microsoft packages
- Standard ASP.NET Core packages (Swashbuckle)
- Recommended community packages (Pomelo for MySQL)

## Security Best Practices

1. **Password Storage**: PBKDF2 with high iteration count
2. **Salt**: Unique salt per password
3. **Hash Comparison**: Constant-time comparison
4. **JWT Tokens**: Signed and validated
5. **HTTPS**: Use in production
6. **Secret Keys**: Store in secure configuration (User Secrets, Azure Key Vault, etc.)




