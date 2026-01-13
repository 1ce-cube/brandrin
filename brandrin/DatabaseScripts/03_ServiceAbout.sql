-- Table: ServiceAbout
-- MySQL 8.0
-- Database: brandrindb
--
-- Image Storage: Base64 encoded images
--   - Images are stored as base64 strings in the database
--   - LONGTEXT can store up to 4GB, sufficient for base64 encoded images
--   - Example: data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD...

USE brandrindb;

CREATE TABLE IF NOT EXISTS ServiceAbout (
    Id VARCHAR(36) PRIMARY KEY,
    ServiceId VARCHAR(36) NOT NULL UNIQUE,
    Header TEXT,
    Paragraph TEXT,
    Image1 LONGTEXT,  -- Base64 encoded image data
    Image2 LONGTEXT,  -- Base64 encoded image data
    FOREIGN KEY (ServiceId) REFERENCES Services(Id) ON DELETE CASCADE,
    INDEX idx_service_id (ServiceId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

