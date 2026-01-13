# React Service Hierarchy Implementation Guide

This guide shows how to add `IsRootService` and `RootElement` fields to your React service form with proper validation.

## Overview

The backend API now supports hierarchical service structure:
- **IsRootService**: Boolean field indicating if this is a root menu element
- **RootElement**: ID of the parent root service (required when IsRootService is false)

## Validation Rules

1. If `IsRootService = true`: `RootElement` is **not required** (will be set to null)
2. If `IsRootService = false`: `RootElement` is **mandatory** and must reference an existing root service

## Step 1: Update TypeScript Interface

Update your `ServiceConfigDto` interface in your React app (typically in `src/types/service.ts` or similar):

```typescript
export interface ServiceConfigDto {
  id?: string;
  name: string;
  slug: string;
  isRootService: boolean;        // NEW
  rootElement?: string | null;    // NEW
  hero: ServiceHeroDto;
  about: ServiceAboutDto;
  portfolio: ServicePortfolioDto;
  whyChoose: ServiceWhyChooseDto;
  awards: ServiceAwardsDto;
}
```

## Step 2: Update Service Form Component

Add the fields to your service form component. Here's an example implementation:

```tsx
import React, { useState, useEffect } from 'react';
import { ServiceConfigDto } from '../types/service';
import { api } from '../services/api';

interface ServiceFormProps {
  service?: ServiceConfigDto;
  onSubmit: (service: ServiceConfigDto) => void;
  onCancel?: () => void;
}

export const ServiceForm: React.FC<ServiceFormProps> = ({ 
  service, 
  onSubmit, 
  onCancel 
}) => {
  const [formData, setFormData] = useState<ServiceConfigDto>({
    name: service?.name || '',
    slug: service?.slug || '',
    isRootService: service?.isRootService ?? false,
    rootElement: service?.rootElement || null,
    hero: service?.hero || { header: '', paragraph: '', badgeText: '' },
    about: service?.about || { header: '', paragraph: '', image1: '', image2: '', listItems: [] },
    portfolio: service?.portfolio || { images: [] },
    whyChoose: service?.whyChoose || { header: '', paragraph: '', features: [] },
    awards: service?.awards || { industries: [] },
  });

  const [rootServices, setRootServices] = useState<ServiceConfigDto[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Fetch root services for dropdown
  useEffect(() => {
    const fetchRootServices = async () => {
      try {
        // Use optimized endpoint to get only root services
        const response = await api.get('/services/root', {
          params: service?.id ? { excludeId: service.id } : {}
        });
        const rootServices = response.data.services || [];
        setRootServices(rootServices);
      } catch (error) {
        console.error('Failed to fetch root services:', error);
        // Fallback: fetch all services and filter
        try {
          const response = await api.get('/services');
          const allServices = response.data.services || [];
          const roots = allServices.filter(
            (s: ServiceConfigDto) => s.isRootService && s.id !== service?.id
          );
          setRootServices(roots);
        } catch (fallbackError) {
          console.error('Fallback fetch also failed:', fallbackError);
        }
      }
    };

    fetchRootServices();
  }, [service?.id]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Basic validations
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.slug.trim()) {
      newErrors.slug = 'Slug is required';
    }

    // Hierarchy validation
    if (!formData.isRootService && !formData.rootElement) {
      newErrors.rootElement = 'Root Element is required when Is Root Service is false';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Prepare data: if IsRootService is true, set RootElement to null
    const submitData: ServiceConfigDto = {
      ...formData,
      rootElement: formData.isRootService ? null : formData.rootElement,
    };

    onSubmit(submitData);
  };

  const handleIsRootServiceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isRoot = e.target.checked;
    setFormData(prev => ({
      ...prev,
      isRootService: isRoot,
      // Clear rootElement when switching to root service
      rootElement: isRoot ? null : prev.rootElement,
    }));
    
    // Clear validation error when switching
    if (isRoot) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.rootElement;
        return newErrors;
      });
    }
  };

  const handleRootElementChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value || null;
    setFormData(prev => ({
      ...prev,
      rootElement: value,
    }));
    
    // Clear validation error
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.rootElement;
      return newErrors;
    });
  };

  return (
    <form onSubmit={handleSubmit} className="service-form">
      {/* Existing fields */}
      <div className="form-group">
        <label htmlFor="name">Service Name *</label>
        <input
          type="text"
          id="name"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          className={errors.name ? 'error' : ''}
        />
        {errors.name && <span className="error-message">{errors.name}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="slug">Slug *</label>
        <input
          type="text"
          id="slug"
          value={formData.slug}
          onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
          className={errors.slug ? 'error' : ''}
        />
        {errors.slug && <span className="error-message">{errors.slug}</span>}
      </div>

      {/* NEW: Is Root Service Field */}
      <div className="form-group">
        <label htmlFor="isRootService" className="checkbox-label">
          <input
            type="checkbox"
            id="isRootService"
            checked={formData.isRootService}
            onChange={handleIsRootServiceChange}
          />
          <span>Is Root Service</span>
        </label>
        <small className="form-hint">
          Check this if this service is a root element in the menu
        </small>
      </div>

      {/* NEW: Root Element Field */}
      <div className="form-group">
        <label htmlFor="rootElement">
          Root Element {!formData.isRootService && <span className="required">*</span>}
        </label>
        <select
          id="rootElement"
          value={formData.rootElement || ''}
          onChange={handleRootElementChange}
          disabled={formData.isRootService}
          className={errors.rootElement ? 'error' : ''}
        >
          <option value="">-- Select Root Element --</option>
          {rootServices.map((rootService) => (
            <option key={rootService.id} value={rootService.id}>
              {rootService.name}
            </option>
          ))}
        </select>
        {errors.rootElement && (
          <span className="error-message">{errors.rootElement}</span>
        )}
        {formData.isRootService && (
          <small className="form-hint">
            Root Element is not required for root services
          </small>
        )}
        {!formData.isRootService && (
          <small className="form-hint">
            Select the parent root service for this service
          </small>
        )}
      </div>

      {/* Rest of your form fields (Hero, About, Portfolio, etc.) */}
      
      <div className="form-actions">
        <button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Service'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};
```

