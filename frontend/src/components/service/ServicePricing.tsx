import React from 'react'
import { Link } from 'react-router-dom'

const ServicePricing: React.FC = () => {
  const pricingPlans = [
    {
      id: 1,
      name: 'Basic',
      description: 'Great For Small Business',
      price: 50,
      originalPrice: 60,
      discount: 10,
      features: [
        'Customized Theme Based Design',
        'Home Page Slider',
        'Up-to 50 Products',
        'Content Management System',
        'Shopping Cart Integration',
        'Payment Module Integration',
        'Perfect Product Search',
        'Social Media Integration',
        'Responsive Device Design',
        'Dedicated Designer & Developer',
        'Unlimited Revisions',
        '100% Unique Design',
        '100% Satisfaction',
        '100% Money Back',
      ],
      buttonClass: 'niwax-btn3',
    },
    {
      id: 2,
      name: 'Professional',
      description: 'Great For Small Business',
      price: 150,
      originalPrice: 170,
      discount: 20,
      features: [
        'Customized Theme Based Design',
        'Home Page Slider',
        'Up-to 50 Products',
        'Content Management System',
        'Shopping Cart Integration',
        'Payment Module Integration',
        'Perfect Product Search',
        'Social Media Integration',
        'Responsive Device Design',
        'Dedicated Designer & Developer',
        'Unlimited Revisions',
        '100% Unique Design',
        '100% Satisfaction',
        '100% Money Back',
      ],
      buttonClass: 'niwax-btn2',
      recommended: true,
    },
    {
      id: 3,
      name: 'Premium',
      description: 'Great For Small Business',
      price: 150,
      originalPrice: 280,
      discount: 40,
      features: [
        'Customized Theme Based Design',
        'Home Page Slider',
        'Up-to 50 Products',
        'Content Management System',
        'Shopping Cart Integration',
        'Payment Module Integration',
        'Perfect Product Search',
        'Social Media Integration',
        'Responsive Device Design',
        'Dedicated Designer & Developer',
        'Unlimited Revisions',
        '100% Unique Design',
        '100% Satisfaction',
        '100% Money Back',
      ],
      buttonClass: 'niwax-btn3',
    },
  ]

  return (
    <section className="pricing-block pad-tb" id="price">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="common-heading ptag">
              <span>Our Pricing</span>
              <h2>Packages that are within your financial constraints</h2>
              <p className="mb30">
                Choose from one of our three packages, all of which are priced competitively. We offer comprehensive yet cost-effective options. Everyone will find enticing features in our Basic, Professional, and Premium packages.
              </p>
            </div>
          </div>
        </div>
        <div className="row justify-content-center">
          {pricingPlans.map((plan) => (
            <div key={plan.id} className={`col-lg-4 col-md-6 nxpb-${plan.id}`}>
              <div className={`niwaxpricingbox shadow ${plan.recommended ? 'reco' : ''}`}>
                <div
                  className="pricingheader"
                  data-background={`/images/icons/plan-${plan.id}.svg`}
                >
                  <h2>{plan.name}</h2>
                  <p>{plan.description}</p>
                </div>
                <div className="pricingrate">
                  <div className="pricevalue">
                    <h2>
                      <sup>$</sup> {plan.price.toFixed(2)}
                    </h2>
                  </div>
                  <div className="priceoffer">
                    <h2>
                      {plan.discount}% <span>${plan.originalPrice.toFixed(2)}</span>
                    </h2>
                  </div>
                </div>
                <div className="pricingoffers">
                  <ul className="list-ul ul-check">
                    {plan.features.map((feature, index) => (
                      <li key={index}>{feature}</li>
                    ))}
                  </ul>
                </div>
                <div className="priceodernow">
                  <div className="priceoderbtn">
                    <Link to="/get-quote" className={plan.buttonClass}>
                      Order Now
                    </Link>
                  </div>
                  <div className="priceaskwithus">
                    <a href="#" className="livechatbtn d-flex gap10 v-center">
                      <i className="fas fa-comment"></i>
                      <div>
                        <span>Click here to</span> Live Chat
                      </div>
                    </a>
                  </div>
                </div>
                <div className="pricingfooter mt30">
                  <div className="pfdiv1">
                    <a href="tel:+91123456790">Call Us: +91 123456790</a>
                  </div>
                  <div className="pfdiv2">
                    <a href="#">Need Support</a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ServicePricing

