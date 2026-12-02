import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function EditUser() {
  const [form, setForm] = useState({ username: '', email: '', role: 'user' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    fetch(`http://localhost:5000/api/users/${id}`)
      .then(res => res.json())
      .then(data => setForm(data));
  }, [id]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5000/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setMessage('User updated!');
        setTimeout(() => navigate('/admins'), 1000);
      } else {
        setMessage('Failed to update user');
      }
    } catch {
      setMessage('Failed to update user');
    }
  };

  const containerStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #87ceeb 0%, #add8e6 100%)',
    padding: '20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
  };

  const cardStyle = {
    maxWidth: '500px',
    margin: '0 auto',
    background: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '20px',
    boxShadow: '0 20px 40px rgba(135, 206, 235, 0.2)',
    overflow: 'hidden',
    backdropFilter: 'blur(10px)'
  };

  const headerStyle = {
    background: 'linear-gradient(135deg, #87ceeb 0%, #5dade2 100%)',
    color: 'white',
    padding: '30px',
    textAlign: 'center',
    borderRadius: '20px 20px 0 0'
  };

  const titleStyle = {
    margin: '0',
    fontSize: '28px',
    fontWeight: '700',
    letterSpacing: '0.5px'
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

  const buttonStyle = {
    background: 'linear-gradient(135deg, #87ceeb 0%, #5dade2 100%)',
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
    marginTop: '8px'
  };

  const messageStyle = {
    marginTop: '20px',
    padding: '16px 20px',
    borderRadius: '12px',
    textAlign: 'center',
    fontSize: '16px',
    fontWeight: '500',
    background: message.includes('updated') ? 
      'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 
      'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    color: 'white',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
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
          
          .submit-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(135, 206, 235, 0.4);
          }
          
          .submit-button:active {
            transform: translateY(0);
          }
        `}
      </style>
      
      <div style={cardStyle}>
        <div style={headerStyle}>
          <h1 style={titleStyle}>Edit User</h1>
        </div>
        
        <div style={contentStyle}>
          <form style={formStyle} onSubmit={handleSubmit}>
            <div style={inputGroupStyle}>
              <label style={labelStyle}>Username</label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                required
                style={inputStyle}
                className="input-field"
                placeholder="Enter username"
              />
            </div>
            
            <div style={inputGroupStyle}>
              <label style={labelStyle}>Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                style={inputStyle}
                className="input-field"
                placeholder="Enter email address"
              />
            </div>
            
            <div style={inputGroupStyle}>
              <label style={labelStyle}>User Role</label>
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                style={selectStyle}
                className="input-field"
              >
                <option value="user">User</option>
                <option value="volunteer">Volunteer</option>
              </select>
            </div>
            
            <button
              type="submit"
              style={buttonStyle}
              className="submit-button"
            >
              Save Changes
            </button>
          </form>
          
          {message && (
            <div style={messageStyle}>
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EditUser;