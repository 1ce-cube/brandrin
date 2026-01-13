-- Table: ServiceWhyChooseFeatures
-- MySQL 8.0
-- Database: brandrindb
--
-- Icon Storage: Base64 encoded images
--   - Icons are stored as base64 strings in the database
--   - LONGTEXT can store up to 4GB, sufficient for base64 encoded images
--   - Example: data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmci...

USE brandrindb;

CREATE TABLE IF NOT EXISTS ServiceWhyChooseFeatures (
    Id VARCHAR(36) PRIMARY KEY,
    ServiceWhyChooseId VARCHAR(36) NOT NULL,
    Icon LONGTEXT,  -- Base64 encoded image data
    Title VARCHAR(200),
    Description TEXT,
    SortOrder INT NOT NULL DEFAULT 0,
    FOREIGN KEY (ServiceWhyChooseId) REFERENCES ServiceWhyChoose(Id) ON DELETE CASCADE,
    INDEX idx_service_why_choose_id (ServiceWhyChooseId),
    INDEX idx_sort_order (SortOrder)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

