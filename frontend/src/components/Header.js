// src/components/Navbar.js
import React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

function Navbar({ role, setRole }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('role');
    setRole(null);
    navigate('/login');
  };

  // Only show main links if NOT on home page and user is logged in
  const showMainLinks = role && location.pathname !== '/';

  return (
    <nav className="navbar navbar-expand navbar-dark bg-dark mb-4 shadow-sm">
      <div className="container d-flex flex-wrap justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <Link className="navbar-brand fw-bold" to="/" style={{ marginRight: 10 }}>
            Disaster Relief
          </Link>
          {/* Home Page BUTTON */}
          <NavLink
            to="/"
            className="btn btn-success btn-sm"
            style={{
              fontWeight: 600,
              marginLeft: 8,
              letterSpacing: '.4px',
              padding: '4px 16px'
            }}
          >
            Home Page
          </NavLink>
        </div>
        <div className="d-flex align-items-center flex-wrap">
          {showMainLinks && (
            <>
              <NavLink className="nav-link d-inline px-2" to="/disasters">Disasters</NavLink>
              <NavLink className="nav-link d-inline px-2" to="/shelters">Shelters</NavLink>
              <NavLink className="nav-link d-inline px-2" to="/donations">Donations</NavLink>
              <NavLink className="nav-link d-inline px-2" to="/volunteers">Volunteers</NavLink>
              {role === 'admin' && (
                <>
                  <NavLink className="nav-link d-inline px-2" to="/admins">Admins</NavLink>
                  <NavLink className="nav-link d-inline px-2" to="/emergency-contacts">Emergency Numbers</NavLink>
                  <NavLink className="nav-link d-inline px-2" to="/incidents">Incidents</NavLink>
                  <NavLink className="nav-link d-inline px-2" to="/admin-dashboard">Dashboard</NavLink>
                </>
              )}
              {role === 'user' && (
                <>
                  <NavLink className="nav-link d-inline px-2" to="/report-incident">Report Incident</NavLink>
                  <NavLink className="nav-link d-inline px-2" to="/join-volunteer">Join as Volunteer</NavLink>
                  <NavLink className="nav-link d-inline px-2" to="/user-dashboard">Dashboard</NavLink>
                </>
              )}
            </>
          )}
          {/* Auth controls */}
          {role ? (
            <>
              <span
                className="badge bg-info text-dark mx-2"
                style={{ fontWeight: 'bold', fontSize: '1em', letterSpacing: '.5px' }}
                aria-label={`Logged in as ${role}`}
              >
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </span>
              <button
                type="button"
                className="btn btn-outline-light btn-sm ms-1"
                onClick={handleLogout}
                style={{ fontWeight: 'bold', letterSpacing: '.5px' }}
                aria-label="Logout"
              >
                Logout
              </button>
            </>
          ) : (
            // Show Login/Register only on home or if not logged in
            location.pathname === '/' && (
              <>
                <NavLink className="nav-link d-inline px-2" to="/login">Login</NavLink>
                <NavLink className="nav-link d-inline px-2" to="/register">Register</NavLink>
              </>
            )
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
