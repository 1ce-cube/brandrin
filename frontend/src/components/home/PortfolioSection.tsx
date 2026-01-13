import React from 'react'
import { Link } from 'react-router-dom'
import { LazyLoadImage } from 'react-lazy-load-image-component'
import portfolioData from '../../data/portfolio.json'

const PortfolioSection: React.FC = () => {
  return (
    <section className="dg-portfolio-section pb120 pt120">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="common-heading-2">
              <span className="text-effect-2">Our Work</span>
              <h2 className="mb0">Our Latest Creative Work</h2>
            </div>
          </div>
        </div>
        <div className="row">
          {portfolioData.portfolio.map((item, index) => (
            <div
              key={item.id}
              className="col-lg-4 col-sm-6 single-card-item wow fadeInUp"
              data-wow-delay={`${(index + 1) * 0.2}s`}
            >
              <div className="isotope_item h-scl-">
                <div className="item-image h-scl-base">
                  <Link to="#">
                    <LazyLoadImage
                      src={item.image}
                      alt={item.title}
                      className="img-fluid"
                      effect="blur"
                    />
                  </Link>
                </div>
                <div className="item-info">
                  <h4>
                    <Link to="#">{item.title}</Link>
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

export default PortfolioSection

