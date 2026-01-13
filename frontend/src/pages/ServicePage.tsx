import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ServiceConfig, serviceApi } from '../services/api'
import ServiceHero from '../components/service/ServiceHero'
import ServiceCompanyAwards from '../components/service/ServiceCompanyAwards'
import ServiceAbout from '../components/service/ServiceAbout'
import ServicePortfolio from '../components/service/ServicePortfolio'
import ServiceTestimonials from '../components/service/ServiceTestimonials'
import ServicePricing from '../components/service/ServicePricing'
import ServiceWhyChoose from '../components/service/ServiceWhyChoose'
import ServiceClientSlider from '../components/service/ServiceClientSlider'
import LoadingSpinner from '../components/common/LoadingSpinner'
import '../styles/main.css'

const ServicePage: React.FC = () => {
  const { serviceSlug } = useParams()
  const navigate = useNavigate()
  const [service, setService] = useState<ServiceConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Initialize WOW.js for animations
    if (typeof window !== 'undefined') {
      import('wow.js').then((WOW) => {
        new WOW.default().init()
      })
    }
  }, [])

  useEffect(() => {
    const fetchService = async () => {
      if (!serviceSlug) {
        setError('Service slug is required')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        
        // Decode and trim the slug from URL
        const decodedSlug = decodeURIComponent(serviceSlug.trim())
        const serviceData = await serviceApi.getServiceBySlug(decodedSlug)
        
        if (!serviceData) {
          setError(`Service with slug '${decodedSlug}' not found`)
          setLoading(false)
          return
        }

        setService(serviceData)
      } catch (err) {
        console.error('Error fetching service:', err)
        setError('Failed to load service. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchService()
  }, [serviceSlug])

  if (loading) {
    return (
      <main>
        <LoadingSpinner />
      </main>
    )
  }

  if (error || !service) {
    return (
      <main>
        <div className="container" style={{ padding: '100px 20px', textAlign: 'center' }}>
          <h1>Service Not Found</h1>
          <p>{error || 'The service you are looking for does not exist.'}</p>
          <button 
            onClick={() => navigate('/')} 
            className="niwax-btn2"
            style={{ marginTop: '20px' }}
          >
            Go to Home
          </button>
        </div>
      </main>
    )
  }

  return (
    <main>
      <ServiceHero service={service} />
      <ServiceCompanyAwards service={service} />
      <ServiceAbout service={service} />
      <ServicePortfolio service={service} />
      <ServiceTestimonials />
      <ServicePricing />
      <ServiceWhyChoose service={service} />
      <ServiceClientSlider />
    </main>
  )
}

export default ServicePage

