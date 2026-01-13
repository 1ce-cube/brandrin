-- Table: ServiceAboutListItems
-- MySQL 8.0
-- Database: brandrindb

USE brandrindb;

CREATE TABLE IF NOT EXISTS ServiceAboutListItems (
    Id VARCHAR(36) PRIMARY KEY,
    ServiceAboutId VARCHAR(36) NOT NULL,
    ItemText TEXT,
    SortOrder INT NOT NULL DEFAULT 0,
    FOREIGN KEY (ServiceAboutId) REFERENCES ServiceAbout(Id) ON DELETE CASCADE,
    INDEX idx_service_about_id (ServiceAboutId),
    INDEX idx_sort_order (SortOrder)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

