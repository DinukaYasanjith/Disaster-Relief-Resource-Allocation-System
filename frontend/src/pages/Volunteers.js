import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../api/api';

function Volunteers() {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filter and search states
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('username');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    api.get('/users/volunteers')
      .then(res => {
        setVolunteers(res.data);
        setError('');
      })
      .catch(() => setError('Failed to load volunteers'))
      .finally(() => setLoading(false));
  }, []);

  // Filter and sort volunteers
  const filteredAndSortedVolunteers = useMemo(() => {
    let filtered = volunteers.filter(volunteer =>
      volunteer.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      volunteer.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) => {
      const aValue = a[sortBy].toLowerCase();
      const bValue = b[sortBy].toLowerCase();
      
      if (sortOrder === 'asc') {
        return aValue.localeCompare(bValue);
      } else {
        return bValue.localeCompare(aValue);
      }
    });

    return filtered;
  }, [volunteers, searchTerm, sortBy, sortOrder]);

  // Export functions
  const exportToCSV = () => {
    const headers = ['Username', 'Email'];
    const csvContent = [
      headers.join(','),
      ...filteredAndSortedVolunteers.map(v => `"${v.username}","${v.email}"`)
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `volunteers_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToJSON = () => {
    const exportData = filteredAndSortedVolunteers.map(v => ({
      username: v.username,
      email: v.email
    }));
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `volunteers_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSortBy('username');
    setSortOrder('asc');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f8ff 0%, #e3f2fd 50%, #e1f5fe 100%)',
      padding: '40px 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{
        maxWidth: '1000px',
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
            🧑‍🤝‍🧑 Volunteer Network
          </h1>
          <p style={{
            fontSize: '1.2rem',
            color: '#546e7a',
            fontWeight: '400'
          }}>
            Connect with registered volunteers for emergency response
          </p>
        </div>

        {/* Search and Filter Controls */}
        {!loading && !error && volunteers.length > 0 && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '32px',
            boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
            border: '1px solid rgba(32, 147, 255, 0.15)',
            marginBottom: '40px'
          }}>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px'
            }}>
              {/* Search Bar */}
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="🔍 Search volunteers by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '16px 20px',
                    fontSize: '1.1rem',
                    border: '2px solid rgba(32, 147, 255, 0.2)',
                    borderRadius: '16px',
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
                    <span style={{ color: '#546e7a', fontWeight: '600', fontSize: '0.95rem' }}>
                      Sort by:
                    </span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '2px solid rgba(32, 147, 255, 0.2)',
                        background: 'rgba(32, 147, 255, 0.05)',
                        color: '#263238',
                        fontSize: '0.95rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        outline: 'none'
                      }}
                    >
                      <option value="username">Name</option>
                      <option value="email">Email</option>
                    </select>
                  </div>

                  {/* Sort Order */}
                  <button
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: '2px solid rgba(32, 147, 255, 0.2)',
                      background: 'rgba(32, 147, 255, 0.1)',
                      color: '#1565c0',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      outline: 'none',
                      transition: 'all 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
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

                  {/* Clear Filters */}
                  {(searchTerm || sortBy !== 'username' || sortOrder !== 'asc') && (
                    <button
                      onClick={clearFilters}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        border: '2px solid rgba(244, 67, 54, 0.2)',
                        background: 'rgba(244, 67, 54, 0.1)',
                        color: '#c62828',
                        fontSize: '0.95rem',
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
                  gap: '12px',
                  alignItems: 'center'
                }}>
                  <span style={{ color: '#546e7a', fontWeight: '600', fontSize: '0.95rem' }}>
                    Export:
                  </span>
                  <button
                    onClick={exportToCSV}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: '2px solid rgba(76, 175, 80, 0.2)',
                      background: 'rgba(76, 175, 80, 0.1)',
                      color: '#2e7d32',
                      fontSize: '0.95rem',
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
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: '2px solid rgba(255, 152, 0, 0.2)',
                      background: 'rgba(255, 152, 0, 0.1)',
                      color: '#ef6c00',
                      fontSize: '0.95rem',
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
                padding: '12px 0',
                fontSize: '1rem',
                color: '#546e7a',
                fontWeight: '600',
                borderTop: '1px solid rgba(32, 147, 255, 0.1)'
              }}>
                {searchTerm ? (
                  <>
                    Showing {filteredAndSortedVolunteers.length} of {volunteers.length} volunteers
                    {filteredAndSortedVolunteers.length !== volunteers.length && (
                      <span style={{ color: '#1565c0', marginLeft: '8px' }}>
                        (filtered by "{searchTerm}")
                      </span>
                    )}
                  </>
                ) : (
                  <>Showing all {volunteers.length} volunteers</>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div style={{
            backgroundColor: '#ffebee',
            color: '#c62828',
            border: '2px solid #f44336',
            padding: '16px 20px',
            borderRadius: '12px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            fontWeight: '600'
          }}>
            <span style={{marginRight: '8px'}}>⚠️</span>
            {error}
          </div>
        )}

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
            Loading volunteers...
          </div>
        )}

        {/* No Volunteers Alert */}
        {!loading && !error && volunteers.length === 0 && (
          <div style={{
            backgroundColor: 'rgba(32, 147, 255, 0.1)',
            color: '#1565c0',
            border: '2px solid rgba(32, 147, 255, 0.3)',
            padding: '40px 20px',
            borderRadius: '16px',
            textAlign: 'center',
            fontWeight: '600',
            fontSize: '1.1rem'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>👥</div>
            <span>No volunteers registered yet.</span>
          </div>
        )}

        {/* No Search Results */}
        {!loading && !error && volunteers.length > 0 && filteredAndSortedVolunteers.length === 0 && (
          <div style={{
            backgroundColor: 'rgba(255, 152, 0, 0.1)',
            color: '#ef6c00',
            border: '2px solid rgba(255, 152, 0, 0.3)',
            padding: '40px 20px',
            borderRadius: '16px',
            textAlign: 'center',
            fontWeight: '600',
            fontSize: '1.1rem'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
            <span>No volunteers found matching "{searchTerm}"</span>
            <br />
            <button
              onClick={() => setSearchTerm('')}
              style={{
                marginTop: '16px',
                padding: '8px 16px',
                borderRadius: '8px',
                border: '2px solid rgba(255, 152, 0, 0.3)',
                background: 'rgba(255, 152, 0, 0.1)',
                color: '#ef6c00',
                fontSize: '0.95rem',
                fontWeight: '600',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              Clear search
            </button>
          </div>
        )}

        {/* Volunteers Grid */}
        {!loading && !error && filteredAndSortedVolunteers.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
            gap: '24px'
          }}>
            {filteredAndSortedVolunteers.map((v) => (
              <div
                key={v._id}
                style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: '20px',
                  padding: '28px',
                  boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
                  border: '1px solid rgba(32, 147, 255, 0.15)',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 32px 64px rgba(32, 147, 255, 0.15), 0 16px 32px rgba(0, 0, 0, 0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)';
                }}
              >
                {/* Volunteer Avatar */}
                <div style={{
                  width: '80px',
                  height: '80px',
                  background: 'linear-gradient(135deg, #4fc3f7 0%, #29b6f6 100%)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem',
                  color: 'white',
                  margin: '0 auto 20px',
                  boxShadow: '0 8px 25px rgba(79, 195, 247, 0.3)'
                }}>
                  👤
                </div>

                {/* Volunteer Info */}
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <h3 style={{
                    fontSize: '1.4rem',
                    fontWeight: '700',
                    color: '#263238',
                    marginBottom: '8px',
                    letterSpacing: '0.3px'
                  }}>
                    {v.username}
                  </h3>
                  
                  <div style={{
                    background: 'linear-gradient(135deg, rgba(32, 147, 255, 0.08) 0%, rgba(32, 147, 255, 0.12) 100%)',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '0.95rem',
                    color: '#1565c0',
                    border: '1px solid rgba(32, 147, 255, 0.2)',
                    display: 'inline-block',
                    marginBottom: '20px'
                  }}>
                    📧 {v.email}
                  </div>

                  {/* Volunteer Status Badge */}
                  <div style={{
                    background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(76, 175, 80, 0.15) 100%)',
                    color: '#2e7d32',
                    padding: '6px 12px',
                    borderRadius: '16px',
                    fontSize: '0.85rem',
                    fontWeight: '600',
                    border: '1px solid rgba(76, 175, 80, 0.3)',
                    display: 'inline-block'
                  }}>
                    ✅ Active Volunteer
                  </div>
                </div>

                {/* Contact Button */}
                <a
                  href={`mailto:${v.email}?subject=Volunteer%20Request&body=Dear%20${encodeURIComponent(v.username)},%0A%0A`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: 'linear-gradient(135deg, #4fc3f7 0%, #29b6f6 100%)',
                    color: 'white',
                    textDecoration: 'none',
                    padding: '14px 24px',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: '0 4px 12px rgba(79, 195, 247, 0.3)',
                    display: 'block',
                    textAlign: 'center',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'linear-gradient(135deg, #29b6f6 0%, #1e88e5 100%)';
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(79, 195, 247, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'linear-gradient(135deg, #4fc3f7 0%, #29b6f6 100%)';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 12px rgba(79, 195, 247, 0.3)';
                  }}
                >
                  📨 Send Email
                </a>

                {/* Decorative Elements */}
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  width: '40px',
                  height: '40px',
                  background: 'linear-gradient(135deg, rgba(32, 147, 255, 0.1) 0%, rgba(32, 147, 255, 0.2) 100%)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.2rem'
                }}>
                  🤝
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Stats Section */}
        {!loading && !error && volunteers.length > 0 && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '32px',
            boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
            border: '1px solid rgba(32, 147, 255, 0.15)',
            marginTop: '40px',
            textAlign: 'center'
          }}>
            <h3 style={{
              fontSize: '1.5rem',
              fontWeight: '700',
              color: '#263238',
              marginBottom: '16px'
            }}>
              📊 Volunteer Statistics
            </h3>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '24px',
              flexWrap: 'wrap'
            }}>
              <div style={{
                background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(76, 175, 80, 0.15) 100%)',
                padding: '16px 24px',
                borderRadius: '16px',
                border: '1px solid rgba(76, 175, 80, 0.3)'
              }}>
                <div style={{
                  fontSize: '2rem',
                  fontWeight: '800',
                  color: '#2e7d32',
                  marginBottom: '4px'
                }}>
                  {volunteers.length}
                </div>
                <div style={{
                  fontSize: '0.9rem',
                  color: '#388e3c',
                  fontWeight: '600'
                }}>
                  Total Volunteers
                </div>
              </div>
              
              <div style={{
                background: 'linear-gradient(135deg, rgba(32, 147, 255, 0.1) 0%, rgba(32, 147, 255, 0.15) 100%)',
                padding: '16px 24px',
                borderRadius: '16px',
                border: '1px solid rgba(32, 147, 255, 0.3)'
              }}>
                <div style={{
                  fontSize: '2rem',
                  fontWeight: '800',
                  color: '#1565c0',
                  marginBottom: '4px'
                }}>
                  {filteredAndSortedVolunteers.length}
                </div>
                <div style={{
                  fontSize: '0.9rem',
                  color: '#1976d2',
                  fontWeight: '600'
                }}>
                  {searchTerm ? 'Filtered Results' : 'Active Members'}
                </div>
              </div>
            </div>
          </div>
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

export default Volunteers;