import React from 'react'
import { Link } from 'react-router-dom'
import { LazyLoadImage } from 'react-lazy-load-image-component'
import { ServiceConfig } from '../../services/api'

interface ServicePortfolioProps {
  service: ServiceConfig
}

const ServicePortfolio: React.FC<ServicePortfolioProps> = ({ service }) => {
  // Handle both old format (string[]) and new format (objects with imageUrl and name)
  const portfolioImages = service.portfolio?.images || []
  const normalizedImages = portfolioImages.map((img: any) => {
    if (typeof img === 'string') {
      return { imageUrl: img, name: '' }
    }
    return { imageUrl: img.imageUrl || '', name: img.name || '' }
  })

  if (normalizedImages.length === 0) {
    return null
  }

  return (
    <section className="portfolio-page dark-bg4 bg-gradient6 pad-tb" id="work">
      <div className="container">
        <div className="row justify-content-left">
          <div className="col-lg-6">
            <div className="common-heading pp">
              <span>Our Work</span>
              <h2>Portfolio</h2>
            </div>
          </div>
        </div>
        <div className="row card-list justify-content-center">
          <div className="col-lg-4 col-md-6 grid-sizer"></div>
          {normalizedImages.map((image, index) => (
            <div
              key={index}
              className="col-lg-4 col-sm-6 single-card-item"
            >
              <div className="isotope_item hover-scale">
                <div className="item-image">
                  <Link to="#">
                    <LazyLoadImage
                      src={image.imageUrl}
                      alt={image.name || `${service.name} portfolio ${index + 1}`}
                      className="img-fluid"
                      effect="blur"
                    />
                  </Link>
                </div>
                <div className="item-info">
                  <h4>
                    <Link to="#">{image.name || `${service.name} Project ${index + 1}`}</Link>
                  </h4>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ServicePortfolio

