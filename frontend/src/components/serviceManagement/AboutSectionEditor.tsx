import React from 'react'
import TiptapEditor from '../common/TiptapEditor'
import { ServiceConfig } from '../../services/api'
import ImageUpload from './ImageUpload'

interface AboutSectionEditorProps {
  service: ServiceConfig
  onChange: (service: ServiceConfig) => void
  availableImages: string[]
}

const AboutSectionEditor: React.FC<AboutSectionEditorProps> = ({
  service,
  onChange,
  availableImages,
}) => {
  return (
    <div className="form-section">
      <h2>About Section - "Best Logo Design Service in India"</h2>
      <div className="form-group">
        <label>Header (Rich Text Editor)</label>
        <TiptapEditor
          content={service.about.header}
          onChange={(value) =>
            onChange({
              ...service,
              about: { ...service.about, header: value },
            })
          }
          placeholder="Enter header text..."
        />
      </div>
      <div className="form-group">
        <label>Paragraph (Rich Text Editor)</label>
        <TiptapEditor
          content={service.about.paragraph}
          onChange={(value) =>
            onChange({
              ...service,
              about: { ...service.about, paragraph: value },
            })
          }
          placeholder="Enter paragraph text..."
        />
      </div>
      <div className="form-group">
        <ImageUpload
          label="Image 1"
          value={service.about.image1}
          onChange={(imageUrl) =>
            onChange({
              ...service,
              about: { ...service.about, image1: imageUrl },
            })
          }
        />
      </div>
      <div className="form-group">
        <ImageUpload
          label="Image 2"
          value={service.about.image2}
          onChange={(imageUrl) =>
            onChange({
              ...service,
              about: { ...service.about, image2: imageUrl },
            })
          }
        />
      </div>
      <div className="form-group">
        <label>List Items (one per line)</label>
        <textarea
          value={service.about.listItems.join('\n')}
          onChange={(e) =>
            onChange({
              ...service,
              about: {
                ...service.about,
                listItems: e.target.value.split('\n').filter((item) => item.trim()),
              },
            })
          }
          rows={10}
          placeholder="Wordmark Logos – brand name in stylish typography&#10;Lettermark Logos – initials or monograms"
        />
      </div>
    </div>
  )
}

export default AboutSectionEditor

