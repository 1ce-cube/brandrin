import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { LazyLoadImage } from 'react-lazy-load-image-component'
import 'react-lazy-load-image-component/src/effects/blur.css'
import HeroSection from '../components/home/HeroSection'
import ServicesSection from '../components/home/ServicesSection'
import AboutSection from '../components/home/AboutSection'
import StatisticsSection from '../components/home/StatisticsSection'
import PortfolioSection from '../components/home/PortfolioSection'
import TestimonialsSection from '../components/home/TestimonialsSection'
import BlogsSection from '../components/home/BlogsSection'
import '../styles/main.css'

const Home: React.FC = () => {
  useEffect(() => {
    // Initialize WOW.js for animations
    if (typeof window !== 'undefined') {
      import('wow.js').then((WOW) => {
        new WOW.default().init()
      })
    }
  }, [])

  return (
    <main>
      <HeroSection />
      <ServicesSection />
      <AboutSection />
      <StatisticsSection />
      <PortfolioSection />
      <TestimonialsSection />
      <BlogsSection />
    </main>
  )
}

export default Home

