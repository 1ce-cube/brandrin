-- Table: ServiceServiceTags
-- MySQL 8.0
-- Database: brandrindb
-- Junction table - Links Services to BaseServiceTags or ChildServiceTags
-- One-to-One relationship: A Service can have only ONE Tag (either Base or Child)
-- Services can be assigned to either a Base Tag (when no child tags exist) or a Child Tag

USE brandrindb;

CREATE TABLE IF NOT EXISTS ServiceServiceTags (
    Id VARCHAR(36) PRIMARY KEY,
    ServiceId VARCHAR(36) NOT NULL UNIQUE,
    BaseServiceTagId VARCHAR(36) NULL,
    ChildServiceTagId VARCHAR(36) NULL,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ServiceId) REFERENCES Services(Id) ON DELETE CASCADE,
    FOREIGN KEY (BaseServiceTagId) REFERENCES BaseServiceTags(Id) ON DELETE CASCADE,
    FOREIGN KEY (ChildServiceTagId) REFERENCES ChildServiceTags(Id) ON DELETE CASCADE,
    INDEX idx_service_id (ServiceId),
    INDEX idx_base_service_tag_id (BaseServiceTagId),
    INDEX idx_child_service_tag_id (ChildServiceTagId),
    UNIQUE KEY uk_service_id (ServiceId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Note: A service should have either BaseServiceTagId OR ChildServiceTagId, but not both
-- This constraint will be enforced at the application level

