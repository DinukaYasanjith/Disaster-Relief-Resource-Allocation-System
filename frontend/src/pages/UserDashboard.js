import React from "react";
import { Link } from "react-router-dom";

// Enhanced card styles with light blue theme
const cardStyle = {
  borderRadius: "20px",
  background: "rgba(255, 255, 255, 0.95)",
  boxShadow: "0 15px 35px rgba(135, 206, 235, 0.15)",
  padding: "40px 30px",
  margin: "16px",
  flex: 1,
  minWidth: "260px",
  maxWidth: "340px",
  textAlign: "center",
  border: "2px solid rgba(135, 206, 235, 0.2)",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  backdropFilter: "blur(10px)",
  position: "relative",
  overflow: "hidden"
};

const iconStyle = {
  fontSize: "3rem",
  marginBottom: "20px",
  padding: "20px",
  borderRadius: "50%",
  display: "inline-block",
  background: "linear-gradient(135deg, #87ceeb 0%, #add8e6 100%)",
  color: "white",
  textShadow: "0 2px 4px rgba(0,0,0,0.1)",
  boxShadow: "0 8px 20px rgba(135, 206, 235, 0.3)"
};

const mainCard = {
  border: "2px solid #87ceeb",
  boxShadow: "0 20px 40px rgba(135, 206, 235, 0.25)",
  transform: "translateY(-5px)",
  background: "linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(248,251,255,0.98) 100%)"
};

const primaryIconStyle = { 
  ...iconStyle, 
  background: "linear-gradient(135deg, #87ceeb 0%, #5dade2 100%)",
  boxShadow: "0 8px 25px rgba(135, 206, 235, 0.4)"
};

const successIconStyle = { 
  ...iconStyle, 
  background: "linear-gradient(135deg, #48cc6c 0%, #2dd4bf 100%)",
  boxShadow: "0 8px 25px rgba(72, 204, 108, 0.3)"
};

const dangerIconStyle = { 
  ...iconStyle, 
  background: "linear-gradient(135deg, #f87171 0%, #ef4444 100%)",
  boxShadow: "0 8px 25px rgba(248, 113, 113, 0.3)"
};

const warningIconStyle = { 
  ...iconStyle, 
  background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
  boxShadow: "0 8px 25px rgba(251, 191, 36, 0.3)"
};

const buttonStyle = {
  padding: "12px 28px",
  borderRadius: "12px",
  fontWeight: "600",
  fontSize: "14px",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  border: "none",
  cursor: "pointer",
  transition: "all 0.3s ease",
  textDecoration: "none",
  display: "inline-block",
  marginTop: "15px"
};

const primaryButtonStyle = {
  ...buttonStyle,
  background: "linear-gradient(135deg, #87ceeb 0%, #5dade2 100%)",
  color: "white",
  boxShadow: "0 4px 15px rgba(135, 206, 235, 0.3)"
};

const successButtonStyle = {
  ...buttonStyle,
  background: "linear-gradient(135deg, #48cc6c 0%, #2dd4bf 100%)",
  color: "white",
  boxShadow: "0 4px 15px rgba(72, 204, 108, 0.3)"
};

const dangerButtonStyle = {
  ...buttonStyle,
  background: "linear-gradient(135deg, #f87171 0%, #ef4444 100%)",
  color: "white",
  boxShadow: "0 4px 15px rgba(248, 113, 113, 0.3)"
};

const warningButtonStyle = {
  ...buttonStyle,
  background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
  color: "white",
  boxShadow: "0 4px 15px rgba(251, 191, 36, 0.3)"
};

const titleStyle = {
  fontWeight: "700",
  fontSize: "1.4rem",
  marginBottom: "12px",
  color: "#1f2937",
  letterSpacing: "0.3px"
};

const descriptionStyle = {
  color: "#6b7280",
  fontSize: "1rem",
  lineHeight: "1.5",
  marginBottom: "20px"
};

export default function UserDashboard() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #87ceeb 0%, #add8e6 100%)",
        padding: "50px 20px",
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
      }}
    >
      <style>
        {`
          .dashboard-card:hover {
            transform: translateY(-8px) !important;
            box-shadow: 0 25px 50px rgba(135, 206, 235, 0.25) !important;
          }
          
          .main-card:hover {
            transform: translateY(-10px) !important;
            box-shadow: 0 30px 60px rgba(135, 206, 235, 0.35) !important;
          }
          
          .dashboard-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(135, 206, 235, 0.4);
          }
          
          .success-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(72, 204, 108, 0.4);
          }
          
          .danger-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(248, 113, 113, 0.4);
          }
          
          .warning-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(251, 191, 36, 0.4);
          }
        `}
      </style>

      <div style={{ textAlign: "center", marginBottom: "50px" }}>
        <h2 style={{ 
          fontWeight: "800", 
          fontSize: "3rem", 
          letterSpacing: "0.5px",
          color: "white",
          textShadow: "0 4px 8px rgba(0,0,0,0.1)",
          marginBottom: "15px"
        }}>
          Welcome, User!
        </h2>
        <div style={{ 
          fontSize: "1.2rem", 
          color: "rgba(255,255,255,0.9)", 
          fontWeight: "500",
          textShadow: "0 2px 4px rgba(0,0,0,0.1)"
        }}>
          Access disaster relief tools and resources easily below.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "20px",
          justifyContent: "center",
          maxWidth: "1200px",
          margin: "0 auto"
        }}
      >
        {/* Main cards */}
        <div style={{ ...cardStyle, ...mainCard }} className="dashboard-card main-card">
          <div style={primaryIconStyle}>🌊</div>
          <h4 style={titleStyle}>Current Disasters</h4>
          <p style={descriptionStyle}>See ongoing disasters shared by admins.</p>
          <Link
            to="/current-disasters"
            style={primaryButtonStyle}
            className="dashboard-button"
          >
            View Disasters
          </Link>
        </div>

        <div style={{ ...cardStyle, ...mainCard }} className="dashboard-card main-card">
          <div style={successIconStyle}>🏠</div>
          <h4 style={titleStyle}>Find Shelters</h4>
          <p style={descriptionStyle}>Locate safe shelters near you.</p>
          <Link
            to="/find-shelters"
            style={successButtonStyle}
            className="success-button"
          >
            View Shelters
          </Link>
        </div>

        {/* Secondary cards */}
        <div style={cardStyle} className="dashboard-card">
          <div style={dangerIconStyle}>🌪️</div>
          <h4 style={titleStyle}>Report a Disaster</h4>
          <p style={descriptionStyle}>Inform about a new disaster quickly.</p>
          <Link
            to="/report-incident"
            style={dangerButtonStyle}
            className="danger-button"
          >
            Report Now
          </Link>
        </div>

        <div style={cardStyle} className="dashboard-card">
          <div style={warningIconStyle}>☎️</div>
          <h4 style={titleStyle}>Emergency Numbers</h4>
          <p style={descriptionStyle}>View emergency contacts for immediate help.</p>
          <Link
            to="/emergency-contacts"
            style={warningButtonStyle}
            className="warning-button"
          >
            View Numbers
          </Link>
        </div>
      </div>
    </div>
  );
}