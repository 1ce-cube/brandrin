// Image Upload API Service
// Handles image uploads to .NET backend

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export interface ImageUploadResponse {
  path: string;
  url: string;
  message: string;
}

export interface MultipleImageUploadResponse {
  uploadedImages: ImageUploadResponse[];
  errors: string[];
  totalUploaded: number;
  totalFailed: number;
}

// Get authentication token from localStorage
function getAuthToken(): string | null {
  try {
    const authState = localStorage.getItem("auth");
    if (authState) {
      const auth = JSON.parse(authState);
      return auth.token || null;
    }
  } catch (error) {
    console.error("Error getting auth token:", error);
  }
  return null;
}

// Create headers for multipart/form-data (without Content-Type header, browser will set it with boundary)
function createHeaders(): HeadersInit {
  const headers: HeadersInit = {};

  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
}

// Helper function to handle API responses
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: response.statusText }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export const imageApi = {
  /**
   * Upload a single image to the server
   * This is called when user clicks save
   * @param file - The File object to upload
   * @param category - Image category (hero, about, portfolio, icons, general)
   * @param serviceId - Optional service ID for service-specific folder structure
   * @returns The uploaded image path and URL
   */
  uploadImage: async (
    file: File,
    category: string = "general",
    serviceId?: string
  ): Promise<ImageUploadResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", category);
    if (serviceId) {
      formData.append("serviceId", serviceId);
    }

    const response = await fetch(`${API_BASE_URL}/images/upload`, {
      method: "POST",
      headers: createHeaders(),
      body: formData,
    });

    return handleResponse<ImageUploadResponse>(response);
  },

  /**
   * Upload multiple images to the server
   * @param files - Array of File objects to upload
   * @param category - Image category
   * @param serviceId - Optional service ID for service-specific folder structure
   * @returns Upload results with paths and any errors
   */
  uploadMultipleImages: async (
    files: File[],
    category: string = "general",
    serviceId?: string
  ): Promise<MultipleImageUploadResponse> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });
    formData.append("category", category);
    if (serviceId) {
      formData.append("serviceId", serviceId);
    }

    const response = await fetch(`${API_BASE_URL}/images/upload-multiple`, {
      method: "POST",
      headers: createHeaders(),
      body: formData,
    });

    return handleResponse<MultipleImageUploadResponse>(response);
  },

  /**
   * Delete an image from the server
   * @param imagePath - The path of the image to delete (e.g., "images/hero/abc123.jpg")
   */
  deleteImage: async (imagePath: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/images/${imagePath}`, {
      method: "DELETE",
      headers: createHeaders(),
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: response.statusText }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }
  },
};

