# Service Management API Integration Guide

## Overview

The Service Management feature has been refactored to use API calls instead of localStorage. The API service includes fallback to localStorage for development purposes.

## API Service Structure

The API service is located at `src/services/api.ts` and provides the following methods:

- `getAllServices()` - Fetch all services
- `getServiceById(id)` - Fetch a single service by ID
- `getServiceBySlug(slug)` - Fetch a service by slug
- `createService(service)` - Create a new service
- `updateService(id, service)` - Update an existing service
- `deleteService(id)` - Delete a service

## API Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:3001/api
```

If `VITE_API_BASE_URL` is not set, the API will default to `http://localhost:3001/api`.

### Backend API Endpoints

Your backend should implement the following REST endpoints:

#### Base URL
```
http://localhost:3001/api
```

#### Endpoints

1. **GET /api/services**
   - Returns: `{ services: ServiceConfig[] }`
   - Fetches all services

2. **GET /api/services/:id**
   - Returns: `ServiceConfig`
   - Fetches a single service by ID

3. **GET /api/services/slug/:slug**
   - Returns: `ServiceConfig`
   - Fetches a service by slug

4. **POST /api/services**
   - Body: `ServiceConfig`
   - Returns: `ServiceConfig` (with generated ID)
   - Creates a new service

5. **PUT /api/services/:id**
   - Body: `ServiceConfig`
   - Returns: `ServiceConfig`
   - Updates an existing service

6. **DELETE /api/services/:id**
   - Returns: `204 No Content`
   - Deletes a service

### Authentication

The API service automatically includes authentication tokens from localStorage. The token is retrieved from the `auth` key in localStorage and sent as a Bearer token in the Authorization header.

If your backend uses a different authentication method, update the `getAuthToken()` and `createHeaders()` functions in `src/services/api.ts`.

## ServiceConfig Interface

```typescript
interface ServiceConfig {
  id?: string
  name: string
  slug: string
  hero: {
    header: string
    paragraph: string
    badgeText: string
  }
  about: {
    header: string
    paragraph: string
    image1: string
    image2: string
    listItems: string[]
  }
  portfolio: {
    images: string[]
  }
  whyChoose: {
    header: string
    paragraph: string
    features: Array<{
      icon: string
      title: string
      description: string
    }>
  }
  awards: {
    industries: Array<{
      icon: string
      name: string
    }>
  }
}
```

## Fallback to LocalStorage

If the API call fails, the service automatically falls back to localStorage. This allows development to continue even without a backend.

The localStorage key is: `serviceConfigs`

Structure:
```json
{
  "services": [ServiceConfig[]]
}
```

## Component Structure

The ServiceManagement page has been broken down into separate components:

- `BasicInfoEditor` - Service name and slug
- `HeroSectionEditor` - Hero section with rich text editors
- `AboutSectionEditor` - About section with image selection
- `PortfolioSectionEditor` - Portfolio image management
- `WhyChooseSectionEditor` - Why Choose Us section with features
- `AwardsSectionEditor` - Company awards/industries section

All components are located in `src/components/serviceManagement/`

## Usage

1. Set up your backend API with the endpoints listed above
2. Configure the `VITE_API_BASE_URL` environment variable
3. Ensure your backend returns data in the `ServiceConfig` format
4. The frontend will automatically use the API for all operations

## Error Handling

The API service includes error handling:
- Network errors are caught and logged
- Failed API calls fall back to localStorage
- Error messages are displayed to the user
- Loading states are managed during API calls

## Testing Without Backend

You can test the service management page without a backend:
- The API will attempt to call the backend
- On failure, it will automatically use localStorage
- All features work the same way with localStorage fallback



