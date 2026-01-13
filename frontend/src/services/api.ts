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
    try {
      const response = await fetch(`${API_BASE_URL}/services`, {
        method: "GET",
        headers: createHeaders(),
      });
      const data = await handleResponse<{ services: ServiceConfig[] }>(
        response
      );
      return data.services || [];
    } catch (error) {
      // Silently fallback to localStorage if API fails
      // Only log if it's not a network error (which is expected when backend is not available)
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        console.warn("API server not available, using localStorage fallback");
      } else {
        console.error("Error fetching services:", error);
      }
      // Fallback to localStorage if API fails
      return getServicesFromLocalStorage();
    }
  },

  // Get a single service by ID
  getServiceById: async (id: string): Promise<ServiceConfig | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/services/${id}`, {
        method: "GET",
        headers: createHeaders(),
      });
      return await handleResponse<ServiceConfig>(response);
    } catch (error) {
      console.error("Error fetching service:", error);
      // Fallback to localStorage
      const services = getServicesFromLocalStorage();
      return services.find((s) => s.id === id) || null;
    }
  },

  // Get a service by slug
  getServiceBySlug: async (slug: string): Promise<ServiceConfig | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/services/slug/${slug}`, {
        method: "GET",
        headers: createHeaders(),
      });
      
      // Handle 404 (service not found) explicitly
      if (response.status === 404) {
        // Try localStorage fallback before returning null
        const services = getServicesFromLocalStorage();
        return services.find((s) => s.slug === slug) || null;
      }
      
      return await handleResponse<ServiceConfig>(response);
    } catch (error) {
      // Handle network errors or other API errors
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        console.warn("API server not available, using localStorage fallback");
      } else {
        console.error("Error fetching service by slug:", error);
      }
      // Fallback to localStorage for network errors
      const services = getServicesFromLocalStorage();
      return services.find((s) => s.slug === slug) || null;
    }
  },

  // Create a new service
  createService: async (service: ServiceConfig): Promise<ServiceConfig> => {
    try {
      const response = await fetch(`${API_BASE_URL}/services`, {
        method: "POST",
        headers: createHeaders(),
        body: JSON.stringify(service),
      });
      const createdService = await handleResponse<ServiceConfig>(response);
      // Also save to localStorage as backup
      saveServiceToLocalStorage(createdService);
      return createdService;
    } catch (error) {
      console.error("Error creating service:", error);
      // Fallback to localStorage
      const savedService = saveServiceToLocalStorage(service);
      return savedService;
    }
  },

  // Update an existing service
  updateService: async (
    id: string,
    service: ServiceConfig
  ): Promise<ServiceConfig> => {
    try {
      const response = await fetch(`${API_BASE_URL}/services/${id}`, {
        method: "PUT",
        headers: createHeaders(),
        body: JSON.stringify(service),
      });
      const updatedService = await handleResponse<ServiceConfig>(response);
      // Also update localStorage as backup
      updateServiceInLocalStorage(updatedService);
      return updatedService;
    } catch (error) {
      console.error("Error updating service:", error);
      // Fallback to localStorage
      const updatedService = updateServiceInLocalStorage(service);
      return updatedService;
    }
  },

  // Delete a service
  deleteService: async (id: string): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE_URL}/services/${id}`, {
        method: "DELETE",
        headers: createHeaders(),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      // Also remove from localStorage
      removeServiceFromLocalStorage(id);
    } catch (error) {
      console.error("Error deleting service:", error);
      // Fallback to localStorage
      removeServiceFromLocalStorage(id);
      throw error;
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

  // Get all child tags
  getAllChildTags: async (): Promise<ChildServiceTag[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/servicetags/children`, {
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

// LocalStorage fallback functions
function getServicesFromLocalStorage(): ServiceConfig[] {
  try {
    const stored = localStorage.getItem("serviceConfigs");
    if (stored) {
      const data = JSON.parse(stored);
      return data.services || [];
    }
  } catch (error) {
    console.error("Error loading from localStorage:", error);
  }
  return [];
}

function saveServiceToLocalStorage(service: ServiceConfig): ServiceConfig {
  try {
    const services = getServicesFromLocalStorage();
    const newService = { ...service, id: service.id || Date.now().toString() };
    services.push(newService);
    localStorage.setItem("serviceConfigs", JSON.stringify({ services }));
    return newService;
  } catch (error) {
    console.error("Error saving to localStorage:", error);
    throw error;
  }
}

function updateServiceInLocalStorage(service: ServiceConfig): ServiceConfig {
  try {
    const services = getServicesFromLocalStorage();
    const index = services.findIndex((s) => s.id === service.id);
    if (index >= 0) {
      services[index] = service;
    } else {
      services.push(service);
    }
    localStorage.setItem("serviceConfigs", JSON.stringify({ services }));
    return service;
  } catch (error) {
    console.error("Error updating in localStorage:", error);
    throw error;
  }
}

function removeServiceFromLocalStorage(id: string): void {
  try {
    const services = getServicesFromLocalStorage();
    const filtered = services.filter((s) => s.id !== id);
    localStorage.setItem(
      "serviceConfigs",
      JSON.stringify({ services: filtered })
    );
  } catch (error) {
    console.error("Error removing from localStorage:", error);
  }
}
