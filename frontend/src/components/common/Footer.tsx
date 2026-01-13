import React from 'react'
import { Link } from 'react-router-dom'
import footerData from '../../data/footer.json'
import './Footer.css'

const Footer: React.FC = () => {
  return (
    <footer className="dark-footer dg-bg--1 pt60 nshape dark-footer-1">
      <div className="container">
        <div className="row justify-content-between">
          <div className="col-lg-4 col-sm-6 ftr-brand-pp">
            <Link to="/" className="navbar-brand mb30 mt30">
              <img src={footerData.company.logo} alt="Logo" width="100" />
            </Link>
            <p>{footerData.company.description}</p>
            <p>{footerData.company.description2}</p>
          </div>
          <div className="col-lg-3 col-sm-6">
            <h5 className="mb30 mt30">Contact Us</h5>
            <ul className="footer-address-list ftr-details">
              <li>
                <span><i className="fas fa-envelope"></i></span>
                <p>Email <span><a href={`mailto:${footerData.contact.email}`}>{footerData.contact.email}</a></span></p>
              </li>
              <li>
                <span><i className="fas fa-phone-alt"></i></span>
                <p>Phone <span><a href={`tel:${footerData.contact.phone.replace(/-/g, '')}`}>{footerData.contact.phone}</a></span></p>
              </li>
              <li>
                <span><i className="fas fa-map-marker-alt"></i></span>
                <p>Address <span>{footerData.contact.address}</span></p>
              </li>
            </ul>
          </div>
          <div className="col-lg-2 col-sm-6">
            <h5 className="mb30 mt30">Links</h5>
            <ul className="footer-address-list link-hover">
              {footerData.links.map((link, index) => (
                <li key={index}>
                  <Link to={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-lg-3 col-sm-6 footer-blog-">
            <h5 className="mb30 mt30">Map</h5>
            <iframe
              src={footerData.contact.mapUrl}
              width="100%"
              height="300"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Location Map"
            ></iframe>
          </div>
        </div>
        <div className="row end-footer-">
          <div className="col-lg-6">
            <div className="footer-copyrights-">
              <p>{footerData.copyright}</p>
            </div>
          </div>
          <div className="col-lg-6">
            <ul className="footer-link-- link-hover">
              <li><Link to="/privacy">Privacy &amp; Policy</Link></li>
              <li><Link to="/faq">FAQ</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer

