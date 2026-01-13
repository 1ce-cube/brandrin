import React, { useEffect } from 'react'
import { LazyLoadImage } from 'react-lazy-load-image-component'
import { ServiceConfig } from '../../services/api'

interface ServiceCompanyAwardsProps {
  service: ServiceConfig
}

const ServiceCompanyAwards: React.FC<ServiceCompanyAwardsProps> = ({ service }) => {
  const industries = service.awards?.industries || []

  useEffect(() => {
    // Load jQuery and Owl Carousel scripts if not already loaded
    const loadScripts = () => {
      return new Promise<void>((resolve) => {
        if ((window as any).jQuery && (window as any).jQuery.fn.owlCarousel) {
          resolve()
          return
        }

        // Load jQuery
        if (!(window as any).jQuery) {
          const jqueryScript = document.createElement('script')
          jqueryScript.src = '/js/jquery.min.js'
          jqueryScript.onload = () => {
            // Load plugin.min.js which contains Owl Carousel
            const pluginScript = document.createElement('script')
            pluginScript.src = '/js/plugin.min.js'
            pluginScript.onload = () => resolve()
            document.body.appendChild(pluginScript)
          }
          document.body.appendChild(jqueryScript)
        } else {
          // jQuery exists but Owl Carousel might not be loaded
          const pluginScript = document.createElement('script')
          pluginScript.src = '/js/plugin.min.js'
          pluginScript.onload = () => resolve()
          document.body.appendChild(pluginScript)
        }
      })
    }

    // Initialize Owl Carousel after scripts are loaded
    const initCarousel = () => {
      if ((window as any).jQuery) {
        const $ = (window as any).jQuery
        const owl = $('.niwax-logo-slider')
        if (owl.length && typeof owl.owlCarousel === 'function') {
          // Destroy existing instance if any
          if (owl.data('owl.carousel')) {
            owl.trigger('destroy.owl.carousel')
          }
          owl.owlCarousel({
            loop: true,
            center: false,
            autoplay: true,
            margin: 20,
            nav: false,
            dots: false,
            autoplayTimeout: 3500,
            autoplayHoverPause: true,
            smartSpeed: 2000,
            responsive: {
              0: {
                items: 3,
              },
              520: {
                items: 3,
              },
              768: {
                items: 4,
              },
              1200: {
                items: 4,
              },
              1400: {
                items: 5,
              },
              1600: {
                items: 6,
              },
            },
          })
        }
      }
    }

    loadScripts().then(() => {
      // Small delay to ensure DOM is ready
      setTimeout(initCarousel, 100)
    })

    // Cleanup on unmount
    return () => {
      if ((window as any).jQuery) {
        const $ = (window as any).jQuery
        const owl = $('.niwax-logo-slider')
        if (owl.length && owl.data('owl.carousel')) {
          owl.trigger('destroy.owl.carousel')
        }
      }
    }
  }, [])

  return (
    <div className="niwax-company-awards-cover">
      <div className="container">
        <div className="row v-center">
          <div className="companytime col-lg-3">
            <p>
              08 Years* <span>Industry Experience</span>
            </p>
          </div>
          <div className="companyawards col-lg-9">
            {industries.length > 0 && (
              <div className="niwax-logo-awards niwax-logo-slider owl-carousel">
                {industries.map((industry, index) => (
                  <div key={index} className="industry-workfors">
                    <LazyLoadImage
                      src={industry.icon}
                      alt={industry.name}
                      className="img-fluid"
                      effect="blur"
                    />
                    <h6>{industry.name}</h6>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ServiceCompanyAwards

