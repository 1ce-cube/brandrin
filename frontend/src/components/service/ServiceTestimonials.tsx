import React from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import { LazyLoadImage } from 'react-lazy-load-image-component'
import testimonialsData from '../../data/testimonials.json'
import 'swiper/css'
import 'swiper/css/pagination'

const ServiceTestimonials: React.FC = () => {
  return (
    <section className="bg-gradient1 dark-bg4 pad-tb">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="common-heading ptag">
              <span>Reviews</span>
              <h2>Client Testimonials</h2>
              <p className="mb30">Check our customers success stories.</p>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-md-12 mt30">
            <Swiper
              modules={[Autoplay, Pagination]}
              spaceBetween={20}
              slidesPerView={3}
              autoplay={{
                delay: 3500,
                disableOnInteraction: false,
              }}
              pagination={{ clickable: true }}
              breakpoints={{
                0: { slidesPerView: 1 },
                768: { slidesPerView: 2 },
                1200: { slidesPerView: 2 },
                1400: { slidesPerView: 3 },
              }}
              className="niwax-review-slider"
            >
              {testimonialsData.testimonials.map((testimonial) => (
                <SwiperSlide key={testimonial.id}>
                  <div className="reviews-card pr-shadow">
                    <div className="row v-center">
                      <div className="col">
                        <span className="revbx-lr">
                          <i className="fas fa-quote-left"></i>
                        </span>
                      </div>
                      <div className="col">
                        <span className="revbx-rl">
                          <img src="/images/client/upwork-logo.png" alt="review service logo" />
                        </span>
                      </div>
                    </div>
                    <div className="review-text">
                      <p>{testimonial.text}</p>
                    </div>
                    <div className="-client-details-">
                      <div className="-reviewr">
                        <LazyLoadImage
                          src={testimonial.image}
                          alt={testimonial.name}
                          className="img-fluid"
                          effect="blur"
                        />
                      </div>
                      <div className="reviewer-text">
                        <h4>{testimonial.name}</h4>
                        <p>
                          {testimonial.role}, <small>{testimonial.company}</small>
                        </p>
                        <div className="star-rate">
                          <ul>
                            {[...Array(5)].map((_, i) => (
                              <li key={i}>
                                <a
                                  href="javascript:void(0)"
                                  className={i < testimonial.rating ? 'chked' : ''}
                                >
                                  <i className="fas fa-star" aria-hidden="true"></i>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ServiceTestimonials

