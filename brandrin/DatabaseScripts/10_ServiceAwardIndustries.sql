-- Table: ServiceAwardIndustries
-- MySQL 8.0
-- Database: brandrindb
--
-- Icon Storage: Base64 encoded images
--   - Icons are stored as base64 strings in the database
--   - LONGTEXT can store up to 4GB, sufficient for base64 encoded images
--   - Example: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmci...

USE brandrindb;

CREATE TABLE IF NOT EXISTS ServiceAwardIndustries (
    Id VARCHAR(36) PRIMARY KEY,
    ServiceAwardsId VARCHAR(36) NOT NULL,
    Icon LONGTEXT,  -- Base64 encoded image data
    Name VARCHAR(200),
    SortOrder INT NOT NULL DEFAULT 0,
    FOREIGN KEY (ServiceAwardsId) REFERENCES ServiceAwards(Id) ON DELETE CASCADE,
    INDEX idx_service_awards_id (ServiceAwardsId),
    INDEX idx_sort_order (SortOrder)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

