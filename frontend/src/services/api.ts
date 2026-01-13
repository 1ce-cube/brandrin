// API Service for Service Management
// Replace the base URL with your actual backend API URL

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export interface BaseServiceTag {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  childTags: ChildServiceTag[];
}

export interface ChildServiceTag {
  id: string;
  baseServiceTagId: string;
  name: string;
  slug: string;
  sortOrder: number;
}

export interface MenuService {
  id: string;
  name: string;
  slug: string;
}

export interface MenuChildTag {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  services: MenuService[];
}

export interface MenuBaseTag {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  childTags: MenuChildTag[];
  services: MenuService[]; // Services directly under base tag when no child tags
}

export interface ServiceConfig {
  id?: string;
  name: string;
  slug: string;
  baseServiceTagId?: string; // Selected base tag ID (when no child tags exist)
  childServiceTagId?: string; // Selected child tag ID (when child tags exist)
  hero: {
    header: string;
    paragraph: string;
    badgeText: string;
  };
  about: {
    header: string;
    paragraph: string;
    image1: string;
    image2: string;
    listItems: string[];
  };
  portfolio: {
    images: Array<{
      imageUrl: string;
      name: string;
    }>;
  };
  whyChoose: {
    header: string;
    paragraph: string;
    features: Array<{
      icon: string;
      title: string;
      description: string;
    }>;
  };
  awards: {
    industries: Array<{
      icon: string;
      name: string;
    }>;
  };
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

// Get authentication token from Redux store or localStorage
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

// Create headers with authentication
function createHeaders(): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
}

// API Service Functions
export const serviceApi = {
  // Get all services
  getAllServices: async (): Promise<ServiceConfig[]> => {
    const response = await fetch(`${API_BASE_URL}/services`, {
      method: "GET",
      headers: createHeaders(),
    });
    const data = await handleResponse<{ services: ServiceConfig[] }>(
      response
    );
    return data.services || [];
  },

  // Get a service by slug
  getServiceBySlug: async (slug: string): Promise<ServiceConfig | null> => {
    const response = await fetch(`${API_BASE_URL}/services/slug/${slug}`, {
      method: "GET",
      headers: createHeaders(),
    });
    
    if (response.status === 404) {
      return null;
    }
    
    return await handleResponse<ServiceConfig>(response);
  },

  // Create a new service
  createService: async (service: ServiceConfig): Promise<ServiceConfig> => {
    const response = await fetch(`${API_BASE_URL}/services`, {
      method: "POST",
      headers: createHeaders(),
      body: JSON.stringify(service),
    });
    return await handleResponse<ServiceConfig>(response);
  },

  // Update an existing service
  updateService: async (
    id: string,
    service: ServiceConfig
  ): Promise<ServiceConfig> => {
    const response = await fetch(`${API_BASE_URL}/services/${id}`, {
      method: "PUT",
      headers: createHeaders(),
      body: JSON.stringify(service),
    });
    return await handleResponse<ServiceConfig>(response);
  },

  // Delete a service
  deleteService: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/services/${id}`, {
      method: "DELETE",
      headers: createHeaders(),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  },

  // Get all base service tags with their child tags
  getAllBaseTags: async (): Promise<BaseServiceTag[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/servicetags/base`, {
        method: "GET",
        headers: createHeaders(),
      });
      return await handleResponse<BaseServiceTag[]>(response);
    } catch (error) {
      console.error("Error fetching base tags:", error);
      return [];
    }
  },

  // Get child tags for a base tag
  getChildTagsByBaseTag: async (baseTagId: string): Promise<ChildServiceTag[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/servicetags/base/${baseTagId}/children`, {
        method: "GET",
        headers: createHeaders(),
      });
      return await handleResponse<ChildServiceTag[]>(response);
    } catch (error) {
      console.error("Error fetching child tags:", error);
      return [];
    }
  },

  // Get menu data with services grouped by base tags and child tags
  getMenuData: async (): Promise<MenuBaseTag[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/servicetags/menu`, {
        method: "GET",
        headers: createHeaders(),
      });
      return await handleResponse<MenuBaseTag[]>(response);
    } catch (error) {
      console.error("Error fetching menu data:", error);
      return [];
    }
  },
};
