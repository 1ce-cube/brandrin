# React Service Hierarchy Components

This folder contains ready-to-use React components for implementing the service hierarchy feature in your React application.

## Files

1. **ServiceFormWithHierarchy.tsx** - Complete service form component with IsRootService and RootElement fields

## How to Use

### Step 1: Copy the Component

Copy `ServiceFormWithHierarchy.tsx` to your React app, typically in:
```
src/components/ServiceFormWithHierarchy.tsx
```

### Step 2: Update Your Types (if needed)

If you already have TypeScript types defined, update them to include:
```typescript
export interface ServiceConfigDto {
  id?: string;
  name: string;
  slug: string;
  isRootService: boolean;        // NEW
  rootElement?: string | null;    // NEW
  // ... rest of your fields
}
```

### Step 3: Integrate into Your App

```tsx
import { ServiceFormWithHierarchy } from './components/ServiceFormWithHierarchy';
import { ServiceConfigDto } from './types/service';

function CreateServicePage() {
  const handleSubmit = async (service: ServiceConfigDto) => {
    try {
      const response = await fetch('http://localhost:5199/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth.token')}`
        },
        body: JSON.stringify(service)
      });

      if (!response.ok) {
        throw new Error('Failed to create service');
      }

      // Handle success
      console.log('Service created successfully');
    } catch (error) {
      throw error; // Component will handle the error
    }
  };

  return (
    <ServiceFormWithHierarchy
      onSubmit={handleSubmit}
      apiBaseUrl="http://localhost:5199/api"
    />
  );
}
```

### Step 4: For Editing Existing Service

```tsx
function EditServicePage({ serviceId }: { serviceId: string }) {
  const [service, setService] = useState<ServiceConfigDto | null>(null);

  useEffect(() => {
    // Fetch service
    fetch(`http://localhost:5199/api/services/${serviceId}`)
      .then(res => res.json())
      .then(data => setService(data));
  }, [serviceId]);

  const handleSubmit = async (updatedService: ServiceConfigDto) => {
    try {
      const response = await fetch(`http://localhost:5199/api/services/${serviceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth.token')}`
        },
        body: JSON.stringify(updatedService)
      });

      if (!response.ok) {
        throw new Error('Failed to update service');
      }

      // Handle success
      console.log('Service updated successfully');
    } catch (error) {
      throw error;
    }
  };

  if (!service) return <div>Loading...</div>;

  return (
    <ServiceFormWithHierarchy
      service={service}
      onSubmit={handleSubmit}
      onCancel={() => window.history.back()}
      apiBaseUrl="http://localhost:5199/api"
    />
  );
}
```

## Features

✅ **Is Root Service Checkbox** - Toggle to mark service as root element
✅ **Root Element Dropdown** - Select parent root service (disabled when Is Root Service is checked)
✅ **Client-side Validation** - Validates that Root Element is required when Is Root Service is false
✅ **Server-side Error Handling** - Displays API validation errors
✅ **Auto-fetch Root Services** - Automatically loads root services for dropdown
✅ **Loading States** - Shows loading indicators during API calls
✅ **Inline Styling** - No external CSS dependencies (can be customized)

## Validation Rules

- If `IsRootService = true`: `RootElement` is optional (disabled)
- If `IsRootService = false`: `RootElement` is **required**

## API Endpoints Used

- `GET /api/services/root` - Fetch root services for dropdown
- `GET /api/services` - Fallback if root endpoint fails
- `POST /api/services` - Create new service
- `PUT /api/services/{id}` - Update existing service

## Customization

### Using with Your API Client

If you're using axios or another HTTP client:

```tsx
import axios from 'axios';

const handleSubmit = async (service: ServiceConfigDto) => {
  if (service.id) {
    await axios.put(`/api/services/${service.id}`, service);
  } else {
    await axios.post('/api/services', service);
  }
};
```

### Styling

The component uses inline styles for simplicity. You can:
1. Replace inline styles with CSS classes
2. Use a CSS-in-JS library (styled-components, emotion, etc.)
3. Use Tailwind CSS classes

### Authentication

Update the fetch calls to include your authentication token:

```tsx
headers: {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getAuthToken()}`
}
```

## Testing

1. **Test Root Service Creation:**
   - Check "Is Root Service"
   - Root Element should be disabled
   - Submit should work without Root Element

2. **Test Child Service Creation:**
   - Uncheck "Is Root Service"
   - Root Element should be enabled and required
   - Try submitting without selecting Root Element - should show error
   - Select a root service and submit - should work

3. **Test Editing:**
   - Edit a root service - Root Element should be disabled
   - Edit a child service - Root Element should show current parent

## Troubleshooting

### Root Services Not Loading

- Check that the API endpoint `/api/services/root` is accessible
- Verify CORS is configured correctly
- Check browser console for errors
- Ensure authentication token is included if required

### Validation Not Working

- Ensure `isRootService` and `rootElement` are included in your TypeScript interface
- Check that the form data structure matches `ServiceConfigDto`

### API Errors

- Check network tab in browser DevTools
- Verify API is running on correct port
- Ensure request body matches expected format


