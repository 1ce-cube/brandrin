import React from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import { LazyLoadImage } from 'react-lazy-load-image-component'
import testimonialsData from '../../data/testimonials.json'
import 'swiper/css'
import 'swiper/css/pagination'

const TestimonialsSection: React.FC = () => {
  return (
    <section className="dg-testinomial-section dg-bg--2 sec-dark pb120 pt120">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="common-heading-2">
              <span className="text-effect-2">Our happy customers</span>
              <h2 className="mb30">Customer Testimonials</h2>
            </div>
          </div>
        </div>
        <div className="row mt60">
          <div className="col-lg-12">
            <Swiper
              modules={[Autoplay, Pagination]}
              spaceBetween={30}
              slidesPerView={1}
              autoplay={{
                delay: 6000,
                disableOnInteraction: false,
              }}
              pagination={{ clickable: true }}
              className="testimonial-card-a pl25"
            >
              {testimonialsData.testimonials.map((testimonial) => (
                <SwiperSlide key={testimonial.id}>
                  <div className="testimonial-card">
                    <div className="client-thumbs">
                      <div className="media v-center">
                        <div className="user-image bdr-radius">
                          <LazyLoadImage
                            src={testimonial.image}
                            alt={testimonial.name}
                            className="img-fluid"
                            effect="blur"
                          />
                        </div>
                        <div className="media-body user-info v-center">
                          <h5>{testimonial.name}</h5>
                          <p>
                            {testimonial.role}, <small>{testimonial.company}</small>
                          </p>
                        </div>
                        <i className="fas fa-quote-right quote-css"></i>
                      </div>
                    </div>
                    <div className="t-text mt30">
                      <p>{testimonial.text}</p>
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

export default TestimonialsSection

