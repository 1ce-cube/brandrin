-- Table: ServicePortfolioImages
-- MySQL 8.0
-- Database: brandrindb
--
-- Image Storage: Base64 encoded images
--   - Images are stored as base64 strings in the database
--   - LONGTEXT can store up to 4GB, sufficient for base64 encoded images
--   - Example: data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD...
--   - Name field allows custom naming of portfolio images (e.g., file paths)
--
-- IDEMPOTENCY: This script is first-time-use ready and can be run multiple times.
-- - Uses CREATE TABLE IF NOT EXISTS
-- - Automatically adds Name column if it doesn't exist
-- - Safe to run on existing databases

USE brandrindb;

CREATE TABLE IF NOT EXISTS ServicePortfolioImages (
    Id VARCHAR(36) PRIMARY KEY,
    ServicePortfolioId VARCHAR(36) NOT NULL,
    ImageUrl LONGTEXT,  -- Base64 encoded image data
    Name VARCHAR(500) DEFAULT '',  -- Custom name/label for the image (e.g., file:///C:/path/to/file.html)
    SortOrder INT NOT NULL DEFAULT 0,
    FOREIGN KEY (ServicePortfolioId) REFERENCES ServicePortfolio(Id) ON DELETE CASCADE,
    INDEX idx_service_portfolio_id (ServicePortfolioId),
    INDEX idx_sort_order (SortOrder)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add Name column if it doesn't exist (for existing databases)
SET @dbname = DATABASE();
SET @tablename = 'ServicePortfolioImages';
SET @columnname = 'Name';
SET @preparedStatement = (SELECT IF(
    (
        SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
        WHERE
            (TABLE_SCHEMA = @dbname)
            AND (TABLE_NAME = @tablename)
            AND (COLUMN_NAME = @columnname)
    ) > 0,
    'SELECT 1',
    CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' VARCHAR(500) DEFAULT ""')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

