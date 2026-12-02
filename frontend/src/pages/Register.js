import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name === 'registerPwd' ? 'password' : e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('http://localhost:5000/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setMessage('Registration successful! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 1200);
      } else {
        const data = await res.json();
        setMessage(data.message || 'Registration failed!');
      }
    } catch (err) {
      setMessage('Server error!');
    }
    setLoading(false);
  };

  // The input field must start as readOnly, and become editable on focus
  const [pwdReadOnly, setPwdReadOnly] = useState(true);

  const containerStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #87ceeb 0%, #add8e6 100%)',
    padding: '50px 20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
  };

  const cardStyle = {
    maxWidth: '500px',
    width: '100%',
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
    fontSize: '2.5rem',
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

  const helperTextStyle = {
    fontSize: '12px',
    color: '#6b7280',
    fontWeight: '500',
    marginTop: '4px'
  };

  const buttonStyle = {
    background: loading ? '#9ca3af' : 'linear-gradient(135deg, #87ceeb 0%, #5dade2 100%)',
    color: 'white',
    border: 'none',
    padding: '16px 32px',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.3s ease',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginTop: '8px',
    boxShadow: loading ? 'none' : '0 4px 15px rgba(135, 206, 235, 0.3)'
  };

  const messageStyle = {
    marginTop: '24px',
    padding: '16px 20px',
    borderRadius: '12px',
    textAlign: 'center',
    fontSize: '16px',
    fontWeight: '500',
    background: message.includes('successful') ? 
      'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 
      'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    color: 'white',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
  };

  const spinnerStyle = {
    display: 'inline-block',
    width: '16px',
    height: '16px',
    border: '2px solid transparent',
    borderTop: '2px solid white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginRight: '8px'
  };

  return (
    <div style={containerStyle}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          .input-field:focus {
            border-color: #87ceeb !important;
            background-color: white !important;
            box-shadow: 0 0 0 3px rgba(135, 206, 235, 0.2) !important;
          }
          
          .register-button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(135, 206, 235, 0.4);
          }
          
          .register-button:active:not(:disabled) {
            transform: translateY(0);
          }
        `}
      </style>

      <div style={cardStyle}>
        <div style={headerStyle}>
          <h2 style={titleStyle}>👤 Register</h2>
          <p style={subtitleStyle}>Create your account to get started</p>
        </div>

        <div style={contentStyle}>
          <form style={formStyle} onSubmit={handleSubmit} autoComplete="off">
            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                👤 Username
              </label>
              <input
                name="username"
                style={inputStyle}
                className="input-field"
                value={form.username}
                onChange={handleChange}
                required
                autoFocus
                placeholder="e.g., ravindu123"
                autoComplete="off"
              />
              <small style={helperTextStyle}>
                Choose a unique username (letters and numbers).
              </small>
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                📧 Email Address
              </label>
              <input
                name="email"
                type="email"
                style={inputStyle}
                className="input-field"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="e.g., yourname@email.com"
                autoComplete="off"
              />
              <small style={helperTextStyle}>
                Enter a valid email address.
              </small>
            </div>

            {/* Hidden fake password field to trick Chrome */}
            <input
              type="password"
              style={{ display: 'none' }}
              autoComplete="new-password"
            />

            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                🔒 Password
              </label>
              <input
                name="registerPwd"
                type="password"
                style={inputStyle}
                className="input-field"
                value={form.password}
                onChange={handleChange}
                required
                placeholder="At least 6 characters"
                autoComplete="new-password"
                autoCorrect="off"
                spellCheck={false}
                readOnly={pwdReadOnly}
                onFocus={e => setPwdReadOnly(false)}
              />
              <small style={helperTextStyle}>
                Password should be at least 6 characters.
              </small>
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                🏷️ Role
              </label>
              <select
                name="role"
                style={selectStyle}
                className="input-field"
                value={form.role}
                onChange={handleChange}
              >
                <option value="user">User</option>
                <option value="volunteer">Volunteer</option>
              </select>
              <small style={helperTextStyle}>
                Select your role in the system.
              </small>
            </div>

            <button
              style={buttonStyle}
              className="register-button"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div style={spinnerStyle}></div>
                  Registering...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {message && (
            <div style={messageStyle}>
              {message.includes('successful') ? '✅' : '❌'} {message}
            </div>
          )}

          <div style={{
            textAlign: 'center',
            marginTop: '24px',
            padding: '16px',
            background: 'rgba(135, 206, 235, 0.05)',
            borderRadius: '12px',
            border: '1px solid rgba(135, 206, 235, 0.2)'
          }}>
            <span style={{
              fontSize: '14px',
              color: '#6b7280',
              fontWeight: '500'
            }}>
              Already have an account?{' '}
              <button
                onClick={() => navigate('/login')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#1565c0',
                  fontWeight: '600',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  fontSize: '14px'
                }}
              >
                Sign in here
              </button>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;