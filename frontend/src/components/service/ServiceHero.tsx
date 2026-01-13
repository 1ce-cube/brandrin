import React from 'react'
import { Link } from 'react-router-dom'
import { ServiceConfig } from '../../services/api'

interface ServiceHeroProps {
  service: ServiceConfig
}

const ServiceHero: React.FC<ServiceHeroProps> = ({ service }) => {
  // Parse the header which may contain HTML
  const headerContent = service.hero.header || ''

  return (
    <section
      className="hero-section niwax-lp1"
      data-background="/images/banner/niwax-lpbg.jpg"
      id="home"
    >
      <div className="text-block">
        <div className="container">
          <div className="row v-center justify-content-between">
            <div className="col-lg-6">
              <div className="header-headings">
                <span className="text-effect-1">{service.hero.badgeText || 'Our Services'}</span>
                <h1 
                  className="wow fadeIn mt20 mb30 cd-headline clip" 
                  data-wow-delay=".4s"
                  dangerouslySetInnerHTML={{ __html: headerContent }}
                />
                <p 
                  className="wow fadeIn" 
                  data-wow-delay=".8s"
                  dangerouslySetInnerHTML={{ __html: service.hero.paragraph || 'Experience our premium services designed to meet your needs.' }}
                />
                <div className="niwaxbtnvideo mt30">
                  <Link to="/get-quote" className="niwax-btn2">
                    GET STARTED
                    <i className="fas fa-chevron-right fa-icon"></i>
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-lg-5 v-center">
              <div className="form-block formcover shadow">
                <h4>Request a Free Quote</h4>
                <form id="contactForm" data-bs-toggle="validator" className="shake mt30">
                  <div className="row">
                    <div className="form-group col-sm-6">
                      <input type="text" id="name" placeholder="Enter name" required data-error="Please fill Out" />
                      <div className="help-block with-errors"></div>
                    </div>
                    <div className="form-group col-sm-6">
                      <input type="email" id="email" placeholder="Enter email" required />
                      <div className="help-block with-errors"></div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="form-group col-sm-6">
                      <input type="text" id="mobile" placeholder="Enter mobile" required data-error="Please fill Out" />
                      <div className="help-block with-errors"></div>
                    </div>
                    <div className="form-group col-sm-6">
                      <select name="Dtype" id="Dtype" required>
                        <option value="">Select Requirement</option>
                        <option value="graphic">Graphic Design</option>
                        <option value="illustration">Illustration & Art</option>
                        <option value="video">Animation & Video</option>
                        <option value="website">Website Design</option>
                        <option value="app">App</option>
                        <option value="digital">Digital Marketing</option>
                      </select>
                      <div className="help-block with-errors"></div>
                    </div>
                  </div>
                  <div className="form-group">
                    <textarea id="message" rows={5} placeholder="Enter your message" required></textarea>
                    <div className="help-block with-errors"></div>
                  </div>
                  <button type="submit" id="form-submit" className="btn btn-main bg-btn3">
                    Submit
                  </button>
                  <div id="msgSubmit" className="h3 text-center hidden"></div>
                  <div className="clearfix"></div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ServiceHero

