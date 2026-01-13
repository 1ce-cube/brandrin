# Image Upload Flow Documentation

## Overview

This document describes the new image upload flow that stores images temporarily in React (client-side) and only uploads to the .NET API when the user clicks save.

## Architecture

### Flow Diagram

```
1. User selects image
   ↓
2. File stored in React state (File object)
   ↓
3. Blob URL created for preview (URL.createObjectURL)
   ↓
4. Image displayed using blob URL (NO API CALL)
   ↓
5. User clicks "Save"
   ↓
6. File sent to .NET API via FormData
   ↓
7. .NET saves to permanent location (images/{serviceId}/{category}/)
   ↓
8. .NET returns permanent path
   ↓
9. React stores path, cleans up blob URL
```

## Key Features

- ✅ **No API calls on image selection** - Images stored temporarily in React state
- ✅ **Blob URLs for preview** - Instant preview without server round-trip
- ✅ **Automatic cleanup** - Blob URLs revoked when no longer needed
- ✅ **Service-specific folders** - Images organized by service ID
- ✅ **Error handling** - Comprehensive error messages
- ✅ **Multiple image support** - Upload multiple images at once

## File Structure

```
src/
├── hooks/
│   ├── useImageUpload.ts          # Basic hook for temporary image storage
│   └── useImageUploadFlow.ts      # Complete flow hook (selection + upload)
├── services/
│   └── imageApi.ts                # API functions for image upload
└── components/
    └── common/
        └── ImageUploadExample.tsx  # Example component
```

## Usage

### Basic Usage

```tsx
import { useImageUploadFlow } from '../hooks/useImageUploadFlow';

function MyComponent() {
  const {
    temporaryImages,
    handleImageSelect,
    uploadAllImages,
    uploading,
    uploadErrors,
  } = useImageUploadFlow();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageSelect(file, 'hero'); // Category: hero, about, portfolio, icons, general
    }
  };

  const handleSave = async () => {
    const results = await uploadAllImages(serviceId); // Optional serviceId
    // results contains paths and URLs
  };

  return (
    <div>
      <input type="file" accept="image/*" onChange={handleFileChange} />
      {temporaryImages.map((img) => (
        <img key={img.id} src={img.previewUrl} alt="Preview" />
      ))}
      <button onClick={handleSave} disabled={uploading}>
        Save
      </button>
    </div>
  );
}
```

### Advanced Usage - Service Creation Flow

```tsx
import { useImageUploadFlow } from '../hooks/useImageUploadFlow';
import { serviceApi } from '../services/api';

function CreateServiceForm() {
  const {
    temporaryImages,
    handleImageSelect,
    uploadAllImages,
    uploading,
  } = useImageUploadFlow();

  const handleSubmit = async (formData: ServiceConfig) => {
    // Step 1: Create service first (to get service ID)
    const newService = await serviceApi.createService({
      ...formData,
      about: {
        ...formData.about,
        image1: '', // Will be updated after upload
      },
    });

    // Step 2: Upload images with service ID
    const uploadResults = await uploadAllImages(newService.id);

    // Step 3: Update service with image paths
    const imagePaths = uploadResults
      .filter((r) => r.success)
      .map((r) => r.path);

    await serviceApi.updateService(newService.id, {
      ...newService,
      about: {
        ...newService.about,
        image1: imagePaths[0] || '',
      },
    });
  };

  // ... rest of component
}
```

### Upload Single Image

```tsx
const { uploadImage, getImageById } = useImageUploadFlow();

// After user selects image and clicks save
const tempImageId = 'some-image-id';
const result = await uploadImage(tempImageId, serviceId);
// result.path = "images/{serviceId}/hero/abc123.jpg"
// result.url = "/images/{serviceId}/hero/abc123.jpg"
```

### Upload Images by Category

```tsx
const { uploadImagesByCategory } = useImageUploadFlow();

// Upload all hero images
const results = await uploadImagesByCategory('hero', serviceId);
```

## API Reference

### useImageUpload Hook

Basic hook for managing temporary images.

