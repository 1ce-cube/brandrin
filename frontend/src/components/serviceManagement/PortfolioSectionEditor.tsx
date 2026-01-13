import React, { useEffect } from 'react'
import { ServiceConfig } from '../../services/api'
import ImageUpload from './ImageUpload'

interface PortfolioSectionEditorProps {
  service: ServiceConfig
  onChange: (service: ServiceConfig) => void
  availableImages: string[]
}

const PortfolioSectionEditor: React.FC<PortfolioSectionEditorProps> = ({
  service,
  onChange,
  availableImages,
}) => {
  // Normalize portfolio images to new format (backward compatibility)
  useEffect(() => {
    const images = service.portfolio?.images || []
    const needsNormalization = images.some((img: any) => typeof img === 'string')
    
    if (needsNormalization) {
      const normalizedImages = images.map((img: any) => {
        if (typeof img === 'string') {
          return { imageUrl: img, name: '' }
        }
        return { imageUrl: img.imageUrl || '', name: img.name || '' }
      })
      
      onChange({
        ...service,
        portfolio: {
          ...service.portfolio,
          images: normalizedImages,
        },
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run once on mount to normalize old format
  const addPortfolioImage = () => {
    onChange({
      ...service,
      portfolio: {
        ...service.portfolio,
        images: [...service.portfolio.images, { imageUrl: '', name: '' }],
      },
    })
  }

  const removePortfolioImage = (index: number) => {
    const newImages = service.portfolio.images.filter((_, i) => i !== index)
    onChange({
      ...service,
      portfolio: {
        ...service.portfolio,
        images: newImages,
      },
    })
  }

  const updatePortfolioImage = (index: number, imageUrl: string) => {
    const newImages = [...service.portfolio.images]
    newImages[index] = { ...newImages[index], imageUrl }
    onChange({
      ...service,
      portfolio: {
        ...service.portfolio,
        images: newImages,
      },
    })
  }

  const updatePortfolioImageName = (index: number, name: string) => {
    const newImages = [...service.portfolio.images]
    newImages[index] = { ...newImages[index], name }
    onChange({
      ...service,
      portfolio: {
        ...service.portfolio,
        images: newImages,
      },
    })
  }

  return (
    <div className="form-section">
      <h2>Portfolio Section</h2>
      <div className="form-group">
        <label>Portfolio Images</label>
        {service.portfolio.images.map((image, index) => (
          <div key={index} className="portfolio-image-item" style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '5px' }}>
            <div className="form-group">
              <label>Image URL</label>
              <ImageUpload
                label={`Portfolio Image ${index + 1}`}
                value={image.imageUrl || ''}
                onChange={(imageUrl) => updatePortfolioImage(index, imageUrl)}
              />
            </div>
            <div className="form-group" style={{ marginTop: '10px' }}>
              <label>Image Name/Label (e.g., file:///C:/Users/ak616k/Desktop/Doc/Web/service-page.html)</label>
              <input
                type="text"
                value={image.name || ''}
                onChange={(e) => updatePortfolioImageName(index, e.target.value)}
                placeholder="Enter image name or file path..."
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              />
            </div>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => removePortfolioImage(index)}
              style={{ marginTop: '10px' }}
            >
              Remove Image
            </button>
          </div>
        ))}
        <button className="btn btn-primary" onClick={addPortfolioImage}>
          Add Image
        </button>
      </div>
    </div>
  )
}

export default PortfolioSectionEditor