## Step 3: Update API Service (if needed)

Ensure your API service includes the new fields when sending requests:

```typescript
// src/services/api.ts or similar

export const createService = async (service: ServiceConfigDto) => {
  const response = await api.post('/services', service);
  return response.data;
};

export const updateService = async (id: string, service: ServiceConfigDto) => {
  const response = await api.put(`/services/${id}`, service);
  return response.data;
};

export const getAllServices = async () => {
  const response = await api.get('/services');
  return response.data.services || [];
};

// NEW: Get only root services (optimized for dropdown)
export const getRootServices = async (excludeId?: string) => {
  const params = excludeId ? { excludeId } : {};
  const response = await api.get('/services/root', { params });
  return response.data.services || [];
};
```

## Step 4: Styling (Optional)

Add some CSS for better UX:

```css
.service-form {
  max-width: 800px;
  margin: 0 auto;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  width: auto;
  cursor: pointer;
}

.form-group select {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.form-group select:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.form-hint {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: #666;
}

.error-message {
  display: block;
  margin-top: 0.25rem;
  color: #dc3545;
  font-size: 0.875rem;
}

.form-group input.error,
.form-group select.error {
  border-color: #dc3545;
}

.required {
  color: #dc3545;
}
```

## Step 5: Alternative Implementation with React Hook Form

If you're using React Hook Form, here's an alternative implementation:

```tsx
import { useForm, Controller } from 'react-hook-form';
import { ServiceConfigDto } from '../types/service';

export const ServiceFormWithHookForm: React.FC<ServiceFormProps> = ({ 
  service, 
  onSubmit 
}) => {
  const { register, handleSubmit, watch, control, formState: { errors } } = useForm<ServiceConfigDto>({
    defaultValues: {
      name: service?.name || '',
      slug: service?.slug || '',
      isRootService: service?.isRootService ?? false,
      rootElement: service?.rootElement || null,
      // ... other fields
    },
  });

  const isRootService = watch('isRootService');

  const onSubmitForm = (data: ServiceConfigDto) => {
    // Ensure rootElement is null if isRootService is true
    const submitData: ServiceConfigDto = {
      ...data,
      rootElement: data.isRootService ? null : data.rootElement,
    };
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmitForm)}>
      {/* Name, Slug fields */}
      
      {/* Is Root Service */}
      <div className="form-group">
        <label>
          <input
            type="checkbox"
            {...register('isRootService')}
          />
          Is Root Service
        </label>
      </div>

      {/* Root Element */}
      <div className="form-group">
        <label>
          Root Element {!isRootService && <span className="required">*</span>}
        </label>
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
            <select
              {...field}
              disabled={isRootService}
              value={field.value || ''}
            >
              <option value="">-- Select Root Element --</option>
              {rootServices.map((rootService) => (
                <option key={rootService.id} value={rootService.id}>
                  {rootService.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.rootElement && (
          <span className="error-message">{errors.rootElement.message}</span>
        )}
      </div>

      <button type="submit">Save Service</button>
    </form>
  );
};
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

## API Endpoints

### Get Root Services (New Endpoint)
```
GET /api/services/root?excludeId={id}
```
Returns only root services, optionally excluding a specific service ID (useful when editing).

**Response:**
```json
{
  "services": [
    {
      "id": "123",
      "name": "Web Development",
      "slug": "web-development",
      "isRootService": true,
      "rootElement": null,
      ...
    }
  ]
}
```

### API Response Format

The API returns services with the new fields:

```json
{
  "id": "123",
  "name": "Web Development",
  "slug": "web-development",
  "isRootService": true,
  "rootElement": null,
  "hero": { ... },
  "about": { ... },
  ...
}
```

## Error Handling

The backend will return validation errors:

```json
{
  "message": "RootElement is required when IsRootService is false."
}
```

Handle this in your error handling:

```typescript
try {
  await createService(formData);
} catch (error: any) {
  if (error.response?.data?.message) {
    setErrors({ rootElement: error.response.data.message });
  }
}
```

## Summary

1. ✅ Update TypeScript interface to include `isRootService` and `rootElement`
2. ✅ Add checkbox for "Is Root Service"
3. ✅ Add dropdown for "Root Element" (disabled when Is Root Service is checked)
4. ✅ Add validation: Root Element required when Is Root Service is false
5. ✅ Fetch root services for dropdown options
6. ✅ Clear Root Element when switching to root service
7. ✅ Handle API errors appropriately

This implementation ensures proper validation and user experience for the hierarchical service structure.

