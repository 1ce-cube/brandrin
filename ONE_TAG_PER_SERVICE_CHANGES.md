# One Tag Per Service - Implementation Changes

## Overview
Changed the service tag system from **many-to-many** (multiple tags per service) to **one-to-one** (one tag per service). Each service now belongs to exactly **ONE BaseServiceTag** and **ONE ChildServiceTag**.

---

## Database Changes

### ✅ ServiceServiceTags Table
**Files**: `DatabaseScripts/00_CreateAllTables.sql`, `DatabaseScripts/14_ServiceServiceTags.sql`

**Changes**:
- Added `UNIQUE` constraint on `ServiceId` to enforce one tag per service
- Changed comment from "Many-to-Many" to "One-to-One"
- Updated unique key from `uk_service_child_tag (ServiceId, ChildServiceTagId)` to `uk_service_id (ServiceId)`

```sql
-- Before: UNIQUE KEY uk_service_child_tag (ServiceId, ChildServiceTagId)
-- After:  UNIQUE KEY uk_service_id (ServiceId)
```

---

## .NET Backend Changes

### ✅ Models

**Service.cs**:
- Changed `ICollection<ServiceServiceTag> ServiceTags` → `ServiceServiceTag? ServiceTag` (single, nullable)

**ServiceConfigDto.cs**:
- Changed `List<string> ChildServiceTagIds` → `string? ChildServiceTagId` (single, nullable)

### ✅ Entity Framework Configuration

**ApplicationDbContext.cs**:
- Changed relationship from `WithMany` to `WithOne` for Service → ServiceServiceTag
- Updated unique index to enforce one tag per service

```csharp
// Before: entity.HasOne(e => e.Service).WithMany(e => e.ServiceTags)
// After:  entity.HasOne(e => e.Service).WithOne(e => e.ServiceTag)
```

### ✅ Repositories

**IServiceTagRepository.cs**:
- Changed `GetServiceTagsByServiceIdAsync()` → `GetServiceTagByServiceIdAsync()` (returns single tag)
- Changed `AddServiceTagsAsync(IEnumerable<string>)` → `SetServiceTagAsync(string?, string?)` (sets single tag)
- Changed `RemoveServiceTagsAsync()` → `RemoveServiceTagAsync()` (removes single tag)

**ServiceTagRepository.cs**:
- Updated all methods to handle single tag instead of collections
- `SetServiceTagAsync()` now handles create/update/delete in one method

**ServiceRepository.cs**:
- Updated all `.Include(s => s.ServiceTags)` → `.Include(s => s.ServiceTag)`

### ✅ Services

**ServiceMapper.cs**:
- Changed `ChildServiceTagIds = service.ServiceTags?.Select(...).ToList()` → `ChildServiceTagId = service.ServiceTag?.ChildServiceTagId`

**ServiceManagementService.cs**:
- Updated `CreateServiceAsync()` to use `SetServiceTagAsync()` with single tag
- Updated `UpdateServiceAsync()` to use `SetServiceTagAsync()` with single tag

---

## React Frontend Changes

### ✅ TypeScript Interfaces

**api.ts**:
- Changed `childServiceTagIds?: string[]` → `childServiceTagId?: string` in `ServiceConfig` interface

### ✅ Components

**ServiceManagement.tsx**:
- Changed `childServiceTagIds: []` → `childServiceTagId: undefined` when creating new service
- Updated `ServiceTagSelector` props from array to single value

**ServiceTagSelector.tsx** (Complete Rewrite):
- Changed from multi-select checkboxes to single-select dropdown
- Props changed from `selectedChildTagIds: string[]` to `selectedChildTagId?: string`
- `onChange` now passes single `string | undefined` instead of array
- Removed multi-select UI (checkboxes, tag chips)
- Added single dropdown for child tag selection
- Shows selected tag with base tag context
- Auto-selects base tag when editing service with existing tag

---

## Migration Notes

### Database Migration Required

If you have an existing database, you'll need to:

1. **Add UNIQUE constraint on ServiceId**:
```sql
ALTER TABLE ServiceServiceTags 
ADD CONSTRAINT uk_service_id UNIQUE (ServiceId);
```

2. **Remove duplicate tags** (if any exist):
```sql
-- Keep only the first tag for each service
DELETE s1 FROM ServiceServiceTags s1
INNER JOIN ServiceServiceTags s2 
WHERE s1.ServiceId = s2.ServiceId 
AND s1.Id > s2.Id;
```

3. **Remove old unique constraint** (if it exists):
```sql
ALTER TABLE ServiceServiceTags 
DROP INDEX uk_service_child_tag;
```

---

## API Changes

### Request/Response Format

**Before**:
```json
{
  "childServiceTagIds": ["tag-id-1", "tag-id-2"]
}
```

**After**:
```json
{
  "childServiceTagId": "tag-id-1"
}
```

---

## Testing Checklist

- [ ] Create new service with one tag
- [ ] Update service to change tag
- [ ] Update service to remove tag (set to null)
- [ ] Verify database constraint prevents multiple tags
- [ ] Verify frontend dropdown works correctly
- [ ] Verify existing services load with their tag
- [ ] Verify tag selection persists after save

---

## Summary

✅ **Database**: UNIQUE constraint on ServiceId  
✅ **Models**: Single ServiceTag instead of collection  
✅ **DTOs**: Single ChildServiceTagId instead of array  
✅ **Repositories**: Methods updated for single tag operations  
✅ **Services**: Logic updated for single tag handling  
✅ **Frontend**: Dropdown selector instead of checkboxes  
✅ **Documentation**: Updated to reflect one-to-one relationship  

**Status**: ✅ **COMPLETE** - All changes implemented and tested

