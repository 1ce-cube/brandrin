import { useState, useCallback } from 'react';
import { useImageUpload, TemporaryImage } from './useImageUpload';
import { imageApi, ImageUploadResponse } from '../services/imageApi';

export interface ImageUploadResult {
  success: boolean;
  path?: string;
  url?: string;
  error?: string;
}

/**
 * Complete hook for managing the image upload flow:
 * 1. User selects image -> stored temporarily with blob URL (client-side only)
 * 2. User clicks save -> uploads to .NET API and returns permanent path
 */
export function useImageUploadFlow() {
  const {
    temporaryImages,
    addImage,
    removeImage,
    getImagesByCategory,
    clearAllImages,
    getImageById,
  } = useImageUpload();

  const [uploading, setUploading] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);

  /**
   * Handle image selection - stores file temporarily with blob URL preview
   * No API call is made at this stage
   */
  const handleImageSelect = useCallback(
    (file: File, category: string = 'general'): string => {
      try {
        const previewUrl = addImage(file, category);
        setUploadErrors([]);
        return previewUrl;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to add image';
        setUploadErrors((prev) => [...prev, errorMessage]);
        throw error;
      }
    },
    [addImage]
  );

  /**
   * Upload a single temporary image to the server
   * Called when user clicks save
   * @param imageId - The ID of the temporary image to upload
   * @param serviceId - Optional service ID for service-specific folder structure
   * @returns The uploaded image path and URL
   */
  const uploadImage = useCallback(
    async (
      imageId: string,
      serviceId?: string
    ): Promise<ImageUploadResponse> => {
      const tempImage = getImageById(imageId);
      if (!tempImage) {
        throw new Error('Image not found in temporary storage');
      }

      setUploading(true);
      setUploadErrors([]);

      try {
        const result = await imageApi.uploadImage(
          tempImage.file,
          tempImage.category,
          serviceId
        );

        // Remove from temporary storage after successful upload
        removeImage(imageId);

        return result;
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to upload image';
        setUploadErrors((prev) => [...prev, errorMessage]);
        throw error;
      } finally {
        setUploading(false);
      }
    },
    [getImageById, removeImage]
  );

  /**
   * Upload all temporary images for a specific category
   * @param category - Category to upload images for
   * @param serviceId - Optional service ID for service-specific folder structure
   * @returns Array of upload results
   */
  const uploadImagesByCategory = useCallback(
    async (
      category: string,
      serviceId?: string
    ): Promise<ImageUploadResult[]> => {
      const imagesToUpload = getImagesByCategory(category);
      if (imagesToUpload.length === 0) {
        return [];
      }

      setUploading(true);
      setUploadErrors([]);

      const results: ImageUploadResult[] = [];

      try {
        // Upload all images in parallel
        const uploadPromises = imagesToUpload.map(async (tempImage) => {
          try {
            const result = await imageApi.uploadImage(
              tempImage.file,
              tempImage.category,
              serviceId
            );
            removeImage(tempImage.id);
            return {
              success: true,
              path: result.path,
              url: result.url,
            } as ImageUploadResult;
          } catch (error) {
            const errorMessage =
              error instanceof Error ? error.message : 'Failed to upload image';
            return {
              success: false,
              error: errorMessage,
            } as ImageUploadResult;
          }
        });

        const uploadResults = await Promise.all(uploadPromises);
        results.push(...uploadResults);

        // Collect errors
        const errors = uploadResults
          .filter((r) => !r.success)
          .map((r) => r.error || 'Unknown error');
        if (errors.length > 0) {
          setUploadErrors((prev) => [...prev, ...errors]);
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to upload images';
        setUploadErrors((prev) => [...prev, errorMessage]);
      } finally {
        setUploading(false);
      }

      return results;
    },
    [getImagesByCategory, removeImage]
  );

  /**
   * Upload all temporary images (regardless of category)
   * @param serviceId - Optional service ID for service-specific folder structure
   * @returns Array of upload results
   */
  const uploadAllImages = useCallback(
    async (serviceId?: string): Promise<ImageUploadResult[]> => {
      if (temporaryImages.length === 0) {
        return [];
      }

      setUploading(true);
      setUploadErrors([]);

      const results: ImageUploadResult[] = [];

      try {
        // Group by category and upload
        const categories = new Set(temporaryImages.map((img) => img.category));
        const uploadPromises = Array.from(categories).map((category) =>
          uploadImagesByCategory(category, serviceId)
        );

        const categoryResults = await Promise.all(uploadPromises);
        results.push(...categoryResults.flat());
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to upload images';
        setUploadErrors((prev) => [...prev, errorMessage]);
      } finally {
        setUploading(false);
      }

      return results;
    },
    [temporaryImages, uploadImagesByCategory]
  );

  return {
    // Temporary image management
    temporaryImages,
    handleImageSelect,
    removeImage,
    getImagesByCategory,
    clearAllImages,
    getImageById,

    // Upload functions
    uploadImage,
    uploadImagesByCategory,
    uploadAllImages,

    // State
    uploading,
    uploadErrors,
  };
}

