import React, { useState, useEffect } from 'react';

// Types - Update these to match your existing types
export interface ServiceConfigDto {
  id?: string;
  name: string;
  slug: string;
  isRootService: boolean;
  rootElement?: string | null;
  hero: ServiceHeroDto;
  about: ServiceAboutDto;
  portfolio: ServicePortfolioDto;
  whyChoose: ServiceWhyChooseDto;
  awards: ServiceAwardsDto;
}

export interface ServiceHeroDto {
  header: string;
  paragraph: string;
  badgeText: string;
}

export interface ServiceAboutDto {
  header: string;
  paragraph: string;
  image1: string;
  image2: string;
  listItems: string[];
}

export interface ServicePortfolioDto {
  images: Array<{
    imageUrl: string;
    name: string;
  }>;
}

export interface ServiceWhyChooseDto {
  header: string;
  paragraph: string;
  features: ServiceWhyChooseFeatureDto[];
}

export interface ServiceWhyChooseFeatureDto {
  icon: string;
  title: string;
  description: string;
}

export interface ServiceAwardsDto {
  industries: ServiceAwardIndustryDto[];
}

export interface ServiceAwardIndustryDto {
  icon: string;
  name: string;
}

interface ServiceFormProps {
  service?: ServiceConfigDto;
  onSubmit: (service: ServiceConfigDto) => Promise<void>;
  onCancel?: () => void;
  apiBaseUrl?: string;
}

