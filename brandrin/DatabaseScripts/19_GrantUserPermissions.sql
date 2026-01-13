-- Grant Permissions to MySQL Users
-- MySQL 8.0
-- Database: brandrindb
-- This script ensures appuser has proper permissions from all hosts

USE brandrindb;

-- ============================================================================
-- Grant permissions to appuser from any host (%)
-- ============================================================================
-- This allows connections from:
-- - Docker containers (using service name 'mysql')
-- - Localhost (127.0.0.1)
-- - Host machine (172.18.0.1 or any other IP)
-- - Any other host on the network

-- Note: In MySQL 8.0, we can't use IDENTIFIED BY in GRANT statement
-- The user is already created by MYSQL_USER environment variable
-- We just need to grant permissions from '%' (all hosts)

-- Grant all privileges on brandrindb database from any host
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'%';

-- Also ensure localhost access works
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'localhost';

-- Flush privileges to apply changes
FLUSH PRIVILEGES;

-- ============================================================================
-- Verify permissions
-- ============================================================================
-- Run this query to verify the user has proper permissions:
-- SELECT User, Host FROM mysql.user WHERE User = 'appuser';
-- 
-- You should see entries like:
-- +----------+-----------+
-- | User     | Host      |
-- +----------+-----------+
-- | appuser  | %         |
-- | appuser  | localhost |
-- +----------+-----------+

