import React from 'react'
import { LazyLoadImage } from 'react-lazy-load-image-component'
import { ServiceConfig } from '../../services/api'

interface ServiceAboutProps {
  service: ServiceConfig
}

const ServiceAbout: React.FC<ServiceAboutProps> = ({ service }) => {
  const image1 = service.about.image1 || '/images/hero/creative-ag2a.jpg'
  const image2 = service.about.image2 || '/images/hero/creative-ag2b.jpg'

  return (
    <section className="why-choos-lg pad-tb deep-dark">
      <div className="container">
        <div className="row">
          <div className="col-lg-6">
            <div className="common-heading text-l">
              <span>{service.hero.badgeText || service.name}</span>
              <h2 
                className="mb20"
                dangerouslySetInnerHTML={{ __html: service.about.header || service.name }}
              />
              <p
                dangerouslySetInnerHTML={{ __html: service.about.paragraph || 'Experience our premium services designed to meet your needs.' }}
              />
              {service.about.listItems && service.about.listItems.length > 0 && (
                <>
                  <h5 className="mt20 mb10">What we offer:</h5>
                  <ul className="list-style-">
                    {service.about.listItems.map((item, index) => (
                      <li key={index}>
                        <strong>{item}</strong>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
          <div className="col-lg-6">
            <div className="img-design h-scl-">
              {image1 && (
                <div className="imgac">
                  <LazyLoadImage
                    src={image1}
                    alt={service.name}
                    className="ag-dg1 img-fluid h-scl-base"
                    effect="blur"
                  />
                </div>
              )}
              {image2 && (
                <div className="imgac h-scl-base">
                  <LazyLoadImage
                    src={image2}
                    alt={service.name}
                    className="ag-dg2 img-fluid"
                    effect="blur"
                  />
                </div>
              )}
              <div className="shpdez1 shpdzz"></div>
              <div className="shpdez2 shpdzz"></div>
              <div className="shpdez3 shpdzz"></div>
              <div className="shpdez4 shpdzz"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ServiceAbout

