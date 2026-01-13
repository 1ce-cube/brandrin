import React, { useState, useEffect, useRef, useCallback } from 'react'
import { ServiceConfig, serviceApi } from '../services/api'
import BasicInfoEditor from '../components/serviceManagement/BasicInfoEditor'
import ServiceTagSelector from '../components/serviceManagement/ServiceTagSelector'
import HeroSectionEditor from '../components/serviceManagement/HeroSectionEditor'
import AboutSectionEditor from '../components/serviceManagement/AboutSectionEditor'
import PortfolioSectionEditor from '../components/serviceManagement/PortfolioSectionEditor'
import WhyChooseSectionEditor from '../components/serviceManagement/WhyChooseSectionEditor'
import AwardsSectionEditor from '../components/serviceManagement/AwardsSectionEditor'
import './ServiceManagement.css'
import './ServiceHierarchy.css'

interface ServiceNode {
  service: ServiceConfig
  children: ServiceNode[]
}

const ServiceManagement: React.FC = () => {
  const [services, setServices] = useState<ServiceConfig[]>([])
  const [hierarchy, setHierarchy] = useState<ServiceNode[]>([])
  const [currentService, setCurrentService] = useState<ServiceConfig | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [selectedSection, setSelectedSection] = useState<string>('basic')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Use ref to always access the latest currentService state
  const currentServiceRef = useRef<ServiceConfig | null>(null)
  useEffect(() => {
    currentServiceRef.current = currentService
  }, [currentService])

  // Available images for selection
  const availableHeroImages = [
    '/images/hero/creative-ag2a.jpg',
    '/images/hero/creative-ag2b.jpg',
    '/images/hero/hero-image.png',
    '/images/hero/freelancer.png',
  ]

  const availablePortfolioImages = [
    '/images/portfolio/image-1.jpg',
    '/images/portfolio/image-2.jpg',
    '/images/portfolio/image-3.jpg',
    '/images/portfolio/image-4.jpg',
    '/images/portfolio/image-5.jpg',
    '/images/portfolio/image-6.jpg',
    '/images/portfolio/image-7.jpg',
    '/images/portfolio/image-8.jpg',
    '/images/portfolio/image-9.jpg',
    '/images/portfolio/app-img1.jpg',
    '/images/portfolio/app-img2.jpg',
    '/images/portfolio/app-img3.jpg',
  ]

  const availableIcons = [
    '/images/icons/teama.svg',
    '/images/icons/link.svg',
    '/images/icons/tech.svg',
    '/images/icons/hi.svg',
    '/images/icons/badge.svg',
    '/images/icons/tin.svg',
    '/images/icons/house.svg',
    '/images/icons/travel-case.svg',
    '/images/icons/video-tutorials.svg',
    '/images/icons/taxi.svg',
    '/images/icons/event.svg',
    '/images/icons/smartphone.svg',
    '/images/icons/joystick.svg',
    '/images/icons/healthcare.svg',
    '/images/icons/money-growth.svg',
    '/images/icons/baker.svg',
    '/images/icons/mobile-app.svg',
    '/images/icons/groceries.svg',
  ]

  const defaultWhyChooseFeatures = [
    {
      icon: '/images/icons/teama.svg',
      title: 'Reliable Service. In House Team',
      description: 'In vel hendrerit nisi. Vestibulum eget risus velit.',
    },
    {
      icon: '/images/icons/link.svg',
      title: 'Trusted by People Like You',
      description: 'In vel hendrerit nisi. Vestibulum eget risus velit.',
    },
    {
      icon: '/images/icons/tech.svg',
      title: 'Complete Technical Competency',
      description: 'In vel hendrerit nisi. Vestibulum eget risus velit.',
    },
    {
      icon: '/images/icons/hi.svg',
      title: 'Friendly & Cordial in Nature',
      description: 'In vel hendrerit nisi. Vestibulum eget risus velit.',
    },
    {
      icon: '/images/icons/badge.svg',
      title: 'Excellent Quality Delivered on Time',
      description: 'In vel hendrerit nisi. Vestibulum eget risus velit.',
    },
    {
      icon: '/images/icons/tin.svg',
      title: 'Effective & Continuous Communication',
      description: 'In vel hendrerit nisi. Vestibulum eget risus velit.',
    },
  ]

  const defaultAwardsIndustries = [
    { icon: '/images/icons/house.svg', name: 'Real estate' },
    { icon: '/images/icons/travel-case.svg', name: 'Tour & Travels' },
    { icon: '/images/icons/video-tutorials.svg', name: 'Education' },
    { icon: '/images/icons/taxi.svg', name: 'Transport' },
    { icon: '/images/icons/event.svg', name: 'Event' },
    { icon: '/images/icons/smartphone.svg', name: 'eCommerce' },
    { icon: '/images/icons/joystick.svg', name: 'Game' },
    { icon: '/images/icons/healthcare.svg', name: 'Healthcare' },
    { icon: '/images/icons/money-growth.svg', name: 'Finance' },
    { icon: '/images/icons/baker.svg', name: 'Restaurant' },
    { icon: '/images/icons/mobile-app.svg', name: 'On-Demand' },
    { icon: '/images/icons/groceries.svg', name: 'Grocery' },
  ]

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
      console.warn('Unexpected error loading services:', err)
      try {
        const stored = localStorage.getItem('serviceConfigs')
        if (stored) {
          const data = JSON.parse(stored)
          const servicesData = data.services || []
          setServices(servicesData)
          buildHierarchy(servicesData)
        }
      } catch {
        setServices([])
        setHierarchy([])
      }
    } finally {
      setLoading(false)
    }
  }

  const buildHierarchy = (allServices: ServiceConfig[]) => {
    // Simple flat list - no hierarchy since we're using tags now
    const tree = allServices.map(service => ({
      service,
      children: [] as ServiceNode[]
    }))
    setHierarchy(tree)
  }

  const createNewService = () => {
    try {
      // Clear any previous errors
      setError(null)
      
      const newService: ServiceConfig = {
        id: undefined, // Will be set by the API
        name: '',
        slug: '',
        baseServiceTagId: undefined,
        childServiceTagId: undefined,
        hero: {
          header: 'Memorable Logos, Unforgettable Brands <span class="cd-words-wrapper"><b class="is-visible">Minimalist</b></span>',
          paragraph: 'Brandrin offers the best logo design service in India, crafting unique, memorable logos that capture your brand\'s story.',
          badgeText: 'Logo Design Services',
        },
        about: {
          header: 'Best Logo Design Service in India',
          paragraph: 'At Brandrin, we deliver the best logo design services in India, crafting impactful logos that define your brand\'s identity.',
          image1: '',
          image2: '',
          listItems: [
            'Wordmark Logos – brand name in stylish typography',
            'Lettermark Logos – initials or monograms',
            'Brandmark Icons – simple symbols without text',
          ],
        },
        portfolio: {
          images: [],
        },
        whyChoose: {
          header: 'Why Choose Brandrin',
          paragraph: 'Donec metus lorem, vulputate at sapien sit amet, auctor iaculis lorem. In vel hendrerit nisi. Vestibulum eget risus velit.',
          features: [...defaultWhyChooseFeatures],
        },
        awards: {
          industries: [...defaultAwardsIndustries],
        },
      }
      setCurrentService(newService)
      setIsEditing(true)
      setSelectedSection('basic')
    } catch (error) {
      console.error('Error creating new service:', error)
      setError('Failed to create new service. Please try again.')
    }
  }

  const editService = (service: ServiceConfig) => {
    setCurrentService({ ...service })
    setIsEditing(true)
    setSelectedSection('basic')
  }

  const renderServiceNode = (node: ServiceNode, level: number = 0, isLast: boolean = false): JSX.Element => {
    const hasChildren = node.children.length > 0

    return (
      <div key={node.service.id} className="tree-node">
        <div className="tree-node-wrapper">
          {level > 0 && (
            <div className="tree-connector">
              <div className="tree-line-vertical"></div>
              <div className={`tree-line-horizontal ${isLast ? 'last' : ''}`}></div>
            </div>
          )}
          
          <div className="service-card">
            <div className="service-card-header">
              <div className="service-title">
                <h3 className="service-name">{node.service.name || 'Unnamed Service'}</h3>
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
                onClick={() => editService(node.service)}
                title="Edit service"
              >
                Edit
              </button>
              {node.service.id && (
                <button
                  className="btn btn-danger"
                  onClick={() => node.service.id && handleDelete(node.service.id)}
                  title="Delete service"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
        
        {hasChildren && (
          <div className="tree-children">
            {node.children.map((child, index) => 
              renderServiceNode(child, level + 1, index === node.children.length - 1)
            )}
          </div>
        )}
      </div>
    )
  }

  const handleSave = async () => {
    if (!currentService) return

    setLoading(true)
    setError(null)

    try {
      const serviceData: ServiceConfig = {
        ...currentService,
      }

      if (currentService.id) {
        // Update existing service
        await serviceApi.updateService(currentService.id, serviceData)
      } else {
        // Create new service
        await serviceApi.createService(serviceData)
      }
      // Reload services list
      await loadServices()
      setIsEditing(false)
      setCurrentService(null)
      setSelectedSection('basic')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save service')
      console.error('Error saving service:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    setCurrentService(null)
    setSelectedSection('basic')
    setError(null)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this service?')) {
      return
    }

    setLoading(true)
    setError(null)

    try {
      await serviceApi.deleteService(id)
      await loadServices()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete service')
      console.error('Error deleting service:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleServiceChange = useCallback((updatedService: ServiceConfig) => {
    console.log('Service changed:', updatedService.baseServiceTagId, updatedService.childServiceTagId) // Debug log
    setCurrentService(updatedService)
  }, [])


  if (isEditing && currentService) {
    return (
      <div className="service-management-page">
        <div className="container">
          <div className="service-management-header">
            <h1>Service Management</h1>
            <div className="service-actions">
              <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                {loading ? 'Saving...' : 'Save Service'}
              </button>
              <button className="btn btn-secondary" onClick={handleCancel} disabled={loading}>
                Cancel
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message" style={{ padding: '15px', background: '#f8d7da', color: '#721c24', borderRadius: '4px', marginBottom: '20px' }}>
              {error}
            </div>
          )}

          <div className="service-form-container">
            <div className="service-form-sidebar">
              <button
                className={`sidebar-btn ${selectedSection === 'basic' ? 'active' : ''}`}
                onClick={() => setSelectedSection('basic')}
              >
                Basic Info
              </button>
              <button
                className={`sidebar-btn ${selectedSection === 'tags' ? 'active' : ''}`}
                onClick={() => setSelectedSection('tags')}
              >
                Service Tags
              </button>
              <button
                className={`sidebar-btn ${selectedSection === 'hero' ? 'active' : ''}`}
                onClick={() => setSelectedSection('hero')}
              >
                Hero Section
              </button>
              <button
                className={`sidebar-btn ${selectedSection === 'about' ? 'active' : ''}`}
                onClick={() => setSelectedSection('about')}
              >
                About Section
              </button>
              <button
                className={`sidebar-btn ${selectedSection === 'portfolio' ? 'active' : ''}`}
                onClick={() => setSelectedSection('portfolio')}
              >
                Portfolio
              </button>
              <button
                className={`sidebar-btn ${selectedSection === 'whyChoose' ? 'active' : ''}`}
                onClick={() => setSelectedSection('whyChoose')}
              >
                Why Choose Us
              </button>
              <button
                className={`sidebar-btn ${selectedSection === 'awards' ? 'active' : ''}`}
                onClick={() => setSelectedSection('awards')}
              >
                Company Awards
              </button>
            </div>

            <div className="service-form-content">
              {selectedSection === 'basic' && (
                <BasicInfoEditor key="basic" service={currentService} onChange={handleServiceChange} />
              )}

              {selectedSection === 'tags' && (
                <ServiceTagSelector
                  key="tags"
                  selectedBaseTagId={currentService.baseServiceTagId}
                  selectedChildTagId={currentService.childServiceTagId}
                  onChange={(baseTagId, childTagId) => {
                    handleServiceChange({ ...currentServiceRef.current, baseServiceTagId: baseTagId, childServiceTagId: childTagId })
                  }}
                />
              )}

              {selectedSection === 'hero' && (
                <HeroSectionEditor key="hero" service={currentService} onChange={handleServiceChange} />
              )}

              {selectedSection === 'about' && (
                <AboutSectionEditor
                  key="about"
                  service={currentService}
                  onChange={handleServiceChange}
                  availableImages={availableHeroImages}
                />
              )}

              {selectedSection === 'portfolio' && (
                <PortfolioSectionEditor
                  key="portfolio"
                  service={currentService}
                  onChange={handleServiceChange}
                  availableImages={availablePortfolioImages}
                />
              )}

              {selectedSection === 'whyChoose' && (
                <WhyChooseSectionEditor
                  key="whyChoose"
                  service={currentService}
                  onChange={handleServiceChange}
                  availableIcons={availableIcons}
                />
              )}

              {selectedSection === 'awards' && (
                <AwardsSectionEditor
                  key="awards"
                  service={currentService}
                  onChange={handleServiceChange}
                  availableIcons={availableIcons}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="service-management-page">
      <div className="container">
        <div className="service-management-header">
          <h1>Service Management</h1>
          <div className="service-actions">
            <button 
              className="btn btn-primary" 
              onClick={(e) => {
                e.preventDefault()
                createNewService()
              }} 
              disabled={loading}
              type="button"
            >
              Create New Service
            </button>
          </div>
        </div>

        {error && (
          <div className="error-message" style={{ padding: '15px', background: '#f8d7da', color: '#721c24', borderRadius: '4px', marginBottom: '20px' }}>
            {error}
          </div>
        )}

        {loading && !isEditing && (
          <div className="loading-state" style={{ textAlign: 'center', padding: '40px' }}>
            <p>Loading services...</p>
          </div>
        )}

        {!loading && !isEditing && (
          <div className="hierarchy-tree">
            <div className="tree-header">
              <h2>Service Hierarchy</h2>
              <p className="tree-description">
                Click "Edit" on any service to modify its details, hierarchy, and content sections.
              </p>
            </div>
            {hierarchy.length === 0 ? (
              <div className="empty-state">
                <p>No services created yet. Click "Create New Service" to get started.</p>
              </div>
            ) : (
              hierarchy.map((root, index) => renderServiceNode(root, 0, index === hierarchy.length - 1))
            )}

          </div>
        )}
      </div>
    </div>
  )
}

export default ServiceManagement
