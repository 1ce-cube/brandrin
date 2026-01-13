# Service Tags System

## Overview

The Service Tags system provides a hierarchical categorization structure for services:
- **BaseServiceTags**: Top-level categories (e.g., "GRAPHIC DESIGN+", "ILLUSTRATOR & ART+")
- **ChildServiceTags**: Sub-categories under each base tag (e.g., "Brand Identity", "Digital Design")
- **ServiceServiceTags**: Junction table linking Services to ChildServiceTags

## Important: Read-Only Reference Data

**BaseServiceTags and ChildServiceTags are READ-ONLY reference data.**

- They are populated via SQL scripts (`16_InsertBaseServiceTagsAndChildTags.sql`)
- They are NOT created, updated, or deleted through the application
- They are used for:
  1. **Service Creation/Editing**: To select which child tags apply to a service
  2. **Menu Display**: To show the menu structure based on base tags and their children

## What Gets Saved

When saving a service, **only the ServiceServiceTags junction table is written to**:
- Links a Service to **ONE** ChildServiceTag (one-to-one relationship)
- This is done via `ServiceTagRepository.SetServiceTagAsync()`
- Each service can have only one child tag selected

## Database Tables

### BaseServiceTags (Read-Only)
- Predefined base service categories
- Populated via SQL script
- Used for menu structure

### ChildServiceTags (Read-Only)
- Predefined child categories under each base tag
- Populated via SQL script
- Used for service categorization

### ServiceServiceTags (Read-Write)
- Junction table linking Services to ChildServiceTags
- Written when creating/updating services
- One-to-one relationship: A service can have only ONE child tag
- ServiceId has UNIQUE constraint to enforce one tag per service

## API Endpoints

All tag endpoints are READ-ONLY (except ServiceServiceTags which is managed through ServicesController):

- `GET /api/servicetags/base` - Get all base tags with children
- `GET /api/servicetags/base/{id}` - Get base tag by ID
- `GET /api/servicetags/base/{baseTagId}/children` - Get child tags for a base tag
- `GET /api/servicetags/children` - Get all child tags

## Usage Flow

1. **Service Creation/Editing**:
   - User selects a Base Service Tag (e.g., "GRAPHIC DESIGN+")
   - System loads Child Tags for that base tag
   - User selects **ONE** Child Tag
   - On save, only `ServiceServiceTags` record is created/updated (one tag per service)

2. **Menu Display**:
   - System reads BaseServiceTags and their ChildServiceTags
   - For each base tag, shows services that have child tags under it
   - Menu structure is built from the read-only tag data

## Adding New Tags

To add new BaseServiceTags or ChildServiceTags:
1. Edit `16_InsertBaseServiceTagsAndChildTags.sql`
2. Add INSERT statements for new tags
3. Run the script against the database
4. No application code changes needed (tags are automatically available)


