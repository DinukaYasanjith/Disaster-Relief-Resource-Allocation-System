import React, { useState } from "react";

const provinces = [
  "Central", "Eastern", "Northern", "Southern", "Western",
  "North Western", "North Central", "Uva", "Sabaragamuwa"
];
const districts = {
  Central: ["Kandy", "Matale", "Nuwara Eliya"],
  Eastern: ["Trincomalee", "Batticaloa", "Ampara"],
  Northern: ["Jaffna", "Kilinochchi", "Mannar", "Mullaitivu", "Vavuniya"],
  Southern: ["Galle", "Matara", "Hambantota"],
  Western: ["Colombo", "Gampaha", "Kalutara"],
  "North Western": ["Kurunegala", "Puttalam"],
  "North Central": ["Anuradhapura", "Polonnaruwa"],
  Uva: ["Badulla", "Monaragala"],
  Sabaragamuwa: ["Ratnapura", "Kegalle"],
};

function ReportIncident() {
  const [form, setForm] = useState({
    province: "",
    district: "",
    town: "",
    date: "",
    time: "",
    description: "",
    contact: "",
  });
  const [photos, setPhotos] = useState([]);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    if (e.target.name === "province") {
      setForm({ ...form, province: e.target.value, district: "" });
    } else {
      setForm({ ...form, [e.target.name]: e.target.value });
    }
  };

  const handlePhotoChange = (e) => {
    setPhotos([...e.target.files]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) => {
      formData.append(key, val);
    });
    photos.forEach((photo) => formData.append("photos", photo));

    try {
      const res = await fetch("http://localhost:5000/api/incidents", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        setMessage("Incident reported successfully!");
        setForm({
          province: "", district: "", town: "", date: "", time: "",
          description: "", contact: ""
        });
        setPhotos([]);
      } else {
        setMessage("Failed to report incident.");
      }
    } catch {
      setMessage("Server error. Try again later.");
    }
  };

  const containerStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #87ceeb 0%, #add8e6 100%)',
    padding: '50px 20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
  };

  const cardStyle = {
    maxWidth: '600px',
    margin: '0 auto',
    background: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '20px',
    boxShadow: '0 20px 40px rgba(135, 206, 235, 0.2)',
    overflow: 'hidden',
    backdropFilter: 'blur(10px)',
    border: '2px solid rgba(135, 206, 235, 0.2)'
  };

  const headerStyle = {
    background: 'linear-gradient(135deg, #87ceeb 0%, #5dade2 100%)',
    color: 'white',
    padding: '40px 30px',
    textAlign: 'center'
  };

  const titleStyle = {
    margin: '0',
    fontSize: '2.2rem',
    fontWeight: '800',
    letterSpacing: '0.5px',
    textShadow: '0 2px 4px rgba(0,0,0,0.1)'
  };

  const subtitleStyle = {
    margin: '10px 0 0 0',
    fontSize: '1.1rem',
    fontWeight: '400',
    opacity: '0.9'
  };

  const contentStyle = {
    padding: '40px'
  };

  const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  };

  const inputGroupStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  };

  const labelStyle = {
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  };

  const inputStyle = {
    padding: '16px 20px',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    backgroundColor: '#f9fafb',
    outline: 'none'
  };

  const selectStyle = {
    ...inputStyle,
    cursor: 'pointer',
    appearance: 'none',
    backgroundImage: 'url("data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%236b7280\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3e%3c/svg%3e")',
    backgroundPosition: 'right 12px center',
    backgroundRepeat: 'no-repeat',
    backgroundSize: '16px',
    paddingRight: '48px'
  };

  const disabledStyle = {
    ...selectStyle,
    backgroundColor: '#f3f4f6',
    color: '#9ca3af',
    cursor: 'not-allowed'
  };

  const textareaStyle = {
    ...inputStyle,
    minHeight: '120px',
    resize: 'vertical',
    fontFamily: 'inherit'
  };

  const fileInputStyle = {
    ...inputStyle,
    paddingTop: '12px',
    paddingBottom: '12px',
    cursor: 'pointer'
  };

  const buttonStyle = {
    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    color: 'white',
    border: 'none',
    padding: '16px 32px',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginTop: '8px',
    boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)'
  };

  const messageStyle = {
    marginTop: '24px',
    padding: '16px 20px',
    borderRadius: '12px',
    textAlign: 'center',
    fontSize: '16px',
    fontWeight: '500',
    background: message.includes('successfully') ? 
      'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 
      'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    color: 'white',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
  };

  const iconStyle = {
    marginRight: '8px',
    fontSize: '1.2rem'
  };

  return (
    <div style={containerStyle}>
      <style>
        {`
          .input-field:focus {
            border-color: #87ceeb !important;
            background-color: white !important;
            box-shadow: 0 0 0 3px rgba(135, 206, 235, 0.2) !important;
          }
          
          .report-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(239, 68, 68, 0.4);
          }
          
          .report-button:active {
            transform: translateY(0);
          }
        `}
      </style>

      <div style={cardStyle}>
        <div style={headerStyle}>
          <h2 style={titleStyle}>🚨 Report an Incident</h2>
          <p style={subtitleStyle}>Help us respond quickly to emergency situations</p>
        </div>

        <div style={contentStyle}>
          <form style={formStyle} onSubmit={handleSubmit}>
            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                <span style={iconStyle}>🏛️</span>Province
              </label>
              <select
                name="province"
                style={selectStyle}
                value={form.province}
                onChange={handleChange}
                required
                className="input-field"
              >
                <option value="">Select Province</option>
                {provinces.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                <span style={iconStyle}>🏘️</span>District
              </label>
              <select
                name="district"
                style={!form.province ? disabledStyle : selectStyle}
                value={form.district}
                onChange={handleChange}
                required
                disabled={!form.province}
                className="input-field"
              >
                <option value="">Select District</option>
                {form.province &&
                  districts[form.province]?.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
              </select>
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                <span style={iconStyle}>📍</span>Town / Village
              </label>
              <input
                name="town"
                style={inputStyle}
                placeholder="Enter town or village name"
                value={form.town}
                onChange={handleChange}
                required
                className="input-field"
              />
            </div>

            <div style={{display: 'flex', gap: '16px'}}>
              <div style={{...inputGroupStyle, flex: 1}}>
                <label style={labelStyle}>
                  <span style={iconStyle}>📅</span>Date
                </label>
                <input
                  name="date"
                  type="date"
                  style={inputStyle}
                  value={form.date}
                  onChange={handleChange}
                  required
                  className="input-field"
                />
              </div>

              <div style={{...inputGroupStyle, flex: 1}}>
                <label style={labelStyle}>
                  <span style={iconStyle}>🕐</span>Time
                </label>
                <input
                  name="time"
                  type="time"
                  style={inputStyle}
                  value={form.time}
                  onChange={handleChange}
                  required
                  className="input-field"
                />
              </div>
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                <span style={iconStyle}>📞</span>Contact Number
              </label>
              <input
                name="contact"
                type="tel"
                style={inputStyle}
                placeholder="Enter your contact number"
                value={form.contact}
                onChange={handleChange}
                required
                pattern="[0-9]{10,15}"
                maxLength={15}
                className="input-field"
              />
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                <span style={iconStyle}>📝</span>Description
              </label>
              <textarea
                name="description"
                style={textareaStyle}
                placeholder="Describe the incident in detail..."
                value={form.description}
                onChange={handleChange}
                required
                className="input-field"
              />
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                <span style={iconStyle}>📷</span>Photos (Optional)
              </label>
              <input
                type="file"
                style={fileInputStyle}
                accept="image/*"
                multiple
                onChange={handlePhotoChange}
                className="input-field"
              />
              {photos.length > 0 && (
                <div style={{
                  fontSize: '14px',
                  color: '#10b981',
                  fontWeight: '500',
                  marginTop: '8px'
                }}>
                  ✅ {photos.length} photo(s) selected
                </div>
              )}
            </div>

            <button
              style={buttonStyle}
              type="submit"
              className="report-button"
            >
              🚨 Report Incident
            </button>
          </form>

          {message && (
            <div style={messageStyle}>
              {message.includes('successfully') ? '✅' : '❌'} {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ReportIncident;