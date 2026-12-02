import React, { useState } from 'react';

// Sri Lanka provinces & districts
const PROVINCE_DISTRICTS = {
  "Central": ["Kandy", "Matale", "Nuwara Eliya"],
  "Eastern": ["Ampara", "Batticaloa", "Trincomalee"],
  "Northern": ["Jaffna", "Kilinochchi", "Mannar", "Mullaitivu", "Vavuniya"],
  "North Central": ["Anuradhapura", "Polonnaruwa"],
  "North Western": ["Kurunegala", "Puttalam"],
  "Sabaragamuwa": ["Kegalle", "Ratnapura"],
  "Southern": ["Galle", "Matara", "Hambantota"],
  "Uva": ["Badulla", "Monaragala"],
  "Western": ["Colombo", "Gampaha", "Kalutara"]
};

const DISASTER_TYPES = [
  { value: 'earthquake', label: 'Earthquake', icon: '🌍' },
  { value: 'flood', label: 'Flood', icon: '🌊' },
  { value: 'cyclone', label: 'Cyclone', icon: '🌀' },
  { value: 'landslide', label: 'Landslide', icon: '⛰️' },
  { value: 'fire', label: 'Fire', icon: '🔥' },
  { value: 'drought', label: 'Drought', icon: '🌵' },
  { value: 'other', label: 'Other', icon: '⚠️' }
];

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f0f8ff 0%, #e3f2fd 50%, #e1f5fe 100%)',
    padding: '32px 16px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  mainCard: {
    maxWidth: '768px',
    margin: '0 auto',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(20px)',
    borderRadius: '24px',
    boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
    overflow: 'hidden',
    border: '1px solid rgba(32, 147, 255, 0.15)',
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
    background: 'linear-gradient(135deg, rgba(32, 147, 255, 0.05) 0%, rgba(32, 147, 255, 0.1) 100%)',
    padding: '40px 32px'
  },
  headerIcon: {
    width: '80px',
    height: '80px',
    background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 20px',
    fontSize: '40px',
    boxShadow: '0 8px 25px rgba(255, 107, 107, 0.3)'
  },
  headerTitle: {
    fontSize: '2.5rem',
    fontWeight: '800',
    background: 'linear-gradient(135deg, #1565c0 0%, #2093ff 50%, #42a5f5 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    marginBottom: '12px',
    letterSpacing: '-0.5px'
  },
  headerSubtitle: {
    color: '#546e7a',
    fontSize: '18px',
    fontWeight: '400'
  },
  formContainer: {
    padding: '40px'
  },
  formGroup: {
    marginBottom: '28px'
  },
  label: {
    display: 'block',
    fontSize: '15px',
    fontWeight: '600',
    color: '#263238',
    marginBottom: '10px',
    letterSpacing: '0.3px'
  },
  input: {
    width: '100%',
    padding: '14px 18px',
    border: '2px solid #e3f2fd',
    borderRadius: '12px',
    fontSize: '16px',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxSizing: 'border-box',
    backgroundColor: 'rgba(255, 255, 255, 0.8)'
  },
  inputFocus: {
    borderColor: '#2093ff',
    boxShadow: '0 0 0 4px rgba(32, 147, 255, 0.1)',
    outline: 'none',
    backgroundColor: 'white'
  },
  textarea: {
    width: '100%',
    padding: '14px 18px',
    border: '2px solid #e3f2fd',
    borderRadius: '12px',
    fontSize: '16px',
    minHeight: '120px',
    resize: 'vertical',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
  },
  select: {
    width: '100%',
    padding: '14px 18px',
    border: '2px solid #e3f2fd',
    borderRadius: '12px',
    fontSize: '16px',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    boxSizing: 'border-box',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
  },
  sectionCard: {
    background: 'linear-gradient(135deg, rgba(32, 147, 255, 0.02) 0%, rgba(32, 147, 255, 0.05) 100%)',
    padding: '24px',
    borderRadius: '16px',
    marginBottom: '28px',
    border: '1px solid rgba(32, 147, 255, 0.1)'
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '20px'
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#263238',
    marginLeft: '12px',
    letterSpacing: '0.3px'
  },
  gridTwo: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px'
  },
  gridThree: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '16px'
  },
  radioGroup: {
    display: 'flex',
    alignItems: 'center',
    padding: '14px 16px',
    border: '2px solid #e3f2fd',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    backgroundColor: 'rgba(255, 255, 255, 0.8)'
  },
  radioGroupActive: {
    borderColor: '#2093ff',
    backgroundColor: 'rgba(32, 147, 255, 0.08)',
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 25px rgba(32, 147, 255, 0.15)'
  },
  radioIcon: {
    fontSize: '24px',
    marginRight: '10px'
  },
  radioLabel: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#263238'
  },
  uploadArea: {
    border: '2px dashed #81c784',
    borderRadius: '16px',
    padding: '40px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    backgroundColor: 'rgba(129, 199, 132, 0.05)'
  },
  uploadAreaHover: {
    borderColor: '#4caf50',
    backgroundColor: 'rgba(76, 175, 80, 0.08)',
    transform: 'translateY(-2px)'
  },
  uploadIcon: {
    fontSize: '48px',
    color: '#4caf50',
    marginBottom: '16px'
  },
  uploadText: {
    fontSize: '18px',
    color: '#388e3c',
    marginBottom: '8px',
    fontWeight: '600'
  },
  uploadSubtext: {
    fontSize: '14px',
    color: '#81c784'
  },
  previewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
    gap: '16px',
    marginTop: '20px'
  },
  previewItem: {
    position: 'relative',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
  },
  previewImage: {
    width: '100%',
    height: '100px',
    objectFit: 'cover'
  },
  removeButton: {
    position: 'absolute',
    top: '8px',
    right: '8px',
    width: '28px',
    height: '28px',
    backgroundColor: '#ff5252',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    cursor: 'pointer',
    fontSize: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(255, 82, 82, 0.3)',
    transition: 'all 0.2s ease'
  },
  submitButton: {
    width: '100%',
    background: 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)',
    color: 'white',
    padding: '18px 32px',
    border: 'none',
    borderRadius: '16px',
    fontSize: '18px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    letterSpacing: '0.5px',
    boxShadow: '0 8px 25px rgba(32, 147, 255, 0.3)'
  },
  submitButtonHover: {
    background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
    transform: 'translateY(-2px)',
    boxShadow: '0 12px 30px rgba(32, 147, 255, 0.4)'
  },
  submitButtonDisabled: {
    background: 'linear-gradient(135deg, #90a4ae 0%, #78909c 100%)',
    cursor: 'not-allowed',
    transform: 'none',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
  },
  successAlert: {
    backgroundColor: '#e8f5e8',
    border: '2px solid #4caf50',
    padding: '20px',
    borderRadius: '12px',
    marginBottom: '24px',
    display: 'flex',
    alignItems: 'center'
  },
  errorAlert: {
    backgroundColor: '#ffebee',
    border: '2px solid #f44336',
    padding: '20px',
    borderRadius: '12px',
    marginBottom: '24px',
    display: 'flex',
    alignItems: 'center'
  },
  alertIcon: {
    fontSize: '24px',
    marginRight: '12px'
  },
  alertText: {
    fontSize: '16px',
    fontWeight: '600'
  },
  footer: {
    textAlign: 'center',
    marginTop: '40px',
    fontSize: '15px',
    color: '#546e7a',
    background: 'rgba(255, 255, 255, 0.6)',
    padding: '24px',
    borderRadius: '16px',
    backdropFilter: 'blur(10px)'
  },
  loadingSpinner: {
    width: '24px',
    height: '24px',
    border: '3px solid transparent',
    borderTop: '3px solid white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginRight: '12px'
  }
};

