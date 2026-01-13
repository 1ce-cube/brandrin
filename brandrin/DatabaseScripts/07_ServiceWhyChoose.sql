-- Table: ServiceWhyChoose
-- MySQL 8.0
-- Database: brandrindb

USE brandrindb;

CREATE TABLE IF NOT EXISTS ServiceWhyChoose (
    Id VARCHAR(36) PRIMARY KEY,
    ServiceId VARCHAR(36) NOT NULL UNIQUE,
    Header TEXT,
    Paragraph TEXT,
    FOREIGN KEY (ServiceId) REFERENCES Services(Id) ON DELETE CASCADE,
    INDEX idx_service_id (ServiceId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

