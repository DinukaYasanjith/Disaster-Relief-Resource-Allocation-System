import React from "react";
import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";
// Make sure this file exists: src/assets/relief.json
import animationData from "../assets/relief.json";

const heroBg = "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=1350&q=80";

function Home() {
  const navigate = useNavigate();
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        background: `linear-gradient(135deg, rgba(135, 206, 235, 0.9) 0%, rgba(173, 216, 230, 0.85) 100%), url('${heroBg}') center/cover no-repeat`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
      }}
    >
      <div
        style={{
          marginTop: "4vh",
          background: "rgba(255, 255, 255, 0.95)",
          borderRadius: "24px",
          boxShadow: "0 25px 50px rgba(135, 206, 235, 0.3), 0 8px 16px rgba(0, 0, 0, 0.1)",
          padding: "50px 40px",
          maxWidth: 520,
          width: "100%",
          backdropFilter: "blur(20px)",
          textAlign: "center",
          animation: "fadeInUp 1.3s cubic-bezier(.77,0,.175,1)",
          border: "2px solid rgba(135, 206, 235, 0.2)",
          position: "relative",
          overflow: "hidden"
        }}
      >
        {/* Decorative elements */}
        <div style={{
          position: "absolute",
          top: "-50%",
          left: "-50%",
          width: "200%",
          height: "200%",
          background: "radial-gradient(circle, rgba(135, 206, 235, 0.05) 0%, transparent 70%)",
          animation: "rotate 20s linear infinite",
          pointerEvents: "none"
        }}></div>

        {/* Lottie Animation */}
        <div style={{ 
          minHeight: 140,
          position: "relative",
          zIndex: 2
        }}>
          <Lottie
            animationData={animationData}
            loop
            style={{
              width: 130,
              margin: "0 auto 24px auto",
              filter: "drop-shadow(0 8px 25px rgba(135, 206, 235, 0.4))"
            }}
          />
        </div>

        <h1
          style={{
            fontWeight: 900,
            fontSize: "2.5rem",
            color: "#1f2937",
            marginBottom: 16,
            letterSpacing: "0.5px",
            lineHeight: 1.2,
            textShadow: "0 2px 8px rgba(135, 206, 235, 0.2)",
            position: "relative",
            zIndex: 2
          }}
        >
          Disaster Relief{" "}
          <span style={{ 
            background: "linear-gradient(135deg, #87ceeb 0%, #5dade2 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text"
          }}>
            Resource
          </span>{" "}
          Allocation
        </h1>

        <p style={{
          fontSize: "1.2rem",
          color: "#4b5563",
          lineHeight: 1.6,
          margin: "20px 0 36px 0",
          position: "relative",
          zIndex: 2
        }}>
          Empowering communities to respond and recover.
          <br />
          <span style={{ 
            color: "#1565c0",
            fontWeight: "600"
          }}>
            Join, help, or organize relief efforts.
          </span>
        </p>

        <div style={{ 
          display: "flex", 
          gap: 20, 
          justifyContent: "center",
          flexWrap: "wrap",
          position: "relative",
          zIndex: 2
        }}>
          <button
            style={{
              background: "linear-gradient(135deg, #87ceeb 0%, #5dade2 100%)",
              color: "white",
              border: "none",
              padding: "14px 32px",
              fontWeight: 700,
              borderRadius: "50px",
              fontSize: "1.1rem",
              letterSpacing: "0.5px",
              boxShadow: "0 8px 25px rgba(135, 206, 235, 0.4)",
              cursor: "pointer",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              textTransform: "uppercase",
              minWidth: "120px"
            }}
            className="login-btn"
            onClick={() => navigate("/login")}
            onMouseEnter={(e) => {
              e.target.style.transform = "translateY(-3px)";
              e.target.style.boxShadow = "0 12px 35px rgba(135, 206, 235, 0.5)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 8px 25px rgba(135, 206, 235, 0.4)";
            }}
          >
            Login
          </button>

          <button
            style={{
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              border: "none",
              padding: "14px 32px",
              fontWeight: 700,
              borderRadius: "50px",
              fontSize: "1.1rem",
              letterSpacing: "0.5px",
              boxShadow: "0 8px 25px rgba(16, 185, 129, 0.4)",
              cursor: "pointer",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              textTransform: "uppercase",
              minWidth: "120px"
            }}
            className="register-btn"
            onClick={() => navigate("/register")}
            onMouseEnter={(e) => {
              e.target.style.transform = "translateY(-3px)";
              e.target.style.boxShadow = "0 12px 35px rgba(16, 185, 129, 0.5)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.4)";
            }}
          >
            Register
          </button>
          
        </div>

        {/* Feature highlights */}
        <div style={{
          marginTop: "40px",
          display: "flex",
          justifyContent: "space-around",
          gap: "20px",
          position: "relative",
          zIndex: 2
        }}>
          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px"
          }}>
            <div style={{
              fontSize: "1.5rem",
              background: "rgba(135, 206, 235, 0.1)",
              padding: "8px",
              borderRadius: "50%",
              border: "2px solid rgba(135, 206, 235, 0.3)"
            }}>🚨</div>
            <span style={{
              fontSize: "0.8rem",
              color: "#6b7280",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.5px"
            }}>Report</span>
          </div>

          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px"
          }}>
            <div style={{
              fontSize: "1.5rem",
              background: "rgba(135, 206, 235, 0.1)",
              padding: "8px",
              borderRadius: "50%",
              border: "2px solid rgba(135, 206, 235, 0.3)"
            }}>🏠</div>
            <span style={{
              fontSize: "0.8rem",
              color: "#6b7280",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.5px"
            }}>Shelter</span>
          </div>

          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px"
          }}>
            <div style={{
              fontSize: "1.5rem",
              background: "rgba(135, 206, 235, 0.1)",
              padding: "8px",
              borderRadius: "50%",
              border: "2px solid rgba(135, 206, 235, 0.3)"
            }}>🤝</div>
            <span style={{
              fontSize: "0.8rem",
              color: "#6b7280",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.5px"
            }}>Support</span>
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes fadeInUp {
            0% { 
              opacity: 0; 
              transform: translateY(40px);
            }
            100% { 
              opacity: 1; 
              transform: translateY(0);
            }
          }
          
          @keyframes rotate {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          body { 
            background: linear-gradient(135deg, #87ceeb 0%, #add8e6 100%);
          }
          
          .login-btn:active {
            transform: translateY(-1px) !important;
          }
          
          .register-btn:active {
            transform: translateY(-1px) !important;
          }
        `}
      </style>
    </div>
  );
}

export default Home;