export default function CreateDisaster() {
  const [form, setForm] = useState({
    title: '',
    description: '',
    province: '',
    district: '',
    town: '',
    date: '',
    time: '',
    type: '',
  });
  const [photos, setPhotos] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedInput, setFocusedInput] = useState('');

  const handleChange = e => {
    const { name, value } = e.target;
    if (name === "province") {
      setForm({ ...form, province: value, district: '' });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handlePhotoChange = e => {
    const files = Array.from(e.target.files);
    setPhotos(files);
    const previews = files.map(file => URL.createObjectURL(file));
    setPhotoPreviews(previews);
  };

  const removePhoto = (indexToRemove) => {
    const newPhotos = photos.filter((_, index) => index !== indexToRemove);
    const newPreviews = photoPreviews.filter((_, index) => index !== indexToRemove);
    setPhotos(newPhotos);
    setPhotoPreviews(newPreviews);
  };

  const validateForm = () => {
    if (!form.title || !form.description || !form.province || !form.district || 
        !form.town || !form.date || !form.time || !form.type) {
      setError('Please fill in all required fields.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess('');
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Create FormData for file upload
      const formData = new FormData();
      
      // Append form fields
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('province', form.province);
      formData.append('district', form.district);
      formData.append('town', form.town);
      formData.append('date', form.date);
      formData.append('time', form.time);
      formData.append('type', form.type);
      
      // Append photos
      photos.forEach(photo => {
        formData.append('photos', photo);
      });

      // Make API call to backend
      const response = await fetch(`${API_BASE_URL}/disasters`, {
        method: 'POST',
        body: formData, // Don't set Content-Type header, let browser set it with boundary
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('✅ Disaster report submitted successfully!');
        // Reset form
        setForm({
          title: '',
          description: '',
          province: '',
          district: '',
          town: '',
          date: '',
          time: '',
          type: '',
        });
        setPhotos([]);
        setPhotoPreviews([]);
        
        // Scroll to top to show success message
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        throw new Error(data.message || 'Failed to submit disaster report');
      }
    } catch (err) {
      console.error('Error submitting disaster report:', err);
      setError(err.message || 'Failed to submit disaster report. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const districtOptions = form.province ? PROVINCE_DISTRICTS[form.province] || [] : [];

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .loading-spinner {
          width: 24px;
          height: 24px;
          border: 3px solid transparent;
          border-top: 3px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-right: 12px;
        }
      `}</style>
      
      <div style={styles.mainCard}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerIcon}>
            ⚠️
          </div>
          <h1 style={styles.headerTitle}>Report Disaster</h1>
          <p style={styles.headerSubtitle}>Help your community by reporting disasters and emergencies</p>
        </div>

        <div style={styles.formContainer}>
          {/* Success Message */}
          {success && (
            <div style={styles.successAlert}>
              <span style={{ ...styles.alertIcon, color: '#4caf50' }}>✅</span>
              <span style={{ ...styles.alertText, color: '#2e7d32' }}>{success}</span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div style={styles.errorAlert}>
              <span style={{ ...styles.alertIcon, color: '#f44336' }}>⚠️</span>
              <span style={{ ...styles.alertText, color: '#c62828' }}>{error}</span>
            </div>
          )}

          {/* Title */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Disaster Title *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              onFocus={() => setFocusedInput('title')}
              onBlur={() => setFocusedInput('')}
              required
              style={{
                ...styles.input,
                ...(focusedInput === 'title' ? styles.inputFocus : {})
              }}
              placeholder="Brief description of the disaster"
            />
          </div>

          {/* Description */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Detailed Description *</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              onFocus={() => setFocusedInput('description')}
              onBlur={() => setFocusedInput('')}
              required
              style={{
                ...styles.textarea,
                ...(focusedInput === 'description' ? styles.inputFocus : {})
              }}
              placeholder="Provide detailed information about the disaster, affected areas, and current situation"
            />
          </div>

          {/* Location Section */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionHeader}>
              <span style={{fontSize: '24px'}}>📍</span>
              <h3 style={styles.sectionTitle}>Location Details</h3>
            </div>
            
            <div style={styles.gridTwo}>
              {/* Province */}
              <div>
                <label style={styles.label}>Province *</label>
                <select
                  name="province"
                  value={form.province}
                  onChange={handleChange}
                  required
                  style={styles.select}
                >
                  <option value="">Select Province</option>
                  {Object.keys(PROVINCE_DISTRICTS).map(province => (
                    <option value={province} key={province}>{province}</option>
                  ))}
                </select>
              </div>

              {/* District */}
              <div>
                <label style={styles.label}>District *</label>
                <select
                  name="district"
                  value={form.district}
                  onChange={handleChange}
                  required
                  disabled={!form.province}
                  style={{
                    ...styles.select,
                    backgroundColor: !form.province ? '#f5f5f5' : 'rgba(255, 255, 255, 0.8)',
                    opacity: !form.province ? 0.6 : 1
                  }}
                >
                  <option value="">Select District</option>
                  {districtOptions.map(district => (
                    <option value={district} key={district}>{district}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Town */}
            <div style={{marginTop: '20px'}}>
              <label style={styles.label}>Town/City *</label>
              <input
                type="text"
                name="town"
                value={form.town}
                onChange={handleChange}
                onFocus={() => setFocusedInput('town')}
                onBlur={() => setFocusedInput('')}
                required
                style={{
                  ...styles.input,
                  ...(focusedInput === 'town' ? styles.inputFocus : {})
                }}
                placeholder="Enter town or city name"
              />
            </div>
          </div>

          {/* Date & Time */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionHeader}>
              <span style={{fontSize: '24px'}}>📅</span>
              <h3 style={styles.sectionTitle}>When did this happen?</h3>
            </div>
            
            <div style={styles.gridTwo}>
              <div>
                <label style={styles.label}>Date *</label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>
              
              <div>
                <label style={styles.label}>Time *</label>
                <input
                  type="time"
                  name="time"
                  value={form.time}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>
            </div>
          </div>

          {/* Disaster Type */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Disaster Type *</label>
            <div style={styles.gridThree}>
              {DISASTER_TYPES.map(type => (
                <div
                  key={type.value}
                  style={{
                    ...styles.radioGroup,
                    ...(form.type === type.value ? styles.radioGroupActive : {})
                  }}
                  onClick={() => setForm({...form, type: type.value})}
                >
                  <input
                    type="radio"
                    name="type"
                    value={type.value}
                    checked={form.type === type.value}
                    onChange={handleChange}
                    style={{display: 'none'}}
                  />
                  <span style={styles.radioIcon}>{type.icon}</span>
                  <span style={styles.radioLabel}>{type.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Photos */}
          <div style={styles.formGroup}>
            <label style={styles.label}>
              📷 Photos (Optional)
            </label>
            <div style={styles.uploadArea}>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handlePhotoChange}
                style={{display: 'none'}}
                id="photo-upload"
              />
              <label htmlFor="photo-upload" style={{cursor: 'pointer'}}>
                <div style={styles.uploadIcon}>📷</div>
                <div style={styles.uploadText}>
                  Click to upload photos or drag and drop
                </div>
                <div style={styles.uploadSubtext}>
                  PNG, JPG, JPEG up to 10MB each (Max 5 photos)
                </div>
              </label>
            </div>
            
            {/* Photo Previews */}
            {photoPreviews.length > 0 && (
              <div style={styles.previewGrid}>
                {photoPreviews.map((src, i) => (
                  <div key={i} style={styles.previewItem}>
                    <img
                      src={src}
                      alt="preview"
                      style={styles.previewImage}
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(i)}
                      style={styles.removeButton}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#d32f2f';
                        e.target.style.transform = 'scale(1.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = '#ff5252';
                        e.target.style.transform = 'scale(1)';
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div style={{paddingTop: '20px'}}>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              style={{
                ...styles.submitButton,
                ...(isSubmitting ? styles.submitButtonDisabled : {})
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting) {
                  Object.assign(e.target.style, styles.submitButtonHover);
                }
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting) {
                  e.target.style.background = 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 8px 25px rgba(32, 147, 255, 0.3)';
                }
              }}
            >
              {isSubmitting ? (
                <>
                  <div className="loading-spinner"></div>
                  Submitting Report...
                </>
              ) : (
                <>
                  ⚠️ Submit Disaster 
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        <p><strong>Your report helps emergency services respond quickly to disasters.</strong></p>
        <p>For immediate emergencies, call <strong>119</strong> or <strong>110</strong>.</p>
      </div>
    </div>
  );
}