-- Update ServiceServiceTags to support Base Tag assignment
-- MySQL 8.0
-- Database: brandrindb
-- This script adds BaseServiceTagId column and makes ChildServiceTagId nullable
-- Services can now be assigned to either a Base Tag (when no child tags exist) or a Child Tag

USE brandrindb;

-- Step 1: Drop the foreign key constraint on ChildServiceTagId
ALTER TABLE ServiceServiceTags 
DROP FOREIGN KEY IF EXISTS service_service_tags_ibfk_2;

-- Step 2: Add BaseServiceTagId column (nullable)
ALTER TABLE ServiceServiceTags 
ADD COLUMN BaseServiceTagId VARCHAR(36) NULL AFTER ServiceId;

-- Step 3: Make ChildServiceTagId nullable
ALTER TABLE ServiceServiceTags 
MODIFY COLUMN ChildServiceTagId VARCHAR(36) NULL;

-- Step 4: Add foreign key for BaseServiceTagId
ALTER TABLE ServiceServiceTags 
ADD CONSTRAINT fk_service_base_tag 
FOREIGN KEY (BaseServiceTagId) REFERENCES BaseServiceTags(Id) ON DELETE CASCADE;

-- Step 5: Re-add foreign key for ChildServiceTagId (now nullable)
ALTER TABLE ServiceServiceTags 
ADD CONSTRAINT fk_service_child_tag 
FOREIGN KEY (ChildServiceTagId) REFERENCES ChildServiceTags(Id) ON DELETE CASCADE;

-- Step 6: Add index for BaseServiceTagId
ALTER TABLE ServiceServiceTags 
ADD INDEX idx_base_service_tag_id (BaseServiceTagId);

-- Note: A service should have either BaseServiceTagId OR ChildServiceTagId, but not both
-- This constraint will be enforced at the application level

