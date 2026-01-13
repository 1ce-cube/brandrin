-- Table: ChildServiceTags
-- MySQL 8.0
-- Database: brandrindb

USE brandrindb;

CREATE TABLE IF NOT EXISTS ChildServiceTags (
    Id VARCHAR(36) PRIMARY KEY,
    BaseServiceTagId VARCHAR(36) NOT NULL,
    Name VARCHAR(200) NOT NULL,
    Slug VARCHAR(200) NOT NULL,
    SortOrder INT NOT NULL DEFAULT 0,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (BaseServiceTagId) REFERENCES BaseServiceTags(Id) ON DELETE CASCADE,
    INDEX idx_base_service_tag_id (BaseServiceTagId),
    INDEX idx_slug (Slug),
    INDEX idx_sort_order (SortOrder),
    UNIQUE KEY uk_base_tag_child_name (BaseServiceTagId, Name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