export const ServiceFormWithHierarchy: React.FC<ServiceFormProps> = ({ 
  service, 
  onSubmit, 
  onCancel,
  apiBaseUrl = 'http://localhost:5199/api'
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
  const [loadingRoots, setLoadingRoots] = useState(false);

  // Fetch root services for dropdown
  useEffect(() => {
    const fetchRootServices = async () => {
      setLoadingRoots(true);
      try {
        // Use optimized endpoint to get only root services
        const url = service?.id 
          ? `${apiBaseUrl}/services/root?excludeId=${service.id}`
          : `${apiBaseUrl}/services/root`;
        
        const response = await fetch(url, {
          headers: {
            'Content-Type': 'application/json',
            // Add your auth token if needed
            // 'Authorization': `Bearer ${localStorage.getItem('auth.token')}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch root services');
        }

        const data = await response.json();
        const rootServices = data.services || [];
        setRootServices(rootServices);
      } catch (error) {
        console.error('Failed to fetch root services:', error);
        // Fallback: fetch all services and filter
        try {
          const response = await fetch(`${apiBaseUrl}/services`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            const allServices = data.services || [];
            const roots = allServices.filter(
              (s: ServiceConfigDto) => s.isRootService && s.id !== service?.id
            );
            setRootServices(roots);
          }
        } catch (fallbackError) {
          console.error('Fallback fetch also failed:', fallbackError);
        }
      } finally {
        setLoadingRoots(false);
      }
    };

    fetchRootServices();
  }, [service?.id, apiBaseUrl]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Basic validations
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.slug.trim()) {
      newErrors.slug = 'Slug is required';
    }

    // Hierarchy validation: RootElement is required when IsRootService is false
    if (!formData.isRootService && !formData.rootElement) {
      newErrors.rootElement = 'Root Element is required when Is Root Service is false';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // Prepare data: if IsRootService is true, set RootElement to null
      const submitData: ServiceConfigDto = {
        ...formData,
        rootElement: formData.isRootService ? null : formData.rootElement,
      };

      await onSubmit(submitData);
    } catch (error: any) {
      // Handle API errors
      if (error.response?.data?.message) {
        const errorMessage = error.response.data.message;
        if (errorMessage.includes('RootElement')) {
          setErrors({ rootElement: errorMessage });
        } else {
          setErrors({ submit: errorMessage });
        }
      } else {
        setErrors({ submit: 'Failed to save service. Please try again.' });
      }
    } finally {
      setLoading(false);
    }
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
    <form onSubmit={handleSubmit} className="service-form" style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Service Name */}
      <div className="form-group" style={{ marginBottom: '1.5rem' }}>
        <label htmlFor="name" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
          Service Name <span style={{ color: '#dc3545' }}>*</span>
        </label>
        <input
          type="text"
          id="name"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          className={errors.name ? 'error' : ''}
          style={{
            width: '100%',
            padding: '0.5rem',
            border: errors.name ? '1px solid #dc3545' : '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '1rem'
          }}
        />
        {errors.name && (
          <span style={{ display: 'block', marginTop: '0.25rem', color: '#dc3545', fontSize: '0.875rem' }}>
            {errors.name}
          </span>
        )}
      </div>

      {/* Slug */}
      <div className="form-group" style={{ marginBottom: '1.5rem' }}>
        <label htmlFor="slug" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
          Slug <span style={{ color: '#dc3545' }}>*</span>
        </label>
        <input
          type="text"
          id="slug"
          value={formData.slug}
          onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
          className={errors.slug ? 'error' : ''}
          style={{
            width: '100%',
            padding: '0.5rem',
            border: errors.slug ? '1px solid #dc3545' : '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '1rem'
          }}
        />
        {errors.slug && (
          <span style={{ display: 'block', marginTop: '0.25rem', color: '#dc3545', fontSize: '0.875rem' }}>
            {errors.slug}
          </span>
        )}
      </div>

      {/* Is Root Service Field */}
      <div className="form-group" style={{ marginBottom: '1.5rem' }}>
        <label 
          htmlFor="isRootService" 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            cursor: 'pointer',
            marginBottom: '0.5rem',
            fontWeight: 500
          }}
        >
          <input
            type="checkbox"
            id="isRootService"
            checked={formData.isRootService}
            onChange={handleIsRootServiceChange}
            style={{ width: 'auto', cursor: 'pointer' }}
          />
          <span>Is Root Service</span>
        </label>
        <small style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.875rem', color: '#666' }}>
          Check this if this service is a root element in the menu
        </small>
      </div>

      {/* Root Element Field */}
      <div className="form-group" style={{ marginBottom: '1.5rem' }}>
        <label htmlFor="rootElement" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
          Root Element {!formData.isRootService && <span style={{ color: '#dc3545' }}>*</span>}
        </label>
        <select
          id="rootElement"
          value={formData.rootElement || ''}
          onChange={handleRootElementChange}
          disabled={formData.isRootService}
          className={errors.rootElement ? 'error' : ''}
          style={{
            width: '100%',
            padding: '0.5rem',
            border: errors.rootElement ? '1px solid #dc3545' : '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '1rem',
            backgroundColor: formData.isRootService ? '#f5f5f5' : 'white',
            cursor: formData.isRootService ? 'not-allowed' : 'pointer'
          }}
        >
          <option value="">-- Select Root Element --</option>
          {loadingRoots ? (
            <option disabled>Loading root services...</option>
          ) : rootServices.length === 0 ? (
            <option disabled>No root services available</option>
          ) : (
            rootServices.map((rootService) => (
              <option key={rootService.id} value={rootService.id}>
                {rootService.name}
              </option>
            ))
          )}
        </select>
        {errors.rootElement && (
          <span style={{ display: 'block', marginTop: '0.25rem', color: '#dc3545', fontSize: '0.875rem' }}>
            {errors.rootElement}
          </span>
        )}
        {formData.isRootService && (
          <small style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.875rem', color: '#666' }}>
            Root Element is not required for root services
          </small>
        )}
        {!formData.isRootService && (
          <small style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.875rem', color: '#666' }}>
            Select the parent root service for this service
          </small>
        )}
      </div>

      {/* Submit Error */}
      {errors.submit && (
        <div style={{ 
          marginBottom: '1rem', 
          padding: '0.75rem', 
          backgroundColor: '#f8d7da', 
          color: '#721c24', 
          borderRadius: '4px',
          border: '1px solid #f5c6cb'
        }}>
          {errors.submit}
        </div>
      )}

      {/* Form Actions */}
      <div className="form-actions" style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
        <button 
          type="submit" 
          disabled={loading || loadingRoots}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: loading ? '#6c757d' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '1rem',
            fontWeight: 500
          }}
        >
          {loading ? 'Saving...' : 'Save Service'}
        </button>
        {onCancel && (
          <button 
            type="button" 
            onClick={onCancel}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 500
            }}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default ServiceFormWithHierarchy;


