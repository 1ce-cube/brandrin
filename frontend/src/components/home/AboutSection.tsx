import React from 'react'
import { LazyLoadImage } from 'react-lazy-load-image-component'

const AboutSection: React.FC = () => {
  return (
    <section className="about-dg- dg-bg--2 sec-dark pb130 pt130">
      <div className="container">
        <div className="row">
          <div className="col-lg-6">
            <div className="common-heading-2 text-l">
              <span className="text-effect-2">Who We Are</span>
              <h2 className="mb20">About us</h2>
              <p>
                Welcome to our creative world — where ideas come alive, stories find their visual voice, and technology merges seamlessly with artistry.
              </p>
              <p>
                We are a team of passionate creators, thinkers, and problem-solvers, driven by a love for design and a desire to help brands and individuals shine.
              </p>
              <p>
                For over eight wonderful years, we've been immersed in the exciting world of design, art, animation, web, and mobile experiences. What started as a small spark — a simple idea to create meaningful visuals — has grown into a thriving studio known for creativity, quality, and a genuine human touch.
              </p>
            </div>
          </div>
          <div className="col-lg-6 v-center h-scl-">
            <div className="img-block hover-scale h-scl-base">
              <LazyLoadImage
                src="/images/about/digital-agency-dg.jpg"
                alt="about"
                className="img-fluid upset"
                effect="blur"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AboutSection

