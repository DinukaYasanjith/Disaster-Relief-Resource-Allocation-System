import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';

function Admins() {
  const [admins, setAdmins] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter and search states for admins
  const [adminSearchTerm, setAdminSearchTerm] = useState('');
  const [adminSortBy, setAdminSortBy] = useState('username');
  const [adminSortOrder, setAdminSortOrder] = useState('asc');
  
  // Filter and search states for users
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [userSortBy, setUserSortBy] = useState('username');
  const [userSortOrder, setUserSortOrder] = useState('asc');
  const [userRoleFilter, setUserRoleFilter] = useState('all');

  useEffect(() => {
    Promise.all([
      fetch('http://localhost:5000/api/admins').then(res => res.json()),
      fetch('http://localhost:5000/api/users').then(res => res.json())
    ]).then(([adminsData, usersData]) => {
      setAdmins(adminsData);
      setUsers(usersData);
      setLoading(false);
    });
  }, []);

  const handleDeleteAdmin = async (id) => {
    if (!window.confirm('Are you sure you want to delete this admin?')) return;
    await fetch(`http://localhost:5000/api/admins/${id}`, { method: 'DELETE' });
    setAdmins(admins.filter(ad => ad._id !== id));
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    await fetch(`http://localhost:5000/api/users/${id}`, { method: 'DELETE' });
    setUsers(users.filter(u => u._id !== id));
  };

  // Filter and sort admins
  const filteredAndSortedAdmins = useMemo(() => {
    let filtered = admins.filter(admin =>
      admin.username.toLowerCase().includes(adminSearchTerm.toLowerCase()) ||
      admin.email.toLowerCase().includes(adminSearchTerm.toLowerCase()) ||
      admin.adminLevel.toString().includes(adminSearchTerm)
    );

    filtered.sort((a, b) => {
      let aValue, bValue;
      if (adminSortBy === 'adminLevel') {
        aValue = a[adminSortBy];
        bValue = b[adminSortBy];
      } else {
        aValue = a[adminSortBy].toLowerCase();
        bValue = b[adminSortBy].toLowerCase();
      }
      
      if (adminSortOrder === 'asc') {
        return adminSortBy === 'adminLevel' ? aValue - bValue : aValue.localeCompare(bValue);
      } else {
        return adminSortBy === 'adminLevel' ? bValue - aValue : bValue.localeCompare(aValue);
      }
    });

    return filtered;
  }, [admins, adminSearchTerm, adminSortBy, adminSortOrder]);

  // Filter and sort users
  const filteredAndSortedUsers = useMemo(() => {
    let filtered = users.filter(user => {
      const matchesSearch = user.username.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(userSearchTerm.toLowerCase());
      
      const matchesRole = userRoleFilter === 'all' || user.role === userRoleFilter;
      
      return matchesSearch && matchesRole;
    });

    filtered.sort((a, b) => {
      const aValue = a[userSortBy].toLowerCase();
      const bValue = b[userSortBy].toLowerCase();
      
      if (userSortOrder === 'asc') {
        return aValue.localeCompare(bValue);
      } else {
        return bValue.localeCompare(aValue);
      }
    });

    return filtered;
  }, [users, userSearchTerm, userSortBy, userSortOrder, userRoleFilter]);

  // Export functions for admins
  const exportAdminsToCSV = () => {
    const headers = ['Username', 'Email', 'Admin Level'];
    const csvContent = [
      headers.join(','),
      ...filteredAndSortedAdmins.map(a => `"${a.username}","${a.email}","${a.adminLevel}"`)
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `admins_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportAdminsToJSON = () => {
    const exportData = filteredAndSortedAdmins.map(a => ({
      username: a.username,
      email: a.email,
      adminLevel: a.adminLevel
    }));
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `admins_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  // Export functions for users
  const exportUsersToCSV = () => {
    const headers = ['Username', 'Email', 'Role'];
    const csvContent = [
      headers.join(','),
      ...filteredAndSortedUsers.map(u => `"${u.username}","${u.email}","${u.role}"`)
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportUsersToJSON = () => {
    const exportData = filteredAndSortedUsers.map(u => ({
      username: u.username,
      email: u.email,
      role: u.role
    }));
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `users_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  // Clear filters functions
  const clearAdminFilters = () => {
    setAdminSearchTerm('');
    setAdminSortBy('username');
    setAdminSortOrder('asc');
  };

  const clearUserFilters = () => {
    setUserSearchTerm('');
    setUserSortBy('username');
    setUserSortOrder('asc');
    setUserRoleFilter('all');
  };

  // Get unique roles for filter dropdown
  const uniqueRoles = [...new Set(users.map(u => u.role))];

  const getRoleColor = (role) => {
    const roleColors = {
      admin: { bg: 'rgba(255, 107, 107, 0.15)', border: '#ff6b6b', text: '#d32f2f' },
      user: { bg: 'rgba(32, 147, 255, 0.15)', border: '#2093ff', text: '#1565c0' },
      volunteer: { bg: 'rgba(76, 175, 80, 0.15)', border: '#4caf50', text: '#2e7d32' },
      moderator: { bg: 'rgba(156, 39, 176, 0.15)', border: '#9c27b0', text: '#7b1fa2' }
    };
    return roleColors[role] || roleColors.user;
  };

  const getRoleIcon = (role) => {
    const roleIcons = {
      admin: '👑',
      user: '👤',
      volunteer: '🤝',
      moderator: '🛡️'
    };
    return roleIcons[role] || '👤';
  };

  const roleBadge = (role) => {
    const roleColor = getRoleColor(role);
    return (
      <span style={{
        background: roleColor.bg,
        color: roleColor.text,
        border: `1px solid ${roleColor.border}`,
        padding: '6px 12px',
        borderRadius: '16px',
        fontSize: '0.85rem',
        fontWeight: '600',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}>
        <span>{getRoleIcon(role)}</span>
        {role}
      </span>
    );
  };

  const FilterControls = ({ 
    searchTerm, 
    setSearchTerm, 
    sortBy, 
    setSortBy, 
    sortOrder, 
    setSortOrder, 
    clearFilters, 
    exportToCSV, 
    exportToJSON,
    isAdmin = false,
    roleFilter = null,
    setRoleFilter = null,
    uniqueRoles = []
  }) => (
    <div style={{
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRadius: '16px',
      padding: '24px',
      boxShadow: '0 8px 25px rgba(32, 147, 255, 0.08)',
      border: '1px solid rgba(32, 147, 255, 0.15)',
      marginBottom: '24px'
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}>
        {/* Search Bar */}
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            placeholder={`🔍 Search ${isAdmin ? 'administrators' : 'users'} by name, email${isAdmin ? ', or level' : ', or role'}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '14px 18px',
              fontSize: '1rem',
              border: '2px solid rgba(32, 147, 255, 0.2)',
              borderRadius: '12px',
              background: 'rgba(32, 147, 255, 0.05)',
              color: '#263238',
              outline: 'none',
              transition: 'all 0.3s ease',
              boxSizing: 'border-box'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#2093ff';
              e.target.style.background = 'rgba(32, 147, 255, 0.08)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)';
              e.target.style.background = 'rgba(32, 147, 255, 0.05)';
            }}
          />
        </div>

        {/* Filter Controls */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            alignItems: 'center'
          }}>
            {/* Sort By */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: '#546e7a', fontWeight: '600', fontSize: '0.9rem' }}>
                Sort by:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  padding: '6px 10px',
                  borderRadius: '6px',
                  border: '2px solid rgba(32, 147, 255, 0.2)',
                  background: 'rgba(32, 147, 255, 0.05)',
                  color: '#263238',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="username">Name</option>
                <option value="email">Email</option>
                {isAdmin && <option value="adminLevel">Level</option>}
                {!isAdmin && <option value="role">Role</option>}
              </select>
            </div>

            {/* Sort Order */}
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '2px solid rgba(32, 147, 255, 0.2)',
                background: 'rgba(32, 147, 255, 0.1)',
                color: '#1565c0',
                fontSize: '0.9rem',
                fontWeight: '600',
                cursor: 'pointer',
                outline: 'none',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(32, 147, 255, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(32, 147, 255, 0.1)';
              }}
            >
              {sortOrder === 'asc' ? '↑' : '↓'} {sortOrder === 'asc' ? 'A-Z' : 'Z-A'}
            </button>

            {/* Role Filter (only for users) */}
            {!isAdmin && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: '#546e7a', fontWeight: '600', fontSize: '0.9rem' }}>
                  Role:
                </span>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: '2px solid rgba(32, 147, 255, 0.2)',
                    background: 'rgba(32, 147, 255, 0.05)',
                    color: '#263238',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    outline: 'none'
                  }}
                >
                  <option value="all">All Roles</option>
                  {uniqueRoles.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Clear Filters */}
            {(searchTerm || sortBy !== 'username' || sortOrder !== 'asc' || (!isAdmin && roleFilter !== 'all')) && (
              <button
                onClick={clearFilters}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '2px solid rgba(244, 67, 54, 0.2)',
                  background: 'rgba(244, 67, 54, 0.1)',
                  color: '#c62828',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  outline: 'none',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(244, 67, 54, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(244, 67, 54, 0.1)';
                }}
              >
                🗑️ Clear
              </button>
            )}
          </div>

          {/* Export Options */}
          <div style={{
            display: 'flex',
            gap: '10px',
            alignItems: 'center'
          }}>
            <span style={{ color: '#546e7a', fontWeight: '600', fontSize: '0.9rem' }}>
              Export:
            </span>
            <button
              onClick={exportToCSV}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '2px solid rgba(76, 175, 80, 0.2)',
                background: 'rgba(76, 175, 80, 0.1)',
                color: '#2e7d32',
                fontSize: '0.9rem',
                fontWeight: '600',
                cursor: 'pointer',
                outline: 'none',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(76, 175, 80, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(76, 175, 80, 0.1)';
              }}
            >
              📊 CSV
            </button>
            <button
              onClick={exportToJSON}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '2px solid rgba(255, 152, 0, 0.2)',
                background: 'rgba(255, 152, 0, 0.1)',
                color: '#ef6c00',
                fontSize: '0.9rem',
                fontWeight: '600',
                cursor: 'pointer',
                outline: 'none',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 152, 0, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 152, 0, 0.1)';
              }}
            >
              📄 JSON
            </button>
          </div>
        </div>

        {/* Results Count */}
        <div style={{
          padding: '8px 0',
          fontSize: '0.95rem',
          color: '#546e7a',
          fontWeight: '600',
          borderTop: '1px solid rgba(32, 147, 255, 0.1)'
        }}>
          {searchTerm || (!isAdmin && roleFilter !== 'all') ? (
            <>
              Showing {isAdmin ? filteredAndSortedAdmins.length : filteredAndSortedUsers.length} of {isAdmin ? admins.length : users.length} {isAdmin ? 'administrators' : 'users'}
              {(isAdmin ? filteredAndSortedAdmins.length !== admins.length : filteredAndSortedUsers.length !== users.length) && (
                <span style={{ color: '#1565c0', marginLeft: '8px' }}>
                  (filtered)
                </span>
              )}
            </>
          ) : (
            <>Showing all {isAdmin ? admins.length : users.length} {isAdmin ? 'administrators' : 'users'}</>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f8ff 0%, #e3f2fd 50%, #e1f5fe 100%)',
      padding: '40px 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '50px'
        }}>
          <h1 style={{
            fontSize: '3rem',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #1565c0 0%, #2093ff 50%, #42a5f5 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '16px',
            letterSpacing: '-0.5px'
          }}>
            🏛️ System Administration
          </h1>
          <p style={{
            fontSize: '1.2rem',
            color: '#546e7a',
            fontWeight: '400'
          }}>
            Manage administrators and system users
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{
            textAlign: 'center',
            fontSize: '1.2rem',
            color: '#546e7a',
            padding: '60px',
            background: 'rgba(255, 255, 255, 0.8)',
            borderRadius: '16px',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              display: 'inline-block',
              width: '32px',
              height: '32px',
              border: '4px solid rgba(32, 147, 255, 0.3)',
              borderTop: '4px solid #2093ff',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginRight: '16px'
            }}></div>
            Loading system data...
          </div>
        )}

        {!loading && (
          <>
            {/* Admin Section */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(20px)',
              borderRadius: '20px',
              boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
              border: '1px solid rgba(32, 147, 255, 0.15)',
              overflow: 'hidden',
              marginBottom: '40px'
            }}>
              {/* Admin Header */}
              <div style={{
                background: 'linear-gradient(135deg, #263238 0%, #37474f 100%)',
                color: 'white',
                padding: '24px 32px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px'
              }}>
                <h2 style={{
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  margin: 0,
                  letterSpacing: '0.3px'
                }}>
                  🧑‍💼 System Administrators
                </h2>
                <Link
                  to="/create-admin"
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    textDecoration: 'none',
                    padding: '10px 20px',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                    e.target.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  ➕ Add Admin
                </Link>
              </div>

              {/* Admin Filters */}
              <div style={{ padding: '24px 32px 0' }}>
                <FilterControls
                  searchTerm={adminSearchTerm}
                  setSearchTerm={setAdminSearchTerm}
                  sortBy={adminSortBy}
                  setSortBy={setAdminSortBy}
                  sortOrder={adminSortOrder}
                  setSortOrder={setAdminSortOrder}
                  clearFilters={clearAdminFilters}
                  exportToCSV={exportAdminsToCSV}
                  exportToJSON={exportAdminsToJSON}
                  isAdmin={true}
                />
              </div>

              {/* Admin Table */}
              <div style={{ overflowX: 'auto' }}>
                {filteredAndSortedAdmins.length === 0 && adminSearchTerm ? (
                  <div style={{
                    padding: '40px',
                    textAlign: 'center',
                    color: '#546e7a',
                    fontSize: '1.1rem'
                  }}>
                    <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
                    No administrators found matching "{adminSearchTerm}"
                  </div>
                ) : (
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '15px'
                  }}>
                    <thead>
                      <tr style={{
                        background: 'linear-gradient(135deg, rgba(38, 50, 56, 0.1) 0%, rgba(38, 50, 56, 0.15) 100%)'
                      }}>
                        {['👤 Username', '📧 Email', '📊 Admin Level', '⚙️ Actions'].map((header, index) => (
                          <th key={index} style={{
                            padding: '20px',
                            fontWeight: '700',
                            color: '#263238',
                            textAlign: 'left',
                            borderBottom: '2px solid rgba(38, 50, 56, 0.2)',
                            fontSize: '16px'
                          }}>
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAndSortedAdmins.map(a => (
                        <tr 
                          key={a._id}
                          style={{
                            borderBottom: '1px solid rgba(38, 50, 56, 0.1)',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(38, 50, 56, 0.04)';
                            e.currentTarget.style.transform = 'scale(1.01)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.transform = 'scale(1)';
                          }}
                        >
                          <td style={{ padding: '18px', verticalAlign: 'middle' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{
                                width: '40px',
                                height: '40px',
                                background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.2rem',
                                color: 'white'
                              }}>
                                👑
                              </div>
                              <span style={{ fontWeight: '600', color: '#263238' }}>{a.username}</span>
                            </div>
                          </td>
                          <td style={{ padding: '18px', verticalAlign: 'middle', color: '#546e7a' }}>
                            {a.email}
                          </td>
                          <td style={{ padding: '18px', verticalAlign: 'middle' }}>
                            <span style={{
                              background: 'linear-gradient(135deg, rgba(32, 147, 255, 0.1) 0%, rgba(32, 147, 255, 0.15) 100%)',
                              color: '#1565c0',
                              padding: '6px 12px',
                              borderRadius: '16px',
                              fontSize: '0.85rem',
                              fontWeight: '600',
                              border: '1px solid rgba(32, 147, 255, 0.3)'
                            }}>
                              Level {a.adminLevel}
                            </span>
                          </td>
                          <td style={{ padding: '18px', verticalAlign: 'middle' }}>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <Link
                                to={`/edit-admin/${a._id}`}
                                style={{
                                  background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                                  color: 'white',
                                  textDecoration: 'none',
                                  padding: '8px 14px',
                                  borderRadius: '8px',
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.transform = 'translateY(-1px)';
                                  e.target.style.boxShadow = '0 4px 12px rgba(255, 152, 0, 0.3)';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.transform = 'translateY(0)';
                                  e.target.style.boxShadow = 'none';
                                }}
                              >
                                ✏️ Edit
                              </Link>
                              <button
                                onClick={() => handleDeleteAdmin(a._id)}
                                style={{
                                  background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
                                  color: 'white',
                                  border: 'none',
                                  padding: '8px 14px',
                                  borderRadius: '8px',
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  cursor: 'pointer',
                                  transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.transform = 'translateY(-1px)';
                                  e.target.style.boxShadow = '0 4px 12px rgba(255, 107, 107, 0.3)';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.transform = 'translateY(0)';
                                  e.target.style.boxShadow = 'none';
                                }}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* User Section */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(20px)',
              borderRadius: '20px',
              boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
              border: '1px solid rgba(32, 147, 255, 0.15)',
              overflow: 'hidden'
            }}>
              {/* User Header */}
              <div style={{
                background: 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)',
                color: 'white',
                padding: '24px 32px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px'
              }}>
                <h2 style={{
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  margin: 0,
                  letterSpacing: '0.3px'
                }}>
                  👥 System Users
                </h2>
                <Link
                  to="/create-user"
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    textDecoration: 'none',
                    padding: '10px 20px',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                    e.target.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  ➕ Add User
                </Link>
              </div>

              {/* User Filters */}
              <div style={{ padding: '24px 32px 0' }}>
                <FilterControls
                  searchTerm={userSearchTerm}
                  setSearchTerm={setUserSearchTerm}
                  sortBy={userSortBy}
                  setSortBy={setUserSortBy}
                  sortOrder={userSortOrder}
                  setSortOrder={setUserSortOrder}
                  clearFilters={clearUserFilters}
                  exportToCSV={exportUsersToCSV}
                  exportToJSON={exportUsersToJSON}
                  isAdmin={false}
                  roleFilter={userRoleFilter}
                  setRoleFilter={setUserRoleFilter}
                  uniqueRoles={uniqueRoles}
                />
              </div>

              {/* User Table */}
              <div style={{ overflowX: 'auto' }}>
                {filteredAndSortedUsers.length === 0 && (userSearchTerm || userRoleFilter !== 'all') ? (
                  <div style={{
                    padding: '40px',
                    textAlign: 'center',
                    color: '#546e7a',
                    fontSize: '1.1rem'
                  }}>
                    <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
                    No users found matching current filters
                  </div>
                ) : (
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '15px'
                  }}>
                    <thead>
                      <tr style={{
                        background: 'linear-gradient(135deg, rgba(32, 147, 255, 0.1) 0%, rgba(32, 147, 255, 0.15) 100%)'
                      }}>
                        {['👤 Username', '📧 Email', '🎖️ Role', '⚙️ Actions'].map((header, index) => (
                          <th key={index} style={{
                            padding: '20px',
                            fontWeight: '700',
                            color: '#1565c0',
                            textAlign: 'left',
                            borderBottom: '2px solid rgba(32, 147, 255, 0.2)',
                            fontSize: '16px'
                          }}>
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAndSortedUsers.map(u => (
                        <tr 
                          key={u._id}
                          style={{
                            borderBottom: '1px solid rgba(32, 147, 255, 0.1)',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(32, 147, 255, 0.04)';
                            e.currentTarget.style.transform = 'scale(1.01)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.transform = 'scale(1)';
                          }}
                        >
                          <td style={{ padding: '18px', verticalAlign: 'middle' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{
                                width: '40px',
                                height: '40px',
                                background: `linear-gradient(135deg, ${getRoleColor(u.role).border} 0%, ${getRoleColor(u.role).text} 100%)`,
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.2rem',
                                color: 'white'
                              }}>
                                {getRoleIcon(u.role)}
                              </div>
                              <span style={{ fontWeight: '600', color: '#263238' }}>{u.username}</span>
                            </div>
                          </td>
                          <td style={{ padding: '18px', verticalAlign: 'middle', color: '#546e7a' }}>
                            {u.email}
                          </td>
                          <td style={{ padding: '18px', verticalAlign: 'middle' }}>
                            {roleBadge(u.role)}
                          </td>
                          <td style={{ padding: '18px', verticalAlign: 'middle' }}>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <Link
                                to={`/edit-user/${u._id}`}
                                style={{
                                  background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                                  color: 'white',
                                  textDecoration: 'none',
                                  padding: '8px 14px',
                                  borderRadius: '8px',
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.transform = 'translateY(-1px)';
                                  e.target.style.boxShadow = '0 4px 12px rgba(255, 152, 0, 0.3)';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.transform = 'translateY(0)';
                                  e.target.style.boxShadow = 'none';
                                }}
                              >
                                ✏️ Edit
                              </Link>
                              <button
                                onClick={() => handleDeleteUser(u._id)}
                                style={{
                                  background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
                                  color: 'white',
                                  border: 'none',
                                  padding: '8px 14px',
                                  borderRadius: '8px',
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  cursor: 'pointer',
                                  transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.transform = 'translateY(-1px)';
                                  e.target.style.boxShadow = '0 4px 12px rgba(255, 107, 107, 0.3)';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.transform = 'translateY(0)';
                                  e.target.style.boxShadow = 'none';
                                }}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Statistics Summary */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '24px',
              marginTop: '40px'
            }}>
              <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 20px 40px rgba(255, 107, 107, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
                border: '1px solid rgba(255, 107, 107, 0.15)',
                textAlign: 'center'
              }}>
                <div style={{
                  fontSize: '2.5rem',
                  fontWeight: '800',
                  color: '#d32f2f',
                  marginBottom: '8px'
                }}>
                  {filteredAndSortedAdmins.length}
                </div>
                <div style={{
                  fontSize: '1.1rem',
                  color: '#f44336',
                  fontWeight: '600'
                }}>
                  👑 {adminSearchTerm ? 'Filtered' : 'Total'} Administrators
                </div>
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
                border: '1px solid rgba(32, 147, 255, 0.15)',
                textAlign: 'center'
              }}>
                <div style={{
                  fontSize: '2.5rem',
                  fontWeight: '800',
                  color: '#1565c0',
                  marginBottom: '8px'
                }}>
                  {filteredAndSortedUsers.length}
                </div>
                <div style={{
                  fontSize: '1.1rem',
                  color: '#1976d2',
                  fontWeight: '600'
                }}>
                  👥 {(userSearchTerm || userRoleFilter !== 'all') ? 'Filtered' : 'Total'} Users
                </div>
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 20px 40px rgba(76, 175, 80, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
                border: '1px solid rgba(76, 175, 80, 0.15)',
                textAlign: 'center'
              }}>
                <div style={{
                  fontSize: '2.5rem',
                  fontWeight: '800',
                  color: '#2e7d32',
                  marginBottom: '8px'
                }}>
                  {filteredAndSortedUsers.filter(u => u.role === 'volunteer').length}
                </div>
                <div style={{
                  fontSize: '1.1rem',
                  color: '#388e3c',
                  fontWeight: '600'
                }}>
                  🤝 Active Volunteers
                </div>
              </div>
            </div>
          </>
        )}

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

export default Admins;