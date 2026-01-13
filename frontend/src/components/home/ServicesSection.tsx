import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LazyLoadImage } from 'react-lazy-load-image-component'
import { serviceApi, ServiceConfig } from '../../services/api'

const ServicesSection: React.FC = () => {
  const [services, setServices] = useState<ServiceConfig[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadServices = async () => {
      try {
        const data = await serviceApi.getAllServices()
        setServices(data)
      } catch (error) {
        console.error('Error loading services:', error)
        setServices([])
      } finally {
        setLoading(false)
      }
    }
    loadServices()
  }, [])

  return (
    <section className="dg-service2 pb120 pt120">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="common-heading-2 text-center">
              <span className="text-effect-2">Our Services</span>
              <h2 className="mb30">Your One-Stop IT & Design Agency – Trusted Worldwide</h2>
              <p>
                From unique logos to mobile apps and animation videos, our expert team turns your ideas into powerful digital assets. Let's craft something remarkable together.
              </p>
            </div>
          </div>
        </div>
        <div className="row upset ovr-bg2 ho-gdnt">
          {loading ? (
            <div className="col-12 text-center">
              <p>Loading services...</p>
            </div>
          ) : services.length === 0 ? (
            <div className="col-12 text-center">
              <p>No services available at the moment.</p>
            </div>
          ) : (
            services.map((service, index) => (
              <div
                key={service.id || index}
                className="col-lg-4 col-sm-6 mt30 wow fadeInUp"
                data-wow-delay={`${(index + 1) * 0.2}s`}
              >
                <div className="s-block up-hor ovr-base">
                  <div className="nn-card-set">
                    <div className="s-card-icon">
                      {service.hero?.header && (
                        <LazyLoadImage
                          src={service.portfolio?.images?.[0]?.imageUrl || '/images/default-service.png'}
                          alt={service.name}
                          className="img-fluid"
                          effect="blur"
                        />
                      )}
                    </div>
                  </div>
                </div>
                <div style={{ padding: '15px 0 0 0' }} align="center">
                  <Link to={`/service/${service.slug}`}>
                    Learn More <i className="fas fa-chevron-right fa-icon"></i>
                  </Link>
                </div>
              </div>
            ))
          )}
          <div className="-cta-btn mt70">
            <div className="free-cta-title v-center wow zoomInDown" data-wow-delay="1s">
              <p>
                Want to <span>kick start</span> your project right now?
              </p>
              <Link to="/get-quote" className="btn-main bg-btn6 lnk">
                Request a proposal
                <i className="fas fa-chevron-right fa-icon"></i>
                <span className="circle"></span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ServicesSection

