import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import '../styles/main.css'

interface QuoteFormData {
  name: string
  email: string
  mobile: string
  requirement: string
  message: string
}

const GetQuote: React.FC = () => {
  const [formData, setFormData] = useState<QuoteFormData>({
    name: '',
    email: '',
    mobile: '',
    requirement: '',
    message: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error' | null; text: string }>({
    type: null,
    text: ''
  })

  useEffect(() => {
    // Initialize WOW.js for animations
    if (typeof window !== 'undefined') {
      import('wow.js').then((WOW) => {
        new WOW.default().init()
      })
    }
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitMessage({ type: null, text: '' })

    try {
      // TODO: Replace with actual API endpoint when backend is ready
      // For now, simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Reset form
      setFormData({
        name: '',
        email: '',
        mobile: '',
        requirement: '',
        message: ''
      })

      setSubmitMessage({
        type: 'success',
        text: 'Message Submitted! We will catch you as early as we receive the message.'
      })

      // Clear message after 5 seconds
      setTimeout(() => {
        setSubmitMessage({ type: null, text: '' })
      }, 5000)
    } catch (error) {
      setSubmitMessage({
        type: 'error',
        text: 'An error occurred. Please try again later.'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main>
      {/* Breadcrumb Area */}
      <section className="breadcrumb-area banner-6">
        <div className="text-block">
          <div className="container">
            <div className="row">
              <div className="col-lg-12 v-center">
                <div className="bread-inner">
                  <div className="bread-menu wow fadeInUp" data-wow-delay=".2s">
                    <ul>
                      <li>
                        <Link to="/">Home</Link>
                      </li>
                      <li>
                        <a href="#">Contact</a>
                      </li>
                    </ul>
                  </div>
                  <div className="bread-title wow fadeInUp" data-wow-delay=".5s">
                    <h2>Contact</h2>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* End Breadcrumb Area */}

      {/* Contact Form Section */}
      <section className="contact-page pad-tb">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-6 v-center">
              <div className="common-heading text-l">
                <span>Contact Now</span>
                <h2 className="mt0 mb0">Have Question? Write a Message</h2>
                <p className="mb60 mt20">
                  We will catch you as early as we receive the message
                </p>
              </div>
              <div className="form-block">
                <form id="contactForm" onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="form-group col-sm-6">
                      <input
                        type="text"
                        id="name"
                        name="name"
                        placeholder="Enter name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                      <div className="help-block with-errors"></div>
                    </div>
                    <div className="form-group col-sm-6">
                      <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="Enter email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                      <div className="help-block with-errors"></div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="form-group col-sm-6">
                      <input
                        type="text"
                        id="mobile"
                        name="mobile"
                        placeholder="Enter mobile"
                        value={formData.mobile}
                        onChange={handleChange}
                        required
                      />
                      <div className="help-block with-errors"></div>
                    </div>
                    <div className="form-group col-sm-6">
                      <select
                        name="requirement"
                        id="Dtype"
                        value={formData.requirement}
                        onChange={handleChange}
                        required
                      >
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
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      placeholder="Enter your message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                    ></textarea>
                    <div className="help-block with-errors"></div>
                  </div>
                  <button
                    type="submit"
                    id="form-submit"
                    className="btn lnk btn-main bg-btn"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit'}{' '}
                    <span className="circle"></span>
                  </button>
                  {submitMessage.type && (
                    <div
                      id="msgSubmit"
                      className={`h3 text-center ${
                        submitMessage.type === 'success'
                          ? 'text-success'
                          : 'text-danger'
                      }`}
                      style={{ marginTop: '20px' }}
                    >
                      {submitMessage.text}
                    </div>
                  )}
                  <div className="clearfix"></div>
                </form>
              </div>
            </div>
            <div className="col-lg-5 v-center">
              <div className="contact-details">
                <div className="contact-card wow fadeIn" data-wow-delay=".2s">
                  <div className="info-card v-center">
                    <span>
                      <i className="fas fa-phone-alt"></i> Phone:
                    </span>
                    <div className="info-body">
                      <p>Assistance hours: Monday – Friday, 9 am to 7 pm</p>
                      <a href="tel:+919958967356">(+91) 9958967356</a>
                    </div>
                  </div>
                </div>
                <div className="email-card mt30 wow fadeIn" data-wow-delay=".5s">
                  <div className="info-card v-center">
                    <span>
                      <i className="fas fa-envelope"></i> Email:
                    </span>
                    <div className="info-body">
                      <p>
                        Our support team will get back to in 24-h during standard
                        business hours.
                      </p>
                      <a href="mailto:info@brandrin.com">info@brandrin.com</a>
                    </div>
                  </div>
                </div>
                <div className="skype-card mt30 wow fadeIn" data-wow-delay=".9s">
                  <div className="info-card v-center">
                    <span>
                      <i className="fab fa-skype"></i> Website:
                    </span>
                    <div className="info-body">
                      <p>www.brandrin.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* End Contact Form Section */}
    </main>
  )
}

export default GetQuote

