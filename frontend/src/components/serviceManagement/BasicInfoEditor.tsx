import React, { useState, useEffect } from 'react'
import { ServiceConfig, serviceApi } from '../../services/api'

interface BasicInfoEditorProps {
  service: ServiceConfig
  onChange: (service: ServiceConfig) => void
}

const BasicInfoEditor: React.FC<BasicInfoEditorProps> = ({ service, onChange }) => {

  return (
    <div className="form-section">
      <h2>Basic Information</h2>
      <div className="form-group">
        <label>Service Name</label>
        <input
          type="text"
          value={service.name}
          onChange={(e) => onChange({ ...service, name: e.target.value })}
          placeholder="e.g., Logo Design Services"
        />
      </div>
      <div className="form-group">
        <label>Service Slug (URL)</label>
        <input
          type="text"
          value={service.slug}
          onChange={(e) => onChange({ ...service, slug: e.target.value })}
          placeholder="e.g., logo-design"
        />
        <small style={{ color: '#666', marginTop: '5px', display: 'block' }}>
          This will be used in the URL: /service/{service.slug || 'your-slug'}
        </small>
      </div>
    </div>
  )
}

export default BasicInfoEditor



