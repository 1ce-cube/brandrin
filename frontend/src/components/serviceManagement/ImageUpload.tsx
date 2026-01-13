import React, { useRef, useState } from 'react'
import { LazyLoadImage } from 'react-lazy-load-image-component'

interface ImageUploadProps {
  value: string // Current image URL or data URL
  onChange: (imageUrl: string) => void
  label: string
  accept?: string
  previewSize?: 'small' | 'medium' | 'large' // For icons vs regular images
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  label,
  accept = 'image/*',
  previewSize = 'medium',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB')
      return
    }

    setIsUploading(true)

    try {
      // Convert file to base64 data URL
      const reader = new FileReader()
      reader.onloadend = () => {
        const dataUrl = reader.result as string
        onChange(dataUrl)
        setIsUploading(false)
      }
      reader.onerror = () => {
        alert('Error reading file')
        setIsUploading(false)
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error processing image:', error)
      alert('Error processing image')
      setIsUploading(false)
    }
  }

  const handleRemove = () => {
    onChange('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleButtonClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="image-upload-container">
      <label>{label}</label>
      <div className="image-upload-wrapper">
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        
        {!value ? (
          <div className="image-upload-placeholder">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleButtonClick}
              disabled={isUploading}
            >
              {isUploading ? 'Uploading...' : 'Upload Image'}
            </button>
            <p style={{ marginTop: '10px', color: '#666', fontSize: '14px' }}>
              Click to select an image (Max 5MB)
            </p>
          </div>
        ) : (
          <div className="image-upload-preview">
            <div className="image-preview-wrapper">
              <LazyLoadImage
                src={value}
                alt="Uploaded preview"
                style={{
                  maxWidth: '100%',
                  maxHeight: previewSize === 'small' ? '80px' : previewSize === 'large' ? '400px' : '300px',
                  borderRadius: '4px',
                  border: '1px solid #ddd',
                  objectFit: 'contain',
                }}
              />
            </div>
            <div className="image-upload-actions" style={{ marginTop: '10px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleButtonClick}
                disabled={isUploading}
              >
                {isUploading ? 'Uploading...' : 'Change Image'}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleRemove}
                disabled={isUploading}
                style={{ marginLeft: '10px' }}
              >
                Remove
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ImageUpload

