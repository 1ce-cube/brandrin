import { useState, useCallback, useEffect } from 'react';

export interface TemporaryImage {
  file: File;
  previewUrl: string;
  category: string;
  id: string;
}

/**
 * Hook for managing temporary image uploads with blob URLs
 * Images are stored in memory until user clicks save
 */
export function useImageUpload() {
  const [temporaryImages, setTemporaryImages] = useState<TemporaryImage[]>([]);

  /**
   * Add an image to temporary storage (client-side only)
   * Creates a blob URL for preview
   */
  const addImage = useCallback((file: File, category: string = 'general'): string => {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Allowed types: jpg, jpeg, png, gif, webp, svg');
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new Error('File size exceeds 10MB limit');
    }

    // Create blob URL for preview
    const previewUrl = URL.createObjectURL(file);
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const tempImage: TemporaryImage = {
      file,
      previewUrl,
      category,
      id,
    };

    setTemporaryImages((prev) => [...prev, tempImage]);
    return previewUrl;
  }, []);

  /**
   * Remove an image from temporary storage
   * Cleans up the blob URL to free memory
   */
  const removeImage = useCallback((id: string) => {
    setTemporaryImages((prev) => {
      const image = prev.find((img) => img.id === id);
      if (image) {
        // Clean up blob URL
        URL.revokeObjectURL(image.previewUrl);
      }
      return prev.filter((img) => img.id !== id);
    });
  }, []);

  /**
   * Get all temporary images for a specific category
   */
  const getImagesByCategory = useCallback(
    (category: string): TemporaryImage[] => {
      return temporaryImages.filter((img) => img.category === category);
    },
    [temporaryImages]
  );

  /**
   * Clear all temporary images
   * Cleans up all blob URLs
   */
  const clearAllImages = useCallback(() => {
    temporaryImages.forEach((img) => {
      URL.revokeObjectURL(img.previewUrl);
    });
    setTemporaryImages([]);
  }, [temporaryImages]);

  /**
   * Get a single image by ID
   */
  const getImageById = useCallback(
    (id: string): TemporaryImage | undefined => {
      return temporaryImages.find((img) => img.id === id);
    },
    [temporaryImages]
  );

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      temporaryImages.forEach((img) => {
        URL.revokeObjectURL(img.previewUrl);
      });
    };
  }, []);

  return {
    temporaryImages,
    addImage,
    removeImage,
    getImagesByCategory,
    clearAllImages,
    getImageById,
  };
}

