import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login({ setRole }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        const data = await res.json();
        setRole(data.user.role); // Save role from backend response!
        // If using JWT:
        // localStorage.setItem("token", data.token);

        // Redirect by role
        if (data.user.role === "admin") {
          navigate("/admin-dashboard");
        } else {
          navigate("/user-dashboard");
        }
      } else {
        const errData = await res.json();
        setError(errData.message || "Invalid username or password");
      }
    } catch (err) {
      setError("Server error. Try again later.");
    }
    setLoading(false);
  };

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
    maxWidth: '480px',
    width: '100%',
    background: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '20px',
    boxShadow: '0 20px 40px rgba(135, 206, 235, 0.2)',
    overflow: 'hidden',
    backdropFilter: 'blur(10px)',
    border: '2px solid rgba(135, 206, 235, 0.2)',
    position: 'relative'
  };

  const headerStyle = {
    background: 'linear-gradient(135deg, #87ceeb 0%, #5dade2 100%)',
    color: 'white',
    padding: '40px 30px',
    textAlign: 'center',
    position: 'relative',
    overflow: 'hidden'
  };

  const titleStyle = {
    margin: '0',
    fontSize: '2.5rem',
    fontWeight: '800',
    letterSpacing: '0.5px',
    textShadow: '0 2px 4px rgba(0,0,0,0.1)',
    position: 'relative',
    zIndex: 2
  };

  const subtitleStyle = {
    margin: '10px 0 0 0',
    fontSize: '1.1rem',
    fontWeight: '400',
    opacity: '0.9',
    position: 'relative',
    zIndex: 2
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
    letterSpacing: '0.5px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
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
    boxShadow: loading ? 'none' : '0 4px 15px rgba(135, 206, 235, 0.3)',
    width: '100%'
  };

  const errorStyle = {
    marginTop: '24px',
    padding: '16px 20px',
    borderRadius: '12px',
    textAlign: 'center',
    fontSize: '16px',
    fontWeight: '500',
    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    color: 'white',
    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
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
          
          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          
          .input-field:focus {
            border-color: #87ceeb !important;
            background-color: white !important;
            box-shadow: 0 0 0 3px rgba(135, 206, 235, 0.2) !important;
          }
          
          .login-button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(135, 206, 235, 0.4);
          }
          
          .login-button:active:not(:disabled) {
            transform: translateY(0);
          }
          
          .header-shimmer:before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
            animation: shimmer 3s ease-in-out infinite;
          }
        `}
      </style>

      <div style={cardStyle}>
        <div style={headerStyle} className="header-shimmer">
          <h1 style={titleStyle}>🔐 Welcome Back</h1>
          <p style={subtitleStyle}>Sign in to your account</p>
        </div>

        <div style={contentStyle}>
          <form style={formStyle} onSubmit={handleSubmit}>
            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                <span>👤</span>
                Username
              </label>
              <input
                style={inputStyle}
                className="input-field"
                type="text"
                placeholder="Enter your username"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>
                <span>🔒</span>
                Password
              </label>
              <input
                style={inputStyle}
                className="input-field"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              style={buttonStyle}
              className="login-button"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div style={spinnerStyle}></div>
                  Signing in...
                </>
              ) : (
                '🚀 Sign In'
              )}
            </button>
          </form>

          {error && (
            <div style={errorStyle}>
              <span>❌</span>
              {error}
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
              Don't have an account?{' '}
              <button
                onClick={() => navigate('/register')}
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
                Register here
              </button>
            </span>
          </div>

          {/* Role-based info */}
          <div style={{
            marginTop: '20px',
            padding: '12px 16px',
            background: 'rgba(135, 206, 235, 0.08)',
            borderRadius: '8px',
            border: '1px solid rgba(135, 206, 235, 0.2)',
            fontSize: '12px',
            color: '#4b5563',
            textAlign: 'center'
          }}>
            💡 Admins will be redirected to admin dashboard, users to user dashboard
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;