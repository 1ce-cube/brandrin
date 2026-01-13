-- Insert Default Users
-- MySQL 8.0
-- Database: brandrindb
-- This script inserts default admin users for initial setup

USE brandrindb;

-- ============================================================================
-- IMPORTANT: Password Hashing
-- ============================================================================
-- Passwords are hashed using PBKDF2 (Rfc2898DeriveBytes) with:
-- - Salt: 16 bytes (random)
-- - Hash: 32 bytes (SHA256)
-- - Iterations: 100,000
--
-- Since PBKDF2 uses random salts, you cannot pre-generate a hash.
-- You have two options:
--
-- OPTION 1: Register via API (Recommended)
-- Use the POST /api/auth/register endpoint to create users.
-- The API will automatically hash the password correctly.
--
-- OPTION 2: Create user via API then update password
-- 1. Register a user via API with a temporary password
-- 2. Use the API to update the password to your desired password
--
-- OPTION 3: Generate hash programmatically
-- Run this C# code to generate a hash:
--   var hash = PasswordHasher.HashPassword("admin1");
--   Console.WriteLine(hash);
-- Then replace the PasswordHash value below with the generated hash.
-- ============================================================================

-- ============================================================================
-- Default Admin User: admin1
-- ============================================================================
-- NOTE: The PasswordHash below is a PLACEHOLDER and will NOT work.
-- You MUST either:
-- 1. Register the user via POST /api/auth/register endpoint, OR
-- 2. Generate a proper hash using PasswordHasher.HashPassword("admin1") and replace it below
--
-- To use this script:
-- 1. Comment out the INSERT statement below
-- 2. Register admin1 via API: POST /api/auth/register
--    {
--      "username": "admin1",
--      "email": "admin1@brandrin.com",
--      "password": "admin1",
--      "firstName": "Admin",
--      "lastName": "User"
--    }
-- 3. Then update the user to be admin:
--    PUT /api/auth/users/{userId}
--    { "isAdmin": true }

-- Uncomment and modify the INSERT below ONLY after generating a proper hash:
/*
INSERT INTO Users (Id, Email, Username, PasswordHash, FirstName, LastName, IsActive, IsAdmin, CreatedAt, UpdatedAt) VALUES
(
    UUID(),
    'admin1@brandrin.com',
    'admin1',
    'rpZjv1doSCxlTJQONCLEtaCGAQCzNiePhj34rcIPBdr8CPOpkmZmm23dC4auP+ejlOt3dQ==',
    'Admin',
    'User',
    TRUE,
    TRUE,
    NOW(),
    NOW()
);
*/

-- ============================================================================
-- Quick Setup Instructions
-- ============================================================================
-- 1. Start your API server
-- 2. Register admin1 via API:
--    POST http://localhost:5000/api/auth/register
--    Body: {
--      "username": "admin1",
--      "email": "admin1@brandrin.com",
--      "password": "admin1",
--      "firstName": "Admin",
--      "lastName": "User"
--    }
-- 3. Get the user ID from the response
-- 4. Update user to be admin:
--    PUT http://localhost:5000/api/auth/users/{userId}
--    Headers: { "Authorization": "Bearer {your_token}" }
--    Body: { "isAdmin": true }
--
-- OR use Swagger UI at http://localhost:5000/swagger


