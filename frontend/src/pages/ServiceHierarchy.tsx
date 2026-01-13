import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ServiceConfig, serviceApi } from '../services/api'
import './ServiceHierarchy.css'

interface ServiceNode {
  service: ServiceConfig
  children: ServiceNode[]
}

const ServiceHierarchy: React.FC = () => {
  const [services, setServices] = useState<ServiceConfig[]>([])
  const [hierarchy, setHierarchy] = useState<ServiceNode[]>([])
  const [editingService, setEditingService] = useState<ServiceConfig | null>(null)
  const [editForm, setEditForm] = useState({ 
    name: '', 
    slug: '', 
    isRootService: false, 
    rootElement: null as string | null 
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadServices()
  }, [])

  const loadServices = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await serviceApi.getAllServices()
      setServices(data)
      buildHierarchy(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load services')
      console.error('Error loading services:', err)
    } finally {
      setLoading(false)
    }
  }

  const buildHierarchy = (allServices: ServiceConfig[]) => {
    // Find all root services (services with isRootService = true)
    const rootServices = allServices.filter(s => s.isRootService)
    
    // Also find services that don't have a parent (orphaned or root)
    const allServiceIds = new Set(allServices.map(s => s.id))
    const topLevelServices = allServices.filter(s => 
      s.isRootService || !s.rootElement || !allServiceIds.has(s.rootElement)
    )
    
    // Build tree structure recursively
    const buildTree = (parent: ServiceConfig): ServiceNode => {
      const children = allServices
        .filter(s => s.rootElement === parent.id)
        .map(child => buildTree(child))
      
      return {
        service: parent,
        children
      }
    }

    // Build tree starting from root services
    const tree = rootServices.length > 0 
      ? rootServices.map(root => buildTree(root))
      : topLevelServices.map(service => buildTree(service))
    
    setHierarchy(tree)
  }

  // Get all descendant IDs of a service (to prevent circular references)
  const getDescendantIds = (serviceId: string): Set<string> => {
    const descendants = new Set<string>()
    
    const findDescendants = (parentId: string) => {
      const children = services.filter(s => s.rootElement === parentId)
      children.forEach(child => {
        if (child.id) {
          descendants.add(child.id)
          findDescendants(child.id)
        }
      })
    }
    
    findDescendants(serviceId)
    return descendants
  }

  const handleEdit = (service: ServiceConfig) => {
    setEditingService(service)
    setEditForm({
      name: service.name,
      slug: service.slug,
      isRootService: service.isRootService || false,
      rootElement: service.rootElement || null
    })
  }

  const handleCancelEdit = () => {
    setEditingService(null)
    setEditForm({ name: '', slug: '', isRootService: false, rootElement: null })
    setError(null)
  }

  const handleSaveEdit = async () => {
    if (!editingService || !editForm.name.trim() || !editForm.slug.trim()) {
      setError('Name and slug are required')
      return
    }

    // Validate: if not root service, root element is required
    if (!editForm.isRootService && !editForm.rootElement) {
      setError('Root Element is required when Is Root Service is false')
      return
    }

    // Prevent circular reference: service cannot be its own root
    if (editForm.rootElement === editingService.id) {
      setError('A service cannot reference itself as Root Element')
      return
    }

    // Prevent selecting descendants as parent (would create circular reference)
    if (editingService.id && editForm.rootElement) {
      const descendants = getDescendantIds(editingService.id)
      if (descendants.has(editForm.rootElement)) {
        setError('Cannot select a child service as parent. This would create a circular reference in the tree.')
        return
      }
    }

    // Check if changing from root to non-root: warn about children
    const wasRoot = editingService.isRootService
    const willBeRoot = editForm.isRootService
    const hasChildren = services.some(s => s.rootElement === editingService.id)
    
    if (wasRoot && !willBeRoot && hasChildren) {
      if (!window.confirm(
        `This service has ${services.filter(s => s.rootElement === editingService.id).length} child service(s). ` +
        `Making it non-root will orphan these children. They will need to be reassigned to a new parent. ` +
        `Do you want to continue?`
      )) {
        return
      }
    }

    setLoading(true)
    setError(null)

    try {
      const updatedService: ServiceConfig = {
        ...editingService,
        name: editForm.name.trim(),
        slug: editForm.slug.trim(),
        isRootService: editForm.isRootService,
        rootElement: editForm.isRootService ? null : editForm.rootElement
      }

      if (editingService.id) {
        await serviceApi.updateService(editingService.id, updatedService)
      }
      
      await loadServices()
      setEditingService(null)
      setEditForm({ name: '', slug: '', isRootService: false, rootElement: null })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update service')
      console.error('Error updating service:', err)
    } finally {
      setLoading(false)
    }
  }

  const renderServiceNode = (node: ServiceNode, level: number = 0, isLast: boolean = false, parentPath: string = ''): JSX.Element => {
    const isEditing = editingService?.id === node.service.id
    const hasChildren = node.children.length > 0

    return (
      <div key={node.service.id} className="tree-node">
        <div className="tree-node-wrapper">
          {/* Connection lines */}
          {level > 0 && (
            <div className="tree-connector">
              <div className="tree-line-vertical"></div>
              <div className={`tree-line-horizontal ${isLast ? 'last' : ''}`}></div>
            </div>
          )}
          
          {/* Service Node Card */}
          <div className={`service-card ${isEditing ? 'editing' : ''} ${node.service.isRootService ? 'root' : ''}`}>
            {isEditing ? (
              <div className="edit-form">
                <div className="form-group">
                  <label>Service Name</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    placeholder="Service name"
                  />
                </div>
                <div className="form-group">
                  <label>URL Slug</label>
                  <input
                    type="text"
                    value={editForm.slug}
                    onChange={(e) => setEditForm({ ...editForm, slug: e.target.value })}
                    placeholder="url-slug"
                  />
                  <small>URL: /service/{editForm.slug || 'your-slug'}</small>
                </div>
                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={editForm.isRootService}
                      onChange={(e) => {
                        const isRoot = e.target.checked
                        setEditForm({ 
                          ...editForm, 
                          isRootService: isRoot,
                          rootElement: isRoot ? null : editForm.rootElement
                        })
                      }}
                    />
                    <span>Is Root Service</span>
                  </label>
                </div>
                <div className="form-group">
                  <label>
                    Root Element {!editForm.isRootService && <span className="required">*</span>}
                  </label>
                <select
                  value={editForm.rootElement || ''}
                  onChange={(e) => {
                    const selectedId = e.target.value || null
                    // Validate: prevent selecting descendants
                    if (node.service.id && selectedId) {
                      const descendants = getDescendantIds(node.service.id)
                      if (descendants.has(selectedId)) {
                        setError('Cannot select a child service as parent. This would create a circular reference.')
                        return
                      }
                    }
                    setEditForm({ ...editForm, rootElement: selectedId })
                    setError(null)
                  }}
                  disabled={editForm.isRootService}
                  className="root-select"
                >
                  <option value="">-- Select Root Element --</option>
                  {services
                    .filter(s => {
                      // Exclude current service
                      if (s.id === node.service.id) return false
                      // Exclude descendants (prevent circular reference)
                      if (node.service.id) {
                        const descendants = getDescendantIds(node.service.id)
                        if (descendants.has(s.id || '')) return false
                      }
                      return true
                    })
                    .map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} {service.isRootService ? '(Root)' : ''}
                      </option>
                    ))}
                </select>
                {node.service.id && services.some(s => s.rootElement === node.service.id) && (
                  <div className="children-warning">
                    <small style={{ color: '#856404', display: 'block', marginTop: '5px' }}>
                      ⚠️ This service has {services.filter(s => s.rootElement === node.service.id).length} child service(s). 
                      {!editForm.isRootService && ' Making it non-root will orphan them.'}
                    </small>
                  </div>
                )}
                </div>
                <div className="edit-actions">
                  <button 
                    className="btn btn-primary" 
                    onClick={handleSaveEdit}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save'}
                  </button>
                  <button 
                    className="btn btn-secondary" 
                    onClick={handleCancelEdit}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="service-card-header">
                  <div className="service-title">
                    <h3 className="service-name">{node.service.name || 'Unnamed Service'}</h3>
                    {node.service.isRootService && (
                      <span className="root-badge">Root</span>
                    )}
                  </div>
                </div>
                <div className="service-card-body">
                  <div className="service-url">/service/{node.service.slug || 'untitled'}</div>
                  {hasChildren && (
                    <div className="children-indicator">
                      {node.children.length} {node.children.length === 1 ? 'child' : 'children'}
                    </div>
                  )}
                </div>
                <div className="service-card-actions">
                  <button 
                    className="btn btn-edit" 
                    onClick={() => handleEdit(node.service)}
                    title="Edit service"
                  >
                    Edit
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
        
        {/* Children nodes */}
        {hasChildren && (
          <div className="tree-children">
            {node.children.map((child, index) => 
              renderServiceNode(
                child, 
                level + 1, 
                index === node.children.length - 1,
                `${parentPath}-${index}`
              )
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="service-hierarchy-page">
      <div className="container">
        <div className="hierarchy-header">
          <h1>Service Hierarchy</h1>
          <div className="header-actions">
            <Link 
              to="/admin/services" 
              className="btn btn-secondary"
              style={{ textDecoration: 'none', display: 'inline-block', marginRight: '10px' }}
            >
              Back to Services
            </Link>
            <button 
              className="btn btn-primary" 
              onClick={loadServices}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {loading && !hierarchy.length ? (
          <div className="loading-state">
            <p>Loading services...</p>
          </div>
        ) : hierarchy.length === 0 ? (
          <div className="empty-state">
            <p>No root services found. Create a root service first.</p>
            <p className="hint">Go to Service Management to create services and mark them as root.</p>
          </div>
        ) : (
          <div className="hierarchy-tree">
            <div className="tree-header">
              <h2>Service Tree Structure</h2>
              <p className="tree-description">
                Root services are shown at the top level. Click "Edit" to modify service name and URL.
              </p>
            </div>
            {hierarchy.map(root => renderServiceNode(root))}
          </div>
        )}

        {/* Show orphaned services (services that are not root and don't have a valid parent) */}
        {services.length > 0 && (
          (() => {
            const allServiceIds = new Set(services.map(s => s.id))
            const orphanedServices = services.filter(
              s => !s.isRootService && (!s.rootElement || !allServiceIds.has(s.rootElement))
            )
            
            return orphanedServices.length > 0 ? (
              <div className="orphaned-services">
                <h3>Orphaned Services</h3>
                <p className="orphaned-hint">
                  These services are not root services and their parent is missing or invalid.
                </p>
                <div className="orphaned-list">
                  {orphanedServices.map(service => (
                    <div key={service.id} className="orphaned-service">
                      <span className="service-name">{service.name || 'Unnamed Service'}</span>
                      <span className="service-url">/service/{service.slug || 'untitled'}</span>
                      <button 
                        className="btn btn-edit" 
                        onClick={() => handleEdit(service)}
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null
          })()
        )}
      </div>
    </div>
  )
}

export default ServiceHierarchy

