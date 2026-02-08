import React, { useState, useRef } from 'react';
import axios from 'axios';
import '../styles/ImageUpload.css';

function ImageUpload({ 
  type = 'restaurant', 
  entityId, 
  currentImage, 
  onUploadSuccess,
  label = 'Upload Image'
}) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentImage || null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    setError('');
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload file
    handleUpload(file);
  };

  const handleUpload = async (file) => {
    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('image', file);

      const token = localStorage.getItem('token');
      
      // For new menu items, store the file for later upload
      if (type === 'menu-item' && entityId === 'new') {
        // Store file reference for upload after item creation
        if (onUploadSuccess) {
          onUploadSuccess(file); // Pass file object instead of URL
        }
        setPreview(URL.createObjectURL(file));
        setUploading(false);
        return;
      }

      const endpoint = type === 'restaurant' 
        ? `/api/v1/upload/restaurant/${entityId}`
        : `/api/v1/upload/menu-item/${entityId}`;

      const response = await axios.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        const imageUrl = response.data.data.image;
        setPreview(imageUrl);
        if (onUploadSuccess) {
          onUploadSuccess(imageUrl);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload image. Please try again.');
      // Reset preview on error
      setPreview(currentImage || null);
    } finally {
      setUploading(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="image-upload-container">
      <label className="image-upload-label">{label}</label>
      
      <div className="image-upload-preview-container">
        {preview ? (
          <div className="image-preview-wrapper">
            <img 
              src={typeof preview === 'string' ? preview : (preview instanceof File ? URL.createObjectURL(preview) : preview)} 
              alt="Preview" 
              className="image-preview"
              onError={(e) => {
                e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23ddd" width="200" height="200"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3ENo Image%3C/text%3E%3C/svg%3E';
              }}
            />
            <button
              type="button"
              onClick={() => {
                setPreview(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
              className="remove-image-btn"
              title="Remove image"
            >
              ×
            </button>
          </div>
        ) : (
          <div className="image-upload-placeholder" onClick={handleClick}>
            <div className="upload-icon">📷</div>
            <p>Click to upload image</p>
            <p className="upload-hint">JPEG, PNG, GIF or WebP (Max 5MB)</p>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        disabled={uploading}
      />

      {!preview && (
        <button
          type="button"
          onClick={handleClick}
          className="btn-upload-image"
          disabled={uploading}
        >
          {uploading ? 'Uploading...' : 'Choose Image'}
        </button>
      )}

      {error && <div className="upload-error">{error}</div>}
      {uploading && <div className="upload-progress">Uploading image...</div>}
    </div>
  );
}

export default ImageUpload;