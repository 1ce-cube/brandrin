import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { LazyLoadImage } from 'react-lazy-load-image-component'

const HeroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (sectionRef.current) {
      const bgImage = sectionRef.current.getAttribute('data-background')
      if (bgImage) {
        const element = sectionRef.current
        // Preload the image to ensure it's available
        const img = new Image()
        img.src = bgImage
        img.onload = () => {
          element.style.backgroundImage = `url(${bgImage})`
          element.style.backgroundSize = 'cover'
          element.style.backgroundPosition = 'center'
          element.style.backgroundRepeat = 'no-repeat'
        }
        img.onerror = () => {
          console.error(`Failed to load background image: ${bgImage}`)
        }
        // Apply immediately if image is already cached
        if (img.complete) {
          element.style.backgroundImage = `url(${bgImage})`
          element.style.backgroundSize = 'cover'
          element.style.backgroundPosition = 'center'
          element.style.backgroundRepeat = 'no-repeat'
        }
      }
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="hero-section hero-creative-agenc1"
      data-background="/images/banner/hero-creative-agenc1.jpg"
    >
      <div className="text-block">
        <div className="container">
          <div className="row">
            <div className="col-lg-7 v-center niwax" data-rellax-speed="-3">
              <div className="header-heading">
                <h1 className="wow fadeInUp text-effect-2" data-wow-delay=".2s">
                  Creative Design & Digital Solutions That Drive Results
                </h1>
                <p className="wow fadeInUp" data-wow-delay=".4s">
                  We specialize in impactful branding, professional logo design, custom illustrations, websites, mobile apps, and digital marketing strategies tailored for growth-focused businesses.
                </p>
                <Link
                  to="/get-quote"
                  className="btn-main bg-btn6 lnk wow fadeInUp"
                  data-wow-delay=".6s"
                >
                  Get Started with Brandrin
                  <i className="fas fa-chevron-right fa-icon"></i>
                  <span className="circle"></span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection

