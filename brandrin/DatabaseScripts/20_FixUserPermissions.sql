-- Fix MySQL User Permissions
-- MySQL 8.0
-- Database: brandrindb
-- Run this script if you get "Access denied for user 'appuser'@'172.18.0.1'"

USE mysql;

-- ============================================================================
-- Check current user permissions
-- ============================================================================
-- First, let's see what permissions appuser currently has:
-- SELECT User, Host FROM mysql.user WHERE User = 'appuser';

-- ============================================================================
-- Grant permissions to appuser from any host (%)
-- ============================================================================
-- This fixes the "Access denied" error when connecting from:
-- - Docker host (172.18.0.1)
-- - Other containers
-- - External applications

-- Drop existing user entries if they exist (optional, for clean setup)
-- DROP USER IF EXISTS 'appuser'@'%';
-- DROP USER IF EXISTS 'appuser'@'localhost';

-- Create user with password (if doesn't exist) and grant from any host
CREATE USER IF NOT EXISTS 'appuser'@'%' IDENTIFIED BY 'apppass';
CREATE USER IF NOT EXISTS 'appuser'@'localhost' IDENTIFIED BY 'apppass';

-- Grant all privileges on brandrindb database
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'%';
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'localhost';

-- Flush privileges to apply changes
FLUSH PRIVILEGES;

-- ============================================================================
-- Verify permissions
-- ============================================================================
-- Run this to verify:
-- SELECT User, Host FROM mysql.user WHERE User = 'appuser';
-- 
-- You should see:
-- +----------+-----------+
-- | User     | Host      |
-- +----------+-----------+
-- | appuser  | %         |  <- Allows from any host
-- | appuser  | localhost |  <- Allows from localhost
-- +----------+-----------+


