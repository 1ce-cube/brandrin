/**
 * Example component demonstrating the new image upload flow
 * 
 * Flow:
 * 1. User selects image -> stored temporarily with blob URL (no API call)
 * 2. User clicks save -> uploads to .NET API and returns permanent path
 * 
 * Usage:
 * - Import useImageUploadFlow hook
 * - Use handleImageSelect when user picks an image
 * - Use uploadImage or uploadAllImages when user clicks save
 */

import React, { useRef } from 'react';
import { useImageUploadFlow } from '../../hooks/useImageUploadFlow';

interface ImageUploadExampleProps {
  category?: string;
  serviceId?: string;
  onImageUploaded?: (path: string, url: string) => void;
}

export const ImageUploadExample: React.FC<ImageUploadExampleProps> = ({
  category = 'general',
  serviceId,
  onImageUploaded,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    temporaryImages,
    handleImageSelect,
    removeImage,
    uploadAllImages,
    uploading,
    uploadErrors,
  } = useImageUploadFlow();

  // Filter images by category
  const categoryImages = temporaryImages.filter((img) => img.category === category);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      handleImageSelect(file, category);
    } catch (error) {
      console.error('Error selecting image:', error);
      alert(error instanceof Error ? error.message : 'Failed to select image');
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    try {
      const results = await uploadAllImages(serviceId);
      
      // Check for successful uploads
      const successful = results.filter((r) => r.success);
      if (successful.length > 0) {
        successful.forEach((result) => {
          if (result.path && result.url && onImageUploaded) {
            onImageUploaded(result.path, result.url);
          }
        });
        alert(`Successfully uploaded ${successful.length} image(s)`);
      }

      // Check for errors
      const failed = results.filter((r) => !r.success);
      if (failed.length > 0) {
        console.error('Some images failed to upload:', failed);
        alert(`${failed.length} image(s) failed to upload. Check console for details.`);
      }
    } catch (error) {
      console.error('Error uploading images:', error);
      alert('Failed to upload images. Please try again.');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h3>Image Upload Example</h3>
      
      {/* File Input */}
      <div style={{ marginBottom: '20px' }}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/svg+xml"
          onChange={handleFileChange}
          disabled={uploading}
        />
      </div>

      {/* Preview Temporary Images */}
      {categoryImages.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h4>Temporary Images (Not yet uploaded):</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {categoryImages.map((img) => (
              <div key={img.id} style={{ position: 'relative', display: 'inline-block' }}>
                <img
                  src={img.previewUrl}
                  alt="Preview"
                  style={{
                    width: '150px',
                    height: '150px',
                    objectFit: 'cover',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                  }}
                />
                <button
                  onClick={() => removeImage(img.id)}
                  style={{
                    position: 'absolute',
                    top: '5px',
                    right: '5px',
                    background: 'red',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '24px',
                    height: '24px',
                    cursor: 'pointer',
                  }}
                  disabled={uploading}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Errors */}
      {uploadErrors.length > 0 && (
        <div style={{ marginBottom: '20px', color: 'red' }}>
          <h4>Errors:</h4>
          <ul>
            {uploadErrors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Save Button */}
      {categoryImages.length > 0 && (
        <button
          onClick={handleSave}
          disabled={uploading}
          style={{
            padding: '10px 20px',
            background: uploading ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: uploading ? 'not-allowed' : 'pointer',
          }}
        >
          {uploading ? 'Uploading...' : `Save ${categoryImages.length} Image(s)`}
        </button>
      )}
    </div>
  );
};

