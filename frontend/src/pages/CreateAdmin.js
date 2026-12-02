import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function CreateAdmin() {
  const [form, setForm] = useState({
    username: '',
    password: '',
    email: '',
    adminLevel: 1
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState('');
  const navigate = useNavigate();

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('http://localhost:5000/api/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        setMessage('✅ Admin created!');
        setTimeout(() => navigate('/admins'), 1000);
      } else {
        const data = await res.json();
        setMessage(data.message || 'Failed to create admin');
      }
    } catch {
      setMessage('Server error. Try again.');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f8ff 0%, #e3f2fd 50%, #e1f5fe 100%)',
      padding: '40px 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '500px'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '40px'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            color: 'white',
            margin: '0 auto 24px',
            boxShadow: '0 8px 25px rgba(255, 107, 107, 0.3)'
          }}>
            👑
          </div>
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #1565c0 0%, #2093ff 50%, #42a5f5 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '12px',
            letterSpacing: '-0.5px'
          }}>
            Create Administrator
          </h1>
          <p style={{
            fontSize: '1.1rem',
            color: '#546e7a',
            fontWeight: '400',
            margin: 0
          }}>
            Add a new system administrator with secure credentials
          </p>
        </div>

        {/* Form Card */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px',
          padding: '40px',
          boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
          border: '1px solid rgba(32, 147, 255, 0.15)'
        }}>
          <form onSubmit={handleSubmit}>
            {/* Username Input */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                fontSize: '15px',
                fontWeight: '600',
                color: '#263238',
                marginBottom: '8px',
                letterSpacing: '0.3px'
              }}>
                👤 Administrator Username
              </label>
              <input
                name="username"
                placeholder="Enter username (minimum 3 characters)"
                value={form.username}
                onChange={handleChange}
                onFocus={() => setFocusedInput('username')}
                onBlur={() => setFocusedInput('')}
                minLength={3}
                required
                autoFocus
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  border: '2px solid #e3f2fd',
                  borderRadius: '12px',
                  fontSize: '16px',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxSizing: 'border-box',
                  backgroundColor: focusedInput === 'username' ? 'white' : 'rgba(255, 255, 255, 0.8)',
                  borderColor: focusedInput === 'username' ? '#2093ff' : '#e3f2fd',
                  boxShadow: focusedInput === 'username' ? '0 0 0 4px rgba(32, 147, 255, 0.1)' : 'none',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            {/* Password Input */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                fontSize: '15px',
                fontWeight: '600',
                color: '#263238',
                marginBottom: '8px',
                letterSpacing: '0.3px'
              }}>
                🔒 Secure Password
              </label>
              <input
                name="password"
                type="password"
                placeholder="Enter secure password (minimum 5 characters)"
                value={form.password}
                onChange={handleChange}
                onFocus={() => setFocusedInput('password')}
                onBlur={() => setFocusedInput('')}
                minLength={5}
                required
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  border: '2px solid #e3f2fd',
                  borderRadius: '12px',
                  fontSize: '16px',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxSizing: 'border-box',
                  backgroundColor: focusedInput === 'password' ? 'white' : 'rgba(255, 255, 255, 0.8)',
                  borderColor: focusedInput === 'password' ? '#2093ff' : '#e3f2fd',
                  boxShadow: focusedInput === 'password' ? '0 0 0 4px rgba(32, 147, 255, 0.1)' : 'none',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            {/* Email Input */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                fontSize: '15px',
                fontWeight: '600',
                color: '#263238',
                marginBottom: '8px',
                letterSpacing: '0.3px'
              }}>
                📧 Email Address
              </label>
              <input
                name="email"
                type="email"
                placeholder="Enter admin email address"
                value={form.email}
                onChange={handleChange}
                onFocus={() => setFocusedInput('email')}
                onBlur={() => setFocusedInput('')}
                required
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  border: '2px solid #e3f2fd',
                  borderRadius: '12px',
                  fontSize: '16px',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxSizing: 'border-box',
                  backgroundColor: focusedInput === 'email' ? 'white' : 'rgba(255, 255, 255, 0.8)',
                  borderColor: focusedInput === 'email' ? '#2093ff' : '#e3f2fd',
                  boxShadow: focusedInput === 'email' ? '0 0 0 4px rgba(32, 147, 255, 0.1)' : 'none',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            {/* Admin Level Input */}
            <div style={{ marginBottom: '32px' }}>
              <label style={{
                display: 'block',
                fontSize: '15px',
                fontWeight: '600',
                color: '#263238',
                marginBottom: '8px',
                letterSpacing: '0.3px'
              }}>
                📊 Administrator Level
              </label>
              <input
                name="adminLevel"
                type="number"
                min="1"
                value={form.adminLevel}
                onChange={handleChange}
                onFocus={() => setFocusedInput('adminLevel')}
                onBlur={() => setFocusedInput('')}
                required
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  border: '2px solid #e3f2fd',
                  borderRadius: '12px',
                  fontSize: '16px',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxSizing: 'border-box',
                  backgroundColor: focusedInput === 'adminLevel' ? 'white' : 'rgba(255, 255, 255, 0.8)',
                  borderColor: focusedInput === 'adminLevel' ? '#2093ff' : '#e3f2fd',
                  boxShadow: focusedInput === 'adminLevel' ? '0 0 0 4px rgba(32, 147, 255, 0.1)' : 'none',
                  fontFamily: 'inherit'
                }}
              />
              <div style={{
                fontSize: '13px',
                color: '#78909c',
                marginTop: '6px',
                fontStyle: 'italic'
              }}>
                Higher levels have more administrative privileges
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                background: loading 
                  ? 'linear-gradient(135deg, #90a4ae 0%, #78909c 100%)'
                  : 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                color: 'white',
                border: 'none',
                padding: '18px 32px',
                borderRadius: '16px',
                fontSize: '18px',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: loading 
                  ? '0 4px 12px rgba(0, 0, 0, 0.1)'
                  : '0 8px 25px rgba(76, 175, 80, 0.3)',
                letterSpacing: '0.5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.background = 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)';
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 12px 30px rgba(76, 175, 80, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.target.style.background = 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 8px 25px rgba(76, 175, 80, 0.3)';
                }
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid transparent',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    marginRight: '12px'
                  }}></div>
                  Creating Administrator...
                </>
              ) : (
                <>
                  👑 Create Administrator
                </>
              )}
            </button>
          </form>

          {/* Success/Error Message */}
          {message && (
            <div style={{
              backgroundColor: message.includes('✅') ? 'rgba(76, 175, 80, 0.1)' : '#ffebee',
              color: message.includes('✅') ? '#2e7d32' : '#c62828',
              border: `2px solid ${message.includes('✅') ? '#4caf50' : '#f44336'}`,
              padding: '16px 20px',
              borderRadius: '12px',
              marginTop: '24px',
              display: 'flex',
              alignItems: 'center',
              fontWeight: '600',
              fontSize: '15px'
            }}>
              <span style={{marginRight: '8px', fontSize: '18px'}}>
                {message.includes('✅') ? '✅' : '❌'}
              </span>
              {message}
            </div>
          )}

          {/* Back Link */}
          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <button
              type="button"
              onClick={() => navigate('/admins')}
              style={{
                background: 'transparent',
                color: '#546e7a',
                border: 'none',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                textDecoration: 'underline',
                transition: 'color 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#2093ff';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#546e7a';
              }}
            >
              ← Back to Admin Management
            </button>
          </div>
        </div>

        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
}

export default CreateAdmin;