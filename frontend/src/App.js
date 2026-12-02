import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Components
import Navbar from './components/Header';
import Footer from './components/Footer';

// Public/User Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import JoinVolunteer from './pages/JoinVolunteer';
import ReportIncident from './pages/ReportIncident';
import EmergencyContactsUser from './pages/EmergencyContactsUser';
import FindShelters from './pages/FindShelters';
import CurrentDisastersUser from './pages/CurrentDisastersUser';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import Admins from './pages/Admins';
import EmergencyContacts from './pages/EmergencyContacts';
import Incidents from './pages/Incidents';
import CreateUser from './pages/CreateUser';
import EditUser from './pages/EditUser';
import CreateAdmin from './pages/CreateAdmin';
import EditAdmin from './pages/EditAdmin';
import CreateShelter from './pages/CreateShelter';
import Shelters from './pages/Shelters';
import CreateDisaster from './pages/CreateDisaster';
import CurrentDisasters from './pages/CurrentDisasters';
import Volunteers from './pages/Volunteers';
import Users from './pages/Users'; // ✅ ✅ ✅ Import added

// User Dashboard
import UserDashboard from './pages/UserDashboard';

// Private Route wrapper
const PrivateRoute = ({ children, role, allowedRoles }) => {
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  const [role, setRole] = useState(() => localStorage.getItem('role') || null);

  useEffect(() => {
    if (role) {
      localStorage.setItem('role', role);
    } else {
      localStorage.removeItem('role');
    }
  }, [role]);

  return (
    <div className="app-content" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <BrowserRouter>
        <Navbar role={role} setRole={setRole} />
        <div style={{ flex: "1 0 auto" }}>
          <Routes>

            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login setRole={setRole} />} />
            <Route path="/register" element={<Register setRole={setRole} />} />
            <Route path="/find-shelters" element={<FindShelters />} />
            <Route path="/emergency-contacts" element={<EmergencyContactsUser />} />
            <Route path="/current-disasters" element={<CurrentDisastersUser />} />

            {/* User Dashboard and Actions */}
            <Route path="/user-dashboard" element={
              <PrivateRoute role={role} allowedRoles={["user", "volunteer"]}>
                <UserDashboard />
              </PrivateRoute>
            } />
            <Route path="/join-volunteer" element={
              <PrivateRoute role={role} allowedRoles={["user", "volunteer"]}>
                <JoinVolunteer />
              </PrivateRoute>
            } />
            <Route path="/report-incident" element={
              <PrivateRoute role={role} allowedRoles={["user", "volunteer"]}>
                <ReportIncident />
              </PrivateRoute>
            } />

            {/* Admin Dashboard and Pages */}
            <Route path="/admin-dashboard" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <AdminDashboard />
              </PrivateRoute>
            } />
            <Route path="/admins" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <Admins />
              </PrivateRoute>
            } />
            <Route path="/admin/emergency-contacts" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <EmergencyContacts />
              </PrivateRoute>
            } />
            <Route path="/incidents" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <Incidents />
              </PrivateRoute>
            } />
            <Route path="/create-user" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <CreateUser />
              </PrivateRoute>
            } />
            <Route path="/edit-user/:id" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <EditUser />
              </PrivateRoute>
            } />
            <Route path="/create-admin" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <CreateAdmin />
              </PrivateRoute>
            } />
            <Route path="/edit-admin/:id" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <EditAdmin />
              </PrivateRoute>
            } />
            <Route path="/create-shelter" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <CreateShelter />
              </PrivateRoute>
            } />
            <Route path="/shelters" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <Shelters />
              </PrivateRoute>
            } />
            <Route path="/create-disaster" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <CreateDisaster />
              </PrivateRoute>
            } />
            <Route path="/admin/current-disasters" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <CurrentDisasters />
              </PrivateRoute>
            } />
            <Route path="/volunteers" element={
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <Volunteers />
              </PrivateRoute>
            } />
            <Route path="/users" element={   // ✅ ✅ ✅ NEW ROUTE
              <PrivateRoute role={role} allowedRoles={["admin"]}>
                <Users />
              </PrivateRoute>
            } />

            {/* Catch-All */}
            <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
        </div>
        <Footer />
      </BrowserRouter>
    </div>
  );
}

export default App;
