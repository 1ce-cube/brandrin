# React Service Hierarchy Integration Examples

Quick examples showing how to integrate the hierarchy fields into your React application.

## Example 1: Using the Complete Form Component

```tsx
import { ServiceFormWithHierarchy } from './components/ServiceFormWithHierarchy';
import { ServiceConfigDto } from './types/service';

function CreateServicePage() {
  const handleSubmit = async (service: ServiceConfigDto) => {
    const token = localStorage.getItem('auth.token');
    
    const response = await fetch('http://localhost:5199/api/services', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(service)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create service');
    }

    // Redirect or show success message
    window.location.href = '/services';
  };

  return (
    <div>
      <h1>Create New Service</h1>
      <ServiceFormWithHierarchy
        onSubmit={handleSubmit}
        apiBaseUrl="http://localhost:5199/api"
      />
    </div>
  );
}
```

## Example 2: Adding to Existing Form Component

If you already have a service form, add just the hierarchy fields:

```tsx
import { ServiceHierarchyFields, useRootServices, validateHierarchyFields } from './components/ServiceHierarchyFields';
import { ServiceConfigDto } from './types/service';

function YourExistingServiceForm({ service, onSubmit }) {
  const [formData, setFormData] = useState<ServiceConfigDto>({
    // ... your existing form data
    isRootService: service?.isRootService ?? false,
    rootElement: service?.rootElement || null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Use the hook to fetch root services
  const { rootServices, loading } = useRootServices(
    'http://localhost:5199/api',
    service?.id
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate hierarchy fields
    const hierarchyErrors = validateHierarchyFields(
      formData.isRootService,
      formData.rootElement
    );
    
    if (Object.keys(hierarchyErrors).length > 0) {
      setErrors(hierarchyErrors);
      return;
    }

    // Submit your form
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Your existing fields */}
      <input 
        value={formData.name} 
        onChange={(e) => setFormData({...formData, name: e.target.value})}
      />
      
      {/* Add hierarchy fields */}
      <ServiceHierarchyFields
        isRootService={formData.isRootService}
        rootElement={formData.rootElement}
        rootServices={rootServices}
        loading={loading}
        errors={errors}
        onIsRootServiceChange={(isRoot) => 
          setFormData({...formData, isRootService: isRoot, rootElement: isRoot ? null : formData.rootElement})
        }
        onRootElementChange={(rootElement) => 
          setFormData({...formData, rootElement})
        }
      />
      
      <button type="submit">Save</button>
    </form>
  );
}
```

## Example 3: Using with React Hook Form

```tsx
import { useForm, Controller } from 'react-hook-form';
import { ServiceHierarchyFields, useRootServices } from './components/ServiceHierarchyFields';
import { ServiceConfigDto } from './types/service';

function ServiceFormWithReactHookForm({ service, onSubmit }) {
  const { register, handleSubmit, watch, control, formState: { errors } } = useForm<ServiceConfigDto>({
    defaultValues: {
      name: service?.name || '',
      slug: service?.slug || '',
      isRootService: service?.isRootService ?? false,
      rootElement: service?.rootElement || null,
    },
  });

  const isRootService = watch('isRootService');
  const { rootServices, loading } = useRootServices('http://localhost:5199/api', service?.id);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('name', { required: 'Name is required' })} />
      {errors.name && <span>{errors.name.message}</span>}

      <input {...register('slug', { required: 'Slug is required' })} />
      {errors.slug && <span>{errors.slug.message}</span>}

      {/* Hierarchy fields with React Hook Form */}
      <div>
        <label>
          <input type="checkbox" {...register('isRootService')} />
          Is Root Service
        </label>
      </div>

      <Controller
        name="rootElement"
        control={control}
        rules={{
          validate: (value) => {
            if (!isRootService && !value) {
              return 'Root Element is required when Is Root Service is false';
            }
            return true;
          },
        }}
        render={({ field }) => (
          <select {...field} disabled={isRootService} value={field.value || ''}>
            <option value="">-- Select Root Element --</option>
            {rootServices.map((root) => (
              <option key={root.id} value={root.id}>{root.name}</option>
            ))}
          </select>
        )}
      />
      {errors.rootElement && <span>{errors.rootElement.message}</span>}

      <button type="submit">Save</button>
    </form>
  );
}
```

## Example 4: Using with Axios

```tsx
import axios from 'axios';
import { ServiceFormWithHierarchy } from './components/ServiceFormWithHierarchy';
import { ServiceConfigDto } from './types/service';

// Setup axios instance
const api = axios.create({
  baseURL: 'http://localhost:5199/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth.token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function CreateServicePage() {
  const handleSubmit = async (service: ServiceConfigDto) => {
    try {
      await api.post('/services', service);
      // Handle success
      alert('Service created successfully!');
    } catch (error: any) {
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

## Example 5: Minimal Integration (Just the Fields)

If you want minimal code, just copy these fields into your form:

```tsx
function YourForm() {
  const [isRootService, setIsRootService] = useState(false);
  const [rootElement, setRootElement] = useState<string | null>(null);
  const [rootServices, setRootServices] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5199/api/services/root')
      .then(res => res.json())
      .then(data => setRootServices(data.services || []));
  }, []);

  return (
    <form>
      {/* Your other fields */}
      
      {/* Is Root Service */}
      <label>
        <input
          type="checkbox"
          checked={isRootService}
          onChange={(e) => {
            setIsRootService(e.target.checked);
            if (e.target.checked) setRootElement(null);
          }}
        />
        Is Root Service
      </label>

      {/* Root Element */}
      <label>
        Root Element {!isRootService && <span>*</span>}
        <select
          value={rootElement || ''}
          onChange={(e) => setRootElement(e.target.value || null)}
          disabled={isRootService}
        >
          <option value="">-- Select --</option>
          {rootServices.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>
    </form>
  );
}
```

## Quick Checklist

- [ ] Copy component files to your React app
- [ ] Update TypeScript interfaces to include `isRootService` and `rootElement`
- [ ] Add the fields to your service form
- [ ] Test creating a root service (Is Root Service = true)
- [ ] Test creating a child service (Is Root Service = false, Root Element required)
- [ ] Test editing existing services
- [ ] Verify API calls include the new fields
- [ ] Test validation (try submitting child service without Root Element)

## Common Issues

**Issue:** Root services not loading
- Check API endpoint is accessible
- Verify CORS configuration
- Check authentication token if required

**Issue:** Validation not working
- Ensure `isRootService` and `rootElement` are in your form state
- Check that validation function is called before submit

**Issue:** Root Element not clearing when checking Is Root Service
- Ensure the onChange handler clears rootElement when isRootService becomes true


