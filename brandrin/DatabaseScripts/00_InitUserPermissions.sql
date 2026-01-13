-- Initialize User Permissions
-- MySQL 8.0
-- This script runs automatically when MySQL container first starts
-- It ensures appuser has permissions from all hosts

-- Grant permissions to appuser from any host (%)
-- This allows connections from Docker containers, host machine, etc.
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'%';
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'localhost';

-- Flush privileges to apply changes
FLUSH PRIVILEGES;


