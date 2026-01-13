import React from 'react'
import TiptapEditor from '../common/TiptapEditor'
import { ServiceConfig } from '../../services/api'

interface HeroSectionEditorProps {
  service: ServiceConfig
  onChange: (service: ServiceConfig) => void
}

const HeroSectionEditor: React.FC<HeroSectionEditorProps> = ({ service, onChange }) => {
  return (
    <div className="form-section">
      <h2>Hero Section - "Memorable Logos, Unforgettable Brands"</h2>
      <div className="form-group">
        <label>Badge Text</label>
        <input
          type="text"
          value={service.hero.badgeText}
          onChange={(e) =>
            onChange({
              ...service,
              hero: { ...service.hero, badgeText: e.target.value },
            })
          }
          placeholder="e.g., Logo Design Services"
        />
      </div>
      <div className="form-group">
        <label>Header (Rich Text Editor)</label>
        <TiptapEditor
          content={service.hero.header}
          onChange={(value) =>
            onChange({
              ...service,
              hero: { ...service.hero, header: value },
            })
          }
          placeholder="Enter header text..."
        />
        <small style={{ color: '#666', marginTop: '5px', display: 'block' }}>
          You can use HTML tags like &lt;span&gt; for styling. Example: Memorable Logos,
          Unforgettable Brands &lt;span class="cd-words-wrapper"&gt;&lt;b
          class="is-visible"&gt;Minimalist&lt;/b&gt;&lt;/span&gt;
        </small>
      </div>
      <div className="form-group">
        <label>Paragraph (Rich Text Editor)</label>
        <TiptapEditor
          content={service.hero.paragraph}
          onChange={(value) =>
            onChange({
              ...service,
              hero: { ...service.hero, paragraph: value },
            })
          }
          placeholder="Enter paragraph text..."
        />
      </div>
      <div className="info-box">
        <strong>Note:</strong> The "08 Years*" section is fixed and cannot be customized.
      </div>
    </div>
  )
}

export default HeroSectionEditor

