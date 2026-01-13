# Image Upload Implementation Guide

## Overview

The application now supports image uploads for services. Images are stored in the `wwwroot/images` folder and their paths are saved to the database.

## Folder Structure

```
wwwroot/
└── images/
    ├── hero/          # Hero section images
    ├── about/         # About section images
    ├── portfolio/     # Portfolio images
    ├── icons/         # Icon images
    └── general/       # General purpose images
```

## API Endpoints

### 1. Upload Single Image
```
POST /api/images/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form Data:
- file: (file) - The image file to upload
- category: (string) - Category folder (default: "general")
```

**Response:**
```json
{
  "path": "images/hero/abc123.jpg",
  "url": "/images/hero/abc123.jpg",
  "message": "Image uploaded successfully."
}
```

### 2. Upload Multiple Images
```
POST /api/images/upload-multiple
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form Data:
- files: (file[]) - Array of image files
- category: (string) - Category folder (default: "general")
```

**Response:**
```json
{
  "uploadedImages": [
    {
      "path": "images/portfolio/img1.jpg",
      "url": "/images/portfolio/img1.jpg",
      "message": "Image uploaded successfully."
    }
  ],
  "errors": [],
  "totalUploaded": 1,
  "totalFailed": 0
}
```

### 3. Delete Image
```
DELETE /api/images/{imagePath}
Authorization: Bearer <token>
```

**Example:**
```
DELETE /api/images/images/hero/abc123.jpg
```

## Image Categories

Use these categories for organizing images:

- **hero** - Hero section images
- **about** - About section images  
- **portfolio** - Portfolio images
- **icons** - Icon images (for features, awards, etc.)
- **general** - General purpose images

## File Restrictions

- **Allowed Extensions**: `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.svg`
- **Max File Size**: 10 MB
- **Authentication**: Required (Bearer token)

## Usage in Service Management

### Example: Upload and Use Image

1. **Upload Image:**
```javascript
const formData = new FormData();
formData.append('file', imageFile);
formData.append('category', 'hero');

const response = await fetch('http://localhost:5199/api/images/upload', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});

const result = await response.json();
// result.path = "images/hero/abc123.jpg"
// result.url = "/images/hero/abc123.jpg"
```

2. **Save Path to Database:**
```javascript
// Use result.path when creating/updating service
const serviceData = {
  name: "Logo Design",
  hero: {
    header: "Logo Design Service",
    // The image path will be stored in the database
    // The URL will be used in React to display the image
  },
  about: {
    image1: result.path, // Store the path
    // ...
  }
};
```

3. **Display Image in React:**
```jsx
// The path from database is: "images/hero/abc123.jpg"
// Access it via: http://localhost:5199/images/hero/abc123.jpg
<img src={`http://localhost:5199${service.about.image1}`} alt="About" />
```

## Image Path Storage

Images are stored with relative paths in the database:
- **Database Storage**: `images/hero/abc123.jpg`
- **URL Access**: `http://localhost:5199/images/hero/abc123.jpg`

The `UseStaticFiles()` middleware serves files from `wwwroot`, so:
- Path in DB: `images/hero/abc123.jpg`
- Served at: `/images/hero/abc123.jpg`
- Full URL: `http://localhost:5199/images/hero/abc123.jpg`

## Security Features

1. **Authentication Required**: All upload/delete operations require authentication
2. **File Type Validation**: Only image files are allowed
3. **File Size Limit**: 10 MB maximum
4. **Path Security**: Prevents directory traversal attacks
5. **Unique Filenames**: GUID-based filenames prevent conflicts

## React Integration Example

```typescript
// Upload image function
async function uploadImage(file: File, category: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('category', category);

  const response = await fetch(`${API_BASE_URL}/images/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`
    },
    body: formData
  });

  if (!response.ok) {
    throw new Error('Image upload failed');
  }

  const result = await response.json();
  return result.path; // Return path to save in database
}

// Use in service creation
const imagePath = await uploadImage(imageFile, 'hero');
const service = {
  name: "Service Name",
  about: {
    image1: imagePath, // Save path to database
    // ...
  }
};
```

## CORS Configuration

The React app can access images directly from:
```
http://localhost:5199/images/*
```

Make sure CORS is configured in `Program.cs` to allow image requests.

## Production Considerations

1. **Storage**: Consider using cloud storage (Azure Blob, AWS S3) for production
2. **CDN**: Use CDN for image delivery
3. **Image Optimization**: Implement image resizing/compression
4. **Backup**: Regular backups of the images folder
5. **Monitoring**: Monitor disk space usage

## Troubleshooting

### Images Not Displaying

1. Check that `UseStaticFiles()` is called in `Program.cs`
2. Verify the image path in the database matches the file location
3. Check file permissions on the `wwwroot/images` folder
4. Verify the image file exists at the path

### Upload Fails

1. Check file size (must be < 10 MB)
2. Verify file extension is allowed
3. Check authentication token is valid
4. Check server logs for detailed error messages

### Path Issues

- Always use forward slashes in paths: `images/hero/image.jpg`
- Don't include leading slash in database: `images/hero/image.jpg` (not `/images/hero/image.jpg`)
- The static file middleware will serve it at `/images/hero/image.jpg`




