import React from 'react'
import { ServiceConfig } from '../../services/api'
import ImageUpload from './ImageUpload'

interface AwardsSectionEditorProps {
  service: ServiceConfig
  onChange: (service: ServiceConfig) => void
  availableIcons: string[]
}

const AwardsSectionEditor: React.FC<AwardsSectionEditorProps> = ({
  service,
  onChange,
  availableIcons,
}) => {
  const addIndustry = () => {
    onChange({
      ...service,
      awards: {
        ...service.awards,
        industries: [
          ...service.awards.industries,
          {
            icon: '/images/icons/house.svg',
            name: 'New Industry',
          },
        ],
      },
    })
  }

  const removeIndustry = (index: number) => {
    const newIndustries = service.awards.industries.filter((_, i) => i !== index)
    onChange({
      ...service,
      awards: {
        ...service.awards,
        industries: newIndustries,
      },
    })
  }

  const updateIndustry = (index: number, field: string, value: string) => {
    const newIndustries = [...service.awards.industries]
    newIndustries[index] = { ...newIndustries[index], [field]: value }
    onChange({
      ...service,
      awards: {
        ...service.awards,
        industries: newIndustries,
      },
    })
  }

  return (
    <div className="form-section">
      <h2>Company Awards Section</h2>
      <div className="form-group">
        <label>Industries</label>
        {service.awards.industries.map((industry, index) => (
          <div key={index} className="award-item">
            <div className="award-header">
              <h4>Industry {index + 1}</h4>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => removeIndustry(index)}
              >
                Remove
              </button>
            </div>
            <div className="form-group">
              <ImageUpload
                label="Icon"
                value={industry.icon}
                onChange={(iconUrl) => updateIndustry(index, 'icon', iconUrl)}
                accept="image/*"
                previewSize="small"
              />
            </div>
            <div className="form-group">
              <label>Industry Name</label>
              <input
                type="text"
                value={industry.name}
                onChange={(e) => updateIndustry(index, 'name', e.target.value)}
              />
            </div>
          </div>
        ))}
        <button className="btn btn-primary" onClick={addIndustry}>
          Add Industry
        </button>
      </div>
    </div>
  )
}

export default AwardsSectionEditor