```tsx
const {
  temporaryImages,      // Array of TemporaryImage
  addImage,              // (file: File, category: string) => string (previewUrl)
  removeImage,           // (id: string) => void
  getImagesByCategory,   // (category: string) => TemporaryImage[]
  clearAllImages,        // () => void
  getImageById,          // (id: string) => TemporaryImage | undefined
} = useImageUpload();
```

### useImageUploadFlow Hook

Complete hook for the full upload flow.

```tsx
const {
  // Temporary image management
  temporaryImages,
  handleImageSelect,     // (file: File, category: string) => string
  removeImage,            // (id: string) => void
  getImagesByCategory,    // (category: string) => TemporaryImage[]
  clearAllImages,         // () => void
  getImageById,           // (id: string) => TemporaryImage | undefined

  // Upload functions
  uploadImage,            // (imageId: string, serviceId?: string) => Promise<ImageUploadResponse>
  uploadImagesByCategory, // (category: string, serviceId?: string) => Promise<ImageUploadResult[]>
  uploadAllImages,        // (serviceId?: string) => Promise<ImageUploadResult[]>

  // State
  uploading,              // boolean
  uploadErrors,           // string[]
} = useImageUploadFlow();
```

### imageApi Service

Direct API functions for image upload.

```tsx
import { imageApi } from '../services/imageApi';

// Upload single image
const result = await imageApi.uploadImage(file, 'hero', serviceId);

// Upload multiple images
const results = await imageApi.uploadMultipleImages([file1, file2], 'portfolio', serviceId);

// Delete image
await imageApi.deleteImage('images/hero/abc123.jpg');
```

## .NET API Changes

### Updated Endpoints

**POST /api/images/upload**
- Added optional `serviceId` parameter
- Creates folder structure: `images/{serviceId}/{category}/` if serviceId provided
- Creates folder structure: `images/{category}/` if serviceId not provided

**POST /api/images/upload-multiple**
- Added optional `serviceId` parameter
- Same folder structure as single upload

### Folder Structure

```
wwwroot/
└── images/
    ├── {serviceId}/          # Service-specific folder (if serviceId provided)
    │   ├── hero/
    │   ├── about/
    │   ├── portfolio/
    │   └── icons/
    └── {category}/            # General folder (if serviceId not provided)
        ├── hero/
        ├── about/
        └── ...
```

## Best Practices

1. **Always clean up blob URLs** - The hooks handle this automatically, but be careful if you create blob URLs manually
2. **Validate files before adding** - The hooks validate file type and size automatically
3. **Handle errors gracefully** - Check `uploadErrors` array and display user-friendly messages
4. **Show upload progress** - Use the `uploading` state to show loading indicators
5. **Service ID flow** - For new services, create the service first to get the ID, then upload images

## Error Handling

```tsx
const { handleImageSelect, uploadErrors } = useImageUploadFlow();

try {
  handleImageSelect(file, 'hero');
} catch (error) {
  // Handle validation errors (file type, size)
  console.error('Image selection error:', error);
}

// Check upload errors
if (uploadErrors.length > 0) {
  uploadErrors.forEach((error) => {
    console.error('Upload error:', error);
  });
}
```

## Memory Management

- Blob URLs are automatically cleaned up when:
  - Image is removed from temporary storage
  - Component unmounts
  - `clearAllImages()` is called
- File objects are stored in memory until upload
- Large files (>10MB) are rejected before storage

## Example Component

See `src/components/common/ImageUploadExample.tsx` for a complete working example.

## Migration Guide

If you have existing image upload code:

1. Replace direct API calls on file selection with `handleImageSelect`
2. Move upload logic to save button handler using `uploadImage` or `uploadAllImages`
3. Update service creation flow to:
   - Create service first
   - Upload images with service ID
   - Update service with image paths

## Troubleshooting

### Images not displaying
- Check that blob URL is created correctly
- Verify file type is supported
- Check browser console for errors

### Upload fails
- Verify authentication token is valid
- Check file size (max 10MB)
- Verify file type is allowed
- Check network connection
- Review server logs for detailed errors

### Memory issues
- Ensure blob URLs are cleaned up
- Don't store too many large files in memory
- Use `clearAllImages()` when done

