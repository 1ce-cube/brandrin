import React from 'react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../../store/hooks'
import './ExclusiveFeature.css'

interface ExclusiveFeatureProps {
  children: React.ReactNode
  featureName?: string
}

const ExclusiveFeature: React.FC<ExclusiveFeatureProps> = ({ children, featureName = 'this feature' }) => {
  const { isAuthenticated } = useAppSelector((state) => state.auth)

  if (isAuthenticated) {
    return <>{children}</>
  }

  return (
    <div className="exclusive-feature-placeholder">
      <div className="exclusive-content">
        <i className="fas fa-lock"></i>
        <h3>Exclusive Feature</h3>
        <p>This feature is available for logged-in users only.</p>
        <Link to="/login" className="btn btn-main bg-btn4">
          Login to Access <span className="circle"></span>
        </Link>
      </div>
    </div>
  )
}

export default ExclusiveFeature

