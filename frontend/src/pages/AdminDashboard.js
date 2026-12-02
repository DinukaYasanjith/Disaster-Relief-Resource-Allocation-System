import React from "react";

const bigCard = {
  borderRadius: "24px",
  background: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  boxShadow: "0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)",
  padding: "48px 32px",
  margin: "20px",
  minWidth: "280px",
  maxWidth: "380px",
  textAlign: "center",
  border: "1px solid rgba(32, 147, 255, 0.15)",
  flex: 1.3,
  transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  position: "relative",
  overflow: "hidden",
  cursor: "pointer"
};

const medCard = {
  ...bigCard,
  minWidth: "240px",
  maxWidth: "320px",
  flex: 1,
  padding: "40px 28px"
};

const smallCard = {
  ...bigCard,
  minWidth: "200px",
  maxWidth: "240px",
  flex: 0.8,
  padding: "32px 20px"
};

const iconStyle = {
  fontSize: "4rem",
  marginBottom: "24px",
  marginTop: "8px",
  filter: "drop-shadow(0 4px 12px rgba(0, 0, 0, 0.1))",
  transition: "all 0.3s ease"
};

const CardComponent = ({ children, style, gradient, onClick }) => {
  const [isHovered, setIsHovered] = React.useState(false);
  
  return (
    <div
      style={{
        ...style,
        transform: isHovered ? "translateY(-12px) scale(1.03)" : "translateY(0) scale(1)",
        boxShadow: isHovered 
          ? "0 32px 64px rgba(32, 147, 255, 0.15), 0 16px 32px rgba(0, 0, 0, 0.08)"
          : style.boxShadow,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      {/* Animated gradient overlay */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: gradient || "linear-gradient(135deg, rgba(32, 147, 255, 0.03) 0%, rgba(129, 199, 255, 0.06) 100%)",
          opacity: isHovered ? 1 : 0,
          transition: "opacity 0.4s ease",
          borderRadius: "24px"
        }}
      />
      
      {/* Shimmer effect */}
      <div
        style={{
          position: "absolute",
          top: "-50%",
          left: "-50%",
          width: "200%",
          height: "200%",
          background: "linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%)",
          transform: isHovered ? "translateX(100%)" : "translateX(-100%)",
          transition: "transform 0.6s ease",
          pointerEvents: "none"
        }}
      />
      
      <div style={{ position: "relative", zIndex: 1 }}>
        {children}
      </div>
    </div>
  );
};

const AnimatedButton = ({ to, children, variant = "primary", size = "lg", onClick }) => {
  const [isHovered, setIsHovered] = React.useState(false);
  const [isClicked, setIsClicked] = React.useState(false);
  
  const variants = {
    danger: {
      background: "linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)",
      color: "white",
      hoverBackground: "linear-gradient(135deg, #ff5252 0%, #e53935 100%)",
      shadow: "0 8px 25px rgba(255, 107, 107, 0.3)"
    },
    primary: {
      background: "linear-gradient(135deg, #2093ff 0%, #1976d2 100%)",
      color: "white",
      hoverBackground: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
      shadow: "0 8px 25px rgba(32, 147, 255, 0.4)"
    },
    success: {
      background: "linear-gradient(135deg, #4caf50 0%, #388e3c 100%)",
      color: "white",
      hoverBackground: "linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)",
      shadow: "0 8px 25px rgba(76, 175, 80, 0.3)"
    },
    info: {
      background: "linear-gradient(135deg, #29b6f6 0%, #0288d1 100%)",
      color: "white",
      hoverBackground: "linear-gradient(135deg, #0288d1 0%, #0277bd 100%)",
      shadow: "0 8px 25px rgba(41, 182, 246, 0.3)"
    },
    secondary: {
      background: "linear-gradient(135deg, #78909c 0%, #546e7a 100%)",
      color: "white",
      hoverBackground: "linear-gradient(135deg, #546e7a 0%, #455a64 100%)",
      shadow: "0 8px 25px rgba(120, 144, 156, 0.3)"
    },
    "outline-danger": {
      background: "rgba(255, 107, 107, 0.1)",
      color: "#ee5a52",
      border: "2px solid #ff6b6b",
      hoverBackground: "linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)",
      hoverColor: "white",
      shadow: "0 8px 25px rgba(255, 107, 107, 0.2)"
    },
    "outline-primary": {
      background: "rgba(32, 147, 255, 0.1)",
      color: "#1976d2",
      border: "2px solid #2093ff",
      hoverBackground: "linear-gradient(135deg, #2093ff 0%, #1976d2 100%)",
      hoverColor: "white",
      shadow: "0 8px 25px rgba(32, 147, 255, 0.3)"
    }
  };
  
  const sizeStyles = {
    lg: { padding: "16px 36px", fontSize: "16px", fontWeight: "600" },
    sm: { padding: "12px 24px", fontSize: "14px", fontWeight: "600" }
  };
  
  const currentVariant = variants[variant];
  const currentSize = sizeStyles[size];
  
  const handleClick = (e) => {
    e.stopPropagation();
    setIsClicked(true);
    setTimeout(() => setIsClicked(false), 200);
    if (onClick) {
      onClick();
    } else {
      // Actual navigation - uncomment the method you prefer:
      
      // Option 1: Simple page navigation (works immediately)
      window.location.href = to;
      
      // Option 2: React Router navigation (if using useNavigate hook)
      // navigate(to);
      
      // Option 3: For testing in development
      console.log(`Navigating to: ${to}`);
    }
  };
  
  return (
    <button
      onClick={handleClick}
      style={{
        borderRadius: "16px",
        border: currentVariant.border || "none",
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        display: "inline-block",
        marginTop: "20px",
        position: "relative",
        overflow: "hidden",
        ...currentSize,
        background: isHovered ? currentVariant.hoverBackground : currentVariant.background,
        color: isHovered ? (currentVariant.hoverColor || currentVariant.color) : currentVariant.color,
        transform: isClicked ? "scale(0.96)" : (isHovered ? "translateY(-3px)" : "translateY(0)"),
        boxShadow: isHovered ? currentVariant.shadow : "0 4px 12px rgba(0, 0, 0, 0.1)"
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Button shine effect */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: isHovered ? "100%" : "-100%",
          width: "100%",
          height: "100%",
          background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)",
          transition: "left 0.5s ease",
          pointerEvents: "none"
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </button>
  );
};

export default function AdminDashboard() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f0f8ff 0%, #e3f2fd 50%, #e1f5fe 100%)",
      backgroundAttachment: "fixed",
      padding: "60px 20px",
      position: "relative"
    }}>
      {/* Floating background elements */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `
          radial-gradient(circle at 20% 50%, rgba(32, 147, 255, 0.08) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(129, 199, 255, 0.06) 0%, transparent 50%),
          radial-gradient(circle at 40% 80%, rgba(32, 147, 255, 0.04) 0%, transparent 50%)
        `,
        pointerEvents: "none"
      }} />
      
      {/* Header */}
      <div style={{ 
        textAlign: "center", 
        marginBottom: "60px", 
        position: "relative",
        zIndex: 2
      }}>
        <h1 style={{ 
          fontWeight: "800", 
          fontSize: "3.8rem", 
          letterSpacing: "-1px",
          background: "linear-gradient(135deg, #1565c0 0%, #2093ff 50%, #42a5f5 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          marginBottom: "20px",
          textShadow: "0 4px 20px rgba(32, 147, 255, 0.1)",
          position: "relative"
        }}>
          Welcome, Admin
          {/* Decorative underline */}
          <div style={{
            position: "absolute",
            bottom: "-10px",
            left: "50%",
            transform: "translateX(-50%)",
            width: "100px",
            height: "4px",
            background: "linear-gradient(135deg, #2093ff 0%, #42a5f5 100%)",
            borderRadius: "2px"
          }} />
        </h1>
        
        <div style={{ 
          fontSize: "1.4rem", 
          color: "#37474f",
          fontWeight: "400",
          maxWidth: "700px",
          margin: "0 auto",
          lineHeight: "1.7",
          marginTop: "30px"
        }}>
          <span style={{ 
            background: "linear-gradient(135deg, #1976d2 0%, #2093ff 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            fontWeight: "700",
            fontSize: "1.3rem"
          }}>
            Disaster & Incident Hub
          </span>
          <br />
          <span style={{ color: "#546e7a", fontSize: "1.2rem" }}>
            Manage all critical disaster relief resources with precision and efficiency
          </span>
        </div>
      </div>

      {/* Main Row */}
      <div style={{
        display: "flex", 
        justifyContent: "center", 
        flexWrap: "wrap", 
        gap: "28px", 
        marginBottom: "50px",
        position: "relative",
        zIndex: 2
      }}>
        <CardComponent 
          style={bigCard}
          gradient="linear-gradient(135deg, rgba(255, 107, 107, 0.05) 0%, rgba(255, 107, 107, 0.1) 100%)"
          onClick={() => window.location.href = "/create-disaster"}
        >
          <div style={{ ...iconStyle, color: "#ee5a52" }}>🌋</div>
          <h3 style={{ 
            fontWeight: "700", 
            fontSize: "1.6rem",
            color: "#263238",
            marginBottom: "16px",
            letterSpacing: "0.5px"
          }}>
            Post Disaster
          </h3>
          <p style={{ 
            color: "#546e7a", 
            fontSize: "16px",
            lineHeight: "1.6",
            marginBottom: "8px"
          }}>
            Add and share information about a new disaster event with real-time updates.
          </p>
          <AnimatedButton to="/create-disaster" variant="danger" size="lg">
            Post Disaster
          </AnimatedButton>
        </CardComponent>

        <CardComponent 
          style={bigCard}
          gradient="linear-gradient(135deg, rgba(32, 147, 255, 0.05) 0%, rgba(32, 147, 255, 0.1) 100%)"
          onClick={() => window.location.href = "/admin/current-disasters"}
        >
          <div style={{ ...iconStyle, color: "#1976d2" }}>🌊</div>
          <h3 style={{ 
            fontWeight: "700", 
            fontSize: "1.6rem",
            color: "#263238",
            marginBottom: "16px",
            letterSpacing: "0.5px"
          }}>
            Current Disasters
          </h3>
          <p style={{ 
            color: "#546e7a", 
            fontSize: "16px",
            lineHeight: "1.6",
            marginBottom: "8px"
          }}>
            View and manage all active disaster situations in your region.
          </p>
          <AnimatedButton to="/admin/current-disasters" variant="primary" size="lg">
            View Disasters
          </AnimatedButton>
        </CardComponent>
      </div>

      {/* Secondary Row */}
      <div style={{
        display: "flex", 
        justifyContent: "center", 
        flexWrap: "wrap", 
        gap: "24px", 
        marginBottom: "50px",
        position: "relative",
        zIndex: 2
      }}>
        <CardComponent 
          style={medCard}
          gradient="linear-gradient(135deg, rgba(255, 107, 107, 0.04) 0%, rgba(255, 107, 107, 0.08) 100%)"
          onClick={() => window.location.href = "/incidents"}
        >
          <div style={{ ...iconStyle, color: "#ee5a52" }}>🚨</div>
          <h4 style={{ 
            fontWeight: "650", 
            fontSize: "1.4rem",
            color: "#263238",
            marginBottom: "12px",
            letterSpacing: "0.3px"
          }}>
            Incidents
          </h4>
          <p style={{ 
            fontSize: "15px",
            color: "#546e7a",
            lineHeight: "1.5",
            marginBottom: "8px"
          }}>
            Review and manage all incident reports efficiently.
          </p>
          <AnimatedButton to="/incidents" variant="outline-danger" size="sm">
            Manage Incidents
          </AnimatedButton>
        </CardComponent>

        <CardComponent 
          style={medCard}
          gradient="linear-gradient(135deg, rgba(76, 175, 80, 0.04) 0%, rgba(76, 175, 80, 0.08) 100%)"
          onClick={() => window.location.href = "/shelters"}
        >
          <div style={{ ...iconStyle, color: "#388e3c" }}>🏚️</div>
          <h4 style={{ 
            fontWeight: "650", 
            fontSize: "1.4rem",
            color: "#263238",
            marginBottom: "12px",
            letterSpacing: "0.3px"
          }}>
            Shelters
          </h4>
          <p style={{ 
            fontSize: "15px",
            color: "#546e7a",
            lineHeight: "1.5",
            marginBottom: "8px"
          }}>
            View and update shelter information and capacity.
          </p>
          <AnimatedButton to="/shelters" variant="success" size="sm">
            View Shelters
          </AnimatedButton>
        </CardComponent>
      </div>

      {/* Utility Row */}
      <div style={{
        display: "flex", 
        justifyContent: "center", 
        flexWrap: "wrap", 
        gap: "20px",
        position: "relative",
        zIndex: 2
      }}>
        <CardComponent 
          style={smallCard}
          gradient="linear-gradient(135deg, rgba(120, 144, 156, 0.04) 0%, rgba(120, 144, 156, 0.08) 100%)"
          onClick={() => window.location.href = "/admin/emergency-contacts"}
        >
          <div style={{ ...iconStyle, color: "#546e7a", fontSize: "3.2rem" }}>☎️</div>
          <div style={{ 
            fontSize: "17px", 
            fontWeight: "650",
            color: "#263238",
            marginBottom: "12px",
            letterSpacing: "0.2px"
          }}>
            Emergency Numbers
          </div>
          <AnimatedButton to="/admin/emergency-contacts" variant="secondary" size="sm">
            Edit Contacts
          </AnimatedButton>
        </CardComponent>

        <CardComponent 
          style={smallCard}
          gradient="linear-gradient(135deg, rgba(41, 182, 246, 0.04) 0%, rgba(41, 182, 246, 0.08) 100%)"
          onClick={() => window.location.href = "/volunteers"}
        >
          <div style={{ ...iconStyle, color: "#0288d1", fontSize: "3.2rem" }}>🧑‍🤝‍🧑</div>
          <div style={{ 
            fontSize: "17px", 
            fontWeight: "650",
            color: "#263238",
            marginBottom: "12px",
            letterSpacing: "0.2px"
          }}>
            Volunteers
          </div>
          <AnimatedButton to="/volunteers" variant="info" size="sm">
            Volunteers
          </AnimatedButton>
        </CardComponent>

        <CardComponent 
          style={smallCard}
          gradient="linear-gradient(135deg, rgba(32, 147, 255, 0.04) 0%, rgba(32, 147, 255, 0.08) 100%)"
          onClick={() => window.location.href = "/admins"}
        >
          <div style={{ ...iconStyle, color: "#1976d2", fontSize: "3.2rem" }}>👤</div>
          <div style={{ 
            fontSize: "17px", 
            fontWeight: "650",
            color: "#263238",
            marginBottom: "12px",
            letterSpacing: "0.2px"
          }}>
            Users & Admins
          </div>
          <AnimatedButton to="/admins" variant="outline-primary" size="sm">
            Manage Users
          </AnimatedButton>
        </CardComponent>
      </div>
    </div>
  );
}