import React from 'react'
import { Link } from 'react-router-dom'
import { LazyLoadImage } from 'react-lazy-load-image-component'
import servicesData from '../../data/services.json'

const ServicesSection: React.FC = () => {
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
          {servicesData.services.map((service, index) => (
            <div
              key={service.id}
              className="col-lg-4 col-sm-6 mt30 wow fadeInUp"
              data-wow-delay={`${(index + 1) * 0.2}s`}
            >
              <div className="s-block up-hor ovr-base">
                <div className="nn-card-set">
                  <div className="s-card-icon">
                    <LazyLoadImage
                      src={service.image}
                      alt={service.title}
                      className="img-fluid"
                      effect="blur"
                    />
                  </div>
                </div>
              </div>
              <div style={{ padding: '15px 0 0 0' }} align="center">
                <Link to={service.link}>
                  Learn More <i className="fas fa-chevron-right fa-icon"></i>
                </Link>
              </div>
            </div>
          ))}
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

