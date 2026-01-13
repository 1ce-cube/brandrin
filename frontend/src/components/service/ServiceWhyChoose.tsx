import React from 'react'
import { Link } from 'react-router-dom'
import { LazyLoadImage } from 'react-lazy-load-image-component'
import { ServiceConfig } from '../../services/api'

interface ServiceWhyChooseProps {
  service: ServiceConfig
}

const ServiceWhyChoose: React.FC<ServiceWhyChooseProps> = ({ service }) => {
  const features = service.whyChoose?.features || []

  if (features.length === 0) {
    return null
  }

  return (
    <section className="service-block pad-tb bg-gradient3">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="common-heading ptag">
              <span>We Deliver Our Best</span>
              <h2
                dangerouslySetInnerHTML={{ __html: service.whyChoose?.header || 'Why Choose Brandrin' }}
              />
              <p 
                className="mb30"
                dangerouslySetInnerHTML={{ __html: service.whyChoose?.paragraph || 'Experience our premium services designed to meet your needs.' }}
              />
            </div>
          </div>
        </div>
        <div className="row justify-content-center">
          {features.map((feature, index) => (
            <div
              key={index}
              className="col-lg-4 col-sm-6 mt30 wow fadeIn"
              data-wow-delay={`${(index + 1) * 0.3}s`}
            >
              <div className="s-block wide-sblock">
                <div className="s-card-icon">
                  <LazyLoadImage
                    src={feature.icon}
                    alt={feature.title}
                    className="img-fluid"
                    effect="blur"
                  />
                </div>
                <div className="s-block-content">
                  <h4>{feature.title}</h4>
                  <p>{feature.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="-cta-btn mt70">
          <div className="free-cta-title v-center wow zoomInDown" data-wow-delay="1.8s">
            <p>
              Let's Start a <span>New Project</span> Together
            </p>
            <Link to="/get-quote" className="niwax-btn2">
              Inquire Now
              <i className="fas fa-chevron-right fa-icon"></i>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ServiceWhyChoose

