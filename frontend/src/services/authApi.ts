// Auth API Service for connecting to .NET API
// Handles authentication endpoints

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface UserDto {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  isAdmin: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  expiresAt: string;
  user: UserDto;
}

// Helper function to handle API responses
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = response.statusText;
    let errorDetails: any = null;

    try {
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        errorDetails = await response.json();
        errorMessage =
          errorDetails.message ||
          errorDetails.title ||
          errorDetails.error ||
          errorMessage;

        // Include validation errors if present
        if (errorDetails.errors) {
          const validationErrors = Object.entries(errorDetails.errors)
            .map(
              ([key, value]: [string, any]) =>
                `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
            )
            .join("; ");
          if (validationErrors) {
            errorMessage += ` - ${validationErrors}`;
          }
        }
      } else {
        const text = await response.text();
        if (text) {
          errorMessage = text;
        }
      }
    } catch (parseError) {
      console.error("Error parsing error response:", parseError);
    }

    const error = new Error(
      errorMessage || `HTTP error! status: ${response.status}`
    );
    (error as any).status = response.status;
    (error as any).details = errorDetails;
    throw error;
  }
  return response.json();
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

// Auth API Service Functions
export const authApi = {
  // Login user
  login: async (request: LoginRequest): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(request),
        credentials: "include", // Include cookies if needed
      });

      return await handleResponse<AuthResponse>(response);
    } catch (error) {
      console.error("Error logging in:", error);

      // Provide more user-friendly error messages
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        throw new Error(
          "Unable to connect to the server. Please check if the API server is running and try again."
        );
      }

      // Re-throw with better error message if available
      if (error.message) {
        throw error;
      }

      throw new Error(error.message || "Login failed. Please try again.");
    }
  },

  // Register new user
  register: async (request: RegisterRequest): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(request),
        credentials: "include", // Include cookies if needed
      });
      return await handleResponse<AuthResponse>(response);
    } catch (error) {
      console.error("Error registering user:", error);
      // Provide more user-friendly error messages
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        throw new Error(
          "Unable to connect to the server. Please check if the API server is running and try again."
        );
      }
      throw error;
    }
  },

  // Get current user information
  getCurrentUser: async (): Promise<UserDto> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: "GET",
        headers: createHeaders(),
      });
      return await handleResponse<UserDto>(response);
    } catch (error) {
      console.error("Error fetching current user:", error);
      // Provide more user-friendly error messages
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        throw new Error(
          "Unable to connect to the server. Please check if the API server is running and try again."
        );
      }
      throw error;
    }
  },

  // Get all users (admin only)
  getAllUsers: async (): Promise<UserDto[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/users`, {
        method: "GET",
        headers: createHeaders(),
      });
      return await handleResponse<UserDto[]>(response);
    } catch (error) {
      console.error("Error fetching users:", error);
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        throw new Error(
          "Unable to connect to the server. Please check if the API server is running and try again."
        );
      }
      throw error;
    }
  },

  // Update user (admin only)
  updateUser: async (
    userId: string,
    userData: Partial<UserDto>
  ): Promise<UserDto> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/users/${userId}`, {
        method: "PUT",
        headers: createHeaders(),
        body: JSON.stringify(userData),
      });
      return await handleResponse<UserDto>(response);
    } catch (error) {
      console.error("Error updating user:", error);
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        throw new Error(
          "Unable to connect to the server. Please check if the API server is running and try again."
        );
      }
      throw error;
    }
  },

  // Create user as admin (doesn't log in the new user, returns UserDto only)
  createUserAsAdmin: async (request: RegisterRequest): Promise<UserDto> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/users`, {
        method: "POST",
        headers: createHeaders(),
        body: JSON.stringify(request),
      });
      return await handleResponse<UserDto>(response);
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        throw new Error(
          "Unable to connect to the server. Please check if the API server is running and try again."
        );
      }
      throw error;
    }
  },
};
