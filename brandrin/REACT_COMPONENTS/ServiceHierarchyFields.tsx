/**
 * Standalone Service Hierarchy Fields Component
 * 
 * Use this component if you want to add just the hierarchy fields
 * to your existing service form component.
 */

import React, { useState, useEffect } from 'react';

interface ServiceHierarchyFieldsProps {
  isRootService: boolean;
  rootElement: string | null | undefined;
  rootServices: Array<{ id: string; name: string }>;
  loading?: boolean;
  errors?: Record<string, string>;
  onIsRootServiceChange: (isRoot: boolean) => void;
  onRootElementChange: (rootElementId: string | null) => void;
}

export const ServiceHierarchyFields: React.FC<ServiceHierarchyFieldsProps> = ({
  isRootService,
  rootElement,
  rootServices,
  loading = false,
  errors = {},
  onIsRootServiceChange,
  onRootElementChange,
}) => {
  const handleIsRootServiceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isRoot = e.target.checked;
    onIsRootServiceChange(isRoot);
    // Clear root element when switching to root service
    if (isRoot) {
      onRootElementChange(null);
    }
  };

  const handleRootElementChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value || null;
    onRootElementChange(value);
  };

  return (
    <>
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
            checked={isRootService}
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
          Root Element {!isRootService && <span style={{ color: '#dc3545' }}>*</span>}
        </label>
        <select
          id="rootElement"
          value={rootElement || ''}
          onChange={handleRootElementChange}
          disabled={isRootService}
          className={errors.rootElement ? 'error' : ''}
          style={{
            width: '100%',
            padding: '0.5rem',
            border: errors.rootElement ? '1px solid #dc3545' : '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '1rem',
            backgroundColor: isRootService ? '#f5f5f5' : 'white',
            cursor: isRootService ? 'not-allowed' : 'pointer'
          }}
        >
          <option value="">-- Select Root Element --</option>
          {loading ? (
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
        {isRootService && (
          <small style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.875rem', color: '#666' }}>
            Root Element is not required for root services
          </small>
        )}
        {!isRootService && (
          <small style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.875rem', color: '#666' }}>
            Select the parent root service for this service
          </small>
        )}
      </div>
    </>
  );
};

/**
 * Hook to fetch root services
 */
export const useRootServices = (apiBaseUrl: string = 'http://localhost:5199/api', excludeId?: string) => {
  const [rootServices, setRootServices] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRootServices = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = excludeId 
          ? `${apiBaseUrl}/services/root?excludeId=${excludeId}`
          : `${apiBaseUrl}/services/root`;
        
        const response = await fetch(url, {
          headers: {
            'Content-Type': 'application/json',
            // Add auth token if needed
            // 'Authorization': `Bearer ${localStorage.getItem('auth.token')}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch root services');
        }

        const data = await response.json();
        const services = data.services || [];
        setRootServices(services.map((s: any) => ({ id: s.id, name: s.name })));
      } catch (err: any) {
        console.error('Failed to fetch root services:', err);
        setError(err.message);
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
            const roots = allServices
              .filter((s: any) => s.isRootService && s.id !== excludeId)
              .map((s: any) => ({ id: s.id, name: s.name }));
            setRootServices(roots);
          }
        } catch (fallbackError) {
          console.error('Fallback fetch also failed:', fallbackError);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchRootServices();
  }, [apiBaseUrl, excludeId]);

  return { rootServices, loading, error };
};

/**
 * Validation function for hierarchy fields
 */
export const validateHierarchyFields = (
  isRootService: boolean,
  rootElement: string | null | undefined
): Record<string, string> => {
  const errors: Record<string, string> = {};

  // RootElement is required when IsRootService is false
  if (!isRootService && !rootElement) {
    errors.rootElement = 'Root Element is required when Is Root Service is false';
  }

  return errors;
};

export default ServiceHierarchyFields;


