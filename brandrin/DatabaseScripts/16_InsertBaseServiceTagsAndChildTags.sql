-- Insert Base ServiceTags and Child Tags
-- MySQL 8.0
-- Database: brandrindb
-- This script inserts predefined Base ServiceTags and their Child Tags
--
-- IDEMPOTENCY: This script is designed to be first-time-use ready and can be run multiple times.
-- - Base ServiceTags use INSERT IGNORE with fixed IDs and ON DUPLICATE KEY UPDATE
-- - Child ServiceTags use INSERT IGNORE with fixed IDs based on slugs
-- - Running this script multiple times will not create duplicate records
-- - If records already exist, they will be updated with the latest values

USE brandrindb;

-- ============================================================================
-- Insert Base ServiceTags
-- ============================================================================

-- Base ServiceTag: GRAPHIC DESIGN+
INSERT IGNORE INTO BaseServiceTags (Id, Name, Slug, SortOrder, CreatedAt, UpdatedAt) VALUES
('00000000-0000-0000-0000-000000000001', 'GRAPHIC DESIGN+', 'graphic-design-plus', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE Name = VALUES(Name), SortOrder = VALUES(SortOrder), UpdatedAt = NOW();

-- Base ServiceTag: ILLUSTRATOR & ART+
INSERT IGNORE INTO BaseServiceTags (Id, Name, Slug, SortOrder, CreatedAt, UpdatedAt) VALUES
('00000000-0000-0000-0000-000000000002', 'ILLUSTRATOR & ART+', 'illustrator-art-plus', 2, NOW(), NOW())
ON DUPLICATE KEY UPDATE Name = VALUES(Name), SortOrder = VALUES(SortOrder), UpdatedAt = NOW();

-- Base ServiceTag: ANIMATION & VIDEO+
INSERT IGNORE INTO BaseServiceTags (Id, Name, Slug, SortOrder, CreatedAt, UpdatedAt) VALUES
('00000000-0000-0000-0000-000000000003', 'ANIMATION & VIDEO+', 'animation-video-plus', 3, NOW(), NOW())
ON DUPLICATE KEY UPDATE Name = VALUES(Name), SortOrder = VALUES(SortOrder), UpdatedAt = NOW();

-- Base ServiceTag: WEBSITE DESIGN+
INSERT IGNORE INTO BaseServiceTags (Id, Name, Slug, SortOrder, CreatedAt, UpdatedAt) VALUES
('00000000-0000-0000-0000-000000000004', 'WEBSITE DESIGN+', 'website-design-plus', 4, NOW(), NOW())
ON DUPLICATE KEY UPDATE Name = VALUES(Name), SortOrder = VALUES(SortOrder), UpdatedAt = NOW();

-- Base ServiceTag: APP+
INSERT IGNORE INTO BaseServiceTags (Id, Name, Slug, SortOrder, CreatedAt, UpdatedAt) VALUES
('00000000-0000-0000-0000-000000000005', 'APP+', 'app-plus', 5, NOW(), NOW())
ON DUPLICATE KEY UPDATE Name = VALUES(Name), SortOrder = VALUES(SortOrder), UpdatedAt = NOW();

-- Base ServiceTag: DIGITAL MARKETING+
INSERT IGNORE INTO BaseServiceTags (Id, Name, Slug, SortOrder, CreatedAt, UpdatedAt) VALUES
('00000000-0000-0000-0000-000000000006', 'DIGITAL MARKETING+', 'digital-marketing-plus', 6, NOW(), NOW())
ON DUPLICATE KEY UPDATE Name = VALUES(Name), SortOrder = VALUES(SortOrder), UpdatedAt = NOW();

-- ============================================================================
-- Insert Child Tags for GRAPHIC DESIGN+
-- ============================================================================

INSERT IGNORE INTO ChildServiceTags (Id, BaseServiceTagId, Name, Slug, SortOrder, CreatedAt, UpdatedAt)
SELECT 
    '10000000-0000-0000-0000-000000000001',
    (SELECT Id FROM BaseServiceTags WHERE Slug = 'graphic-design-plus'),
    'Brand Identity',
    'brand-identity',
    1,
    NOW(),
    NOW()
ON DUPLICATE KEY UPDATE Name = VALUES(Name), SortOrder = VALUES(SortOrder), UpdatedAt = NOW();

INSERT INTO ChildServiceTags (Id, BaseServiceTagId, Name, Slug, SortOrder, CreatedAt, UpdatedAt)
SELECT 
    UUID(),
    (SELECT Id FROM BaseServiceTags WHERE Slug = 'graphic-design-plus'),
    'Clothing & Merchandise',
    'clothing-merchandise',
    2,
    NOW(),
    NOW();

INSERT INTO ChildServiceTags (Id, BaseServiceTagId, Name, Slug, SortOrder, CreatedAt, UpdatedAt)
SELECT 
    UUID(),
    (SELECT Id FROM BaseServiceTags WHERE Slug = 'graphic-design-plus'),
    'Business & Advertising',
    'business-advertising',
    3,
    NOW(),
    NOW();

INSERT INTO ChildServiceTags (Id, BaseServiceTagId, Name, Slug, SortOrder, CreatedAt, UpdatedAt)
SELECT 
    UUID(),
    (SELECT Id FROM BaseServiceTags WHERE Slug = 'graphic-design-plus'),
    'Digital Design',
    'digital-design',
    4,
    NOW(),
    NOW();

INSERT INTO ChildServiceTags (Id, BaseServiceTagId, Name, Slug, SortOrder, CreatedAt, UpdatedAt)
SELECT 
    UUID(),
    (SELECT Id FROM BaseServiceTags WHERE Slug = 'graphic-design-plus'),
    'Books & Magazine',
    'books-magazine',
    5,
    NOW(),
    NOW();

