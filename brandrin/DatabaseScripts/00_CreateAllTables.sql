-- Master Script: Create All Tables
-- MySQL 8.0
-- Database: brandrindb
-- This script creates all tables in the correct dependency order

USE brandrindb;

-- ============================================================================
-- Table: Services (Main table - no dependencies)
-- ============================================================================
CREATE TABLE IF NOT EXISTS Services (
    Id VARCHAR(36) PRIMARY KEY,
    Name VARCHAR(200) NOT NULL,
    Slug VARCHAR(200) NOT NULL UNIQUE,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_slug (Slug),
    INDEX idx_created_at (CreatedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Table: ServiceHero (Depends on Services)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ServiceHero (
    Id VARCHAR(36) PRIMARY KEY,
    ServiceId VARCHAR(36) NOT NULL UNIQUE,
    Header TEXT,
    Paragraph TEXT,
    BadgeText VARCHAR(200),
    FOREIGN KEY (ServiceId) REFERENCES Services(Id) ON DELETE CASCADE,
    INDEX idx_service_id (ServiceId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Table: ServiceAbout (Depends on Services)
-- Image Storage: Base64 encoded images stored as LONGTEXT
-- LONGTEXT can store up to 4GB, sufficient for base64 encoded images
-- ============================================================================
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

-- ============================================================================
-- Table: ServiceAboutListItems (Depends on ServiceAbout)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ServiceAboutListItems (
    Id VARCHAR(36) PRIMARY KEY,
    ServiceAboutId VARCHAR(36) NOT NULL,
    ItemText TEXT,
    SortOrder INT NOT NULL DEFAULT 0,
    FOREIGN KEY (ServiceAboutId) REFERENCES ServiceAbout(Id) ON DELETE CASCADE,
    INDEX idx_service_about_id (ServiceAboutId),
    INDEX idx_sort_order (SortOrder)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Table: ServicePortfolio (Depends on Services)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ServicePortfolio (
    Id VARCHAR(36) PRIMARY KEY,
    ServiceId VARCHAR(36) NOT NULL UNIQUE,
    FOREIGN KEY (ServiceId) REFERENCES Services(Id) ON DELETE CASCADE,
    INDEX idx_service_id (ServiceId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Table: ServicePortfolioImages (Depends on ServicePortfolio)
-- Image Storage: Base64 encoded images stored as LONGTEXT
-- LONGTEXT can store up to 4GB, sufficient for base64 encoded images
-- ============================================================================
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

-- ============================================================================
-- Table: ServiceWhyChoose (Depends on Services)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ServiceWhyChoose (
    Id VARCHAR(36) PRIMARY KEY,
    ServiceId VARCHAR(36) NOT NULL UNIQUE,
    Header TEXT,
    Paragraph TEXT,
    FOREIGN KEY (ServiceId) REFERENCES Services(Id) ON DELETE CASCADE,
    INDEX idx_service_id (ServiceId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Table: ServiceWhyChooseFeatures (Depends on ServiceWhyChoose)
-- Icon Storage: Base64 encoded images stored as LONGTEXT
-- LONGTEXT can store up to 4GB, sufficient for base64 encoded images
-- ============================================================================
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

-- ============================================================================
-- Table: ServiceAwards (Depends on Services)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ServiceAwards (
    Id VARCHAR(36) PRIMARY KEY,
    ServiceId VARCHAR(36) NOT NULL UNIQUE,
    FOREIGN KEY (ServiceId) REFERENCES Services(Id) ON DELETE CASCADE,
    INDEX idx_service_id (ServiceId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Table: ServiceAwardIndustries (Depends on ServiceAwards)
-- Icon Storage: Base64 encoded images stored as LONGTEXT
-- LONGTEXT can store up to 4GB, sufficient for base64 encoded images
-- ============================================================================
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

-- ============================================================================
-- Table: BaseServiceTags (Predefined Base Service Tags - no dependencies)
-- ============================================================================
CREATE TABLE IF NOT EXISTS BaseServiceTags (
    Id VARCHAR(36) PRIMARY KEY,
    Name VARCHAR(200) NOT NULL UNIQUE,
    Slug VARCHAR(200) NOT NULL UNIQUE,
    SortOrder INT NOT NULL DEFAULT 0,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_slug (Slug),
    INDEX idx_sort_order (SortOrder)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Table: ChildServiceTags (Child Tags for Base Service Tags)
-- ============================================================================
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

-- ============================================================================
-- Table: ServiceServiceTags (Junction table - Links Services to BaseServiceTags or ChildServiceTags)
-- One-to-One relationship: A Service can have only ONE Tag (either Base or Child)
-- Services can be assigned to either a Base Tag (when no child tags exist) or a Child Tag
-- ============================================================================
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

-- ============================================================================
-- Table: Users (Authentication - no dependencies)
-- ============================================================================
CREATE TABLE IF NOT EXISTS Users (
    Id VARCHAR(36) PRIMARY KEY,
    Email VARCHAR(100) NOT NULL UNIQUE,
    Username VARCHAR(100) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL,
    FirstName VARCHAR(100) NOT NULL DEFAULT '',
    LastName VARCHAR(100) NOT NULL DEFAULT '',
    IsActive BOOLEAN NOT NULL DEFAULT TRUE,
    IsAdmin BOOLEAN NOT NULL DEFAULT FALSE,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    LastLoginAt DATETIME NULL,
    INDEX idx_email (Email),
    INDEX idx_username (Username),
    INDEX idx_created_at (CreatedAt),
    INDEX idx_is_admin (IsAdmin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
