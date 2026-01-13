import React from 'react'
import TiptapEditor from '../common/TiptapEditor'
import { ServiceConfig } from '../../services/api'
import ImageUpload from './ImageUpload'

interface WhyChooseSectionEditorProps {
  service: ServiceConfig
  onChange: (service: ServiceConfig) => void
  availableIcons: string[]
}

const WhyChooseSectionEditor: React.FC<WhyChooseSectionEditorProps> = ({
  service,
  onChange,
  availableIcons,
}) => {
  const addFeature = () => {
    onChange({
      ...service,
      whyChoose: {
        ...service.whyChoose,
        features: [
          ...service.whyChoose.features,
          {
            icon: '/images/icons/teama.svg',
            title: 'New Feature',
            description: 'Feature description',
          },
        ],
      },
    })
  }

  const removeFeature = (index: number) => {
    const newFeatures = service.whyChoose.features.filter((_, i) => i !== index)
    onChange({
      ...service,
      whyChoose: {
        ...service.whyChoose,
        features: newFeatures,
      },
    })
  }

  const updateFeature = (index: number, field: string, value: string) => {
    const newFeatures = [...service.whyChoose.features]
    newFeatures[index] = { ...newFeatures[index], [field]: value }
    onChange({
      ...service,
      whyChoose: {
        ...service.whyChoose,
        features: newFeatures,
      },
    })
  }

  return (
    <div className="form-section">
      <h2>Why Choose Us Section</h2>
      <div className="form-group">
        <label>Header (Rich Text Editor)</label>
        <TiptapEditor
          content={service.whyChoose.header}
          onChange={(value) =>
            onChange({
              ...service,
              whyChoose: { ...service.whyChoose, header: value },
            })
          }
          placeholder="Enter header text..."
        />
      </div>
      <div className="form-group">
        <label>Paragraph (Rich Text Editor)</label>
        <TiptapEditor
          content={service.whyChoose.paragraph}
          onChange={(value) =>
            onChange({
              ...service,
              whyChoose: { ...service.whyChoose, paragraph: value },
            })
          }
          placeholder="Enter paragraph text..."
        />
      </div>
      <div className="form-group">
        <label>Features</label>
        {service.whyChoose.features.map((feature, index) => (
          <div key={index} className="feature-item">
            <div className="feature-header">
              <h4>Feature {index + 1}</h4>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => removeFeature(index)}
              >
                Remove
              </button>
            </div>
            <div className="form-group">
              <ImageUpload
                label="Icon"
                value={feature.icon}
                onChange={(iconUrl) => updateFeature(index, 'icon', iconUrl)}
                accept="image/*"
                previewSize="small"
              />
            </div>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={feature.title}
                onChange={(e) => updateFeature(index, 'title', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={feature.description}
                onChange={(e) => updateFeature(index, 'description', e.target.value)}
                rows={3}
              />
            </div>
          </div>
        ))}
        <button className="btn btn-primary" onClick={addFeature}>
          Add Feature
        </button>
      </div>
    </div>
  )
}

export default WhyChooseSectionEditor

