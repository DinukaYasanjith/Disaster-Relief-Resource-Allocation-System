import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../api/api';

function CurrentDisastersUser() {
  const [disasters, setDisasters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalImage, setModalImage] = useState(null);
  
  // Filter and search states
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [provinceFilter, setProvinceFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    fetchDisasters();
  }, []);

  const fetchDisasters = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/disasters');
      setDisasters(res.data.reverse());
    } catch (err) {
      setError('Failed to load disasters');
    }
    setLoading(false);
  };

  // Filter and sort disasters
  const filteredAndSortedDisasters = useMemo(() => {
    let filtered = disasters.filter(disaster => {
      const matchesSearch = disaster.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        disaster.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        disaster.province.toLowerCase().includes(searchTerm.toLowerCase()) ||
        disaster.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
        disaster.town.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (disaster.description && disaster.description.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesType = typeFilter === 'all' || disaster.type === typeFilter;
      const matchesProvince = provinceFilter === 'all' || disaster.province === provinceFilter;
      
      const matchesDateRange = (!dateFrom || disaster.date >= dateFrom) && 
                              (!dateTo || disaster.date <= dateTo);
      
      return matchesSearch && matchesType && matchesProvince && matchesDateRange;
    });

    filtered.sort((a, b) => {
      let aValue, bValue;
      
      if (sortBy === 'date') {
        aValue = new Date(a.date + ' ' + a.time);
        bValue = new Date(b.date + ' ' + b.time);
      } else {
        aValue = a[sortBy].toLowerCase();
        bValue = b[sortBy].toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return sortBy === 'date' ? aValue - bValue : aValue.localeCompare(bValue);
      } else {
        return sortBy === 'date' ? bValue - aValue : bValue.localeCompare(aValue);
      }
    });

    return filtered;
  }, [disasters, searchTerm, typeFilter, provinceFilter, sortBy, sortOrder, dateFrom, dateTo]);

  // Get unique values for filters
  const uniqueTypes = [...new Set(disasters.map(d => d.type))];
  const uniqueProvinces = [...new Set(disasters.map(d => d.province))];

  // Export functions
  const exportToCSV = () => {
    const headers = ['Title', 'Type', 'Province', 'District', 'Town', 'Date', 'Time', 'Description'];
    const csvContent = [
      headers.join(','),
      ...filteredAndSortedDisasters.map(d => 
        `"${d.title}","${d.type}","${d.province}","${d.district}","${d.town}","${d.date}","${d.time}","${d.description || ''}"`)
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `disasters_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToJSON = () => {
    const exportData = filteredAndSortedDisasters.map(d => ({
      title: d.title,
      type: d.type,
      province: d.province,
      district: d.district,
      town: d.town,
      date: d.date,
      time: d.time,
      description: d.description || ''
    }));
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `disasters_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
    setProvinceFilter('all');
    setSortBy('date');
    setSortOrder('desc');
    setDateFrom('');
    setDateTo('');
  };

  const getTypeIcon = (type) => {
    const icons = {
      flood: '🌊',
      landslide: '⛰️',
      cyclone: '🌀',
      earthquake: '🌍',
      fire: '🔥',
      drought: '🌵',
      other: '⚠️'
    };
    return icons[type] || icons.other;
  };

  const getTypeColor = (type) => {
    const colors = {
      flood: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
      landslide: 'linear-gradient(135deg, #a3a3a3 0%, #737373 100%)',
      cyclone: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      earthquake: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      fire: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      drought: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)',
      other: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)'
    };
    return colors[type] || colors.other;
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #87ceeb 0%, #add8e6 100%)',
      padding: '50px 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          
          .disaster-card {
            backdrop-filter: blur(20px);
            position: relative;
            overflow: hidden;
          }
          
          .disaster-card:hover {
            transform: translateY(-8px);
            box-shadow: 0 25px 50px rgba(135, 206, 235, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2);
            border-color: rgba(135, 206, 235, 0.7);
          }
          
          .disaster-card:before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.15) 50%, transparent 70%);
            transform: translateX(-100%);
            transition: transform 0.8s;
          }
          
          .disaster-card:hover:before {
            transform: translateX(100%);
          }
          
          .disaster-image:hover {
            transform: scale(1.1);
            border-color: rgba(135, 206, 235, 0.8);
            box-shadow: 0 12px 30px rgba(135, 206, 235, 0.4);
          }
          
          .type-badge:hover {
            transform: scale(1.05);
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
          }

          .filter-card {
            backdrop-filter: blur(20px);
            transition: all 0.3s ease;
          }
        `}
      </style>

      <div style={{
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '60px'
        }}>
          <h1 style={{
            fontSize: '3.5rem',
            fontWeight: '900',
            color: 'white',
            textShadow: '0 4px 8px rgba(0,0,0,0.2)',
            marginBottom: '20px',
            letterSpacing: '1px'
          }}>
            Current Disasters
          </h1>
          <p style={{
            fontSize: '1.3rem',
            color: 'rgba(255,255,255,0.9)',
            fontWeight: '500',
            letterSpacing: '0.5px',
            textShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            Stay informed about ongoing disaster situations
          </p>
        </div>

        {/* Search and Filter Controls */}
        <div className="filter-card" style={{
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 15px 35px rgba(135, 206, 235, 0.2)',
          border: '2px solid rgba(135, 206, 235, 0.3)',
          marginBottom: '40px'
        }}>
          {/* Top Row - Search and Export */}
          <div style={{
            display: 'flex',
            gap: '16px',
            alignItems: 'center',
            marginBottom: '20px',
            flexWrap: 'wrap'
          }}>
            {/* Search Bar */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <input
                type="text"
                placeholder="🔍 Search disasters (title, type, location, description...)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '14px 18px',
                  fontSize: '1rem',
                  border: '2px solid rgba(135, 206, 235, 0.3)',
                  borderRadius: '12px',
                  background: 'rgba(135, 206, 235, 0.1)',
                  color: '#1f2937',
                  outline: 'none',
                  transition: 'all 0.3s ease',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#87ceeb';
                  e.target.style.background = 'rgba(135, 206, 235, 0.15)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(135, 206, 235, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(135, 206, 235, 0.3)';
                  e.target.style.background = 'rgba(135, 206, 235, 0.1)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Export Buttons */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={exportToCSV}
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '12px 18px',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(16, 185, 129, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                }}
              >
                📊 Export CSV
              </button>
              
              <button
                onClick={exportToJSON}
                style={{
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '12px 18px',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(245, 158, 11, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(245, 158, 11, 0.3)';
                }}
              >
                📄 Export JSON
              </button>

              <button
                onClick={() => setShowFilters(!showFilters)}
                style={{
                  background: showFilters 
                    ? 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)'
                    : 'rgba(135, 206, 235, 0.2)',
                  color: showFilters ? 'white' : '#1565c0',
                  border: '2px solid rgba(135, 206, 235, 0.4)',
                  padding: '12px 18px',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: showFilters ? '0 4px 12px rgba(99, 102, 241, 0.3)' : '0 2px 8px rgba(135, 206, 235, 0.2)'
                }}
                onMouseEnter={(e) => {
                  if (!showFilters) {
                    e.target.style.background = 'rgba(135, 206, 235, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!showFilters) {
                    e.target.style.background = 'rgba(135, 206, 235, 0.2)';
                  }
                }}
              >
                🔧 {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
            </div>
          </div>

          {/* Expandable Filters */}
          {showFilters && (
            <div style={{
              borderTop: '1px solid rgba(135, 206, 235, 0.2)',
              paddingTop: '20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              animation: 'fadeIn 0.3s ease'
            }}>
              {/* Type Filter */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Disaster Type:
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '2px solid rgba(135, 206, 235, 0.3)',
                    background: 'rgba(135, 206, 235, 0.1)',
                    color: '#1f2937',
                    fontSize: '0.9rem',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="all">All Types</option>
                  {uniqueTypes.map(type => (
                    <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                  ))}
                </select>
              </div>

              {/* Province Filter */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Province:
                </label>
                <select
                  value={provinceFilter}
                  onChange={(e) => setProvinceFilter(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '2px solid rgba(135, 206, 235, 0.3)',
                    background: 'rgba(135, 206, 235, 0.1)',
                    color: '#1f2937',
                    fontSize: '0.9rem',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="all">All Provinces</option>
                  {uniqueProvinces.map(province => (
                    <option key={province} value={province}>{province}</option>
                  ))}
                </select>
              </div>

              {/* Date From */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Date From:
                </label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '2px solid rgba(135, 206, 235, 0.3)',
                    background: 'rgba(135, 206, 235, 0.1)',
                    color: '#1f2937',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Date To */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Date To:
                </label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '2px solid rgba(135, 206, 235, 0.3)',
                    background: 'rgba(135, 206, 235, 0.1)',
                    color: '#1f2937',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Sort By */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Sort By:
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '2px solid rgba(135, 206, 235, 0.3)',
                    background: 'rgba(135, 206, 235, 0.1)',
                    color: '#1f2937',
                    fontSize: '0.9rem',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="date">Date</option>
                  <option value="title">Title</option>
                  <option value="type">Type</option>
                  <option value="province">Province</option>
                </select>
              </div>

              {/* Sort Order */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Order:
                </label>
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '2px solid rgba(135, 206, 235, 0.3)',
                    background: 'rgba(135, 206, 235, 0.2)',
                    color: '#1565c0',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    outline: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'rgba(135, 206, 235, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(135, 206, 235, 0.2)';
                  }}
                >
                  {sortOrder === 'asc' ? '↑' : '↓'} {sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                </button>
              </div>
            </div>
          )}

          {/* Clear Filters and Results Count */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid rgba(135, 206, 235, 0.2)',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div style={{
              fontSize: '1rem',
              color: '#374151',
              fontWeight: '600'
            }}>
              📊 Showing {filteredAndSortedDisasters.length} of {disasters.length} disasters
              {filteredAndSortedDisasters.length !== disasters.length && (
                <span style={{ color: '#1565c0', marginLeft: '8px' }}>
                  (filtered)
                </span>
              )}
            </div>

            {(searchTerm || typeFilter !== 'all' || provinceFilter !== 'all' || 
              dateFrom || dateTo || sortBy !== 'date' || sortOrder !== 'desc') && (
              <button
                onClick={clearFilters}
                style={{
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 2px 8px rgba(239, 68, 68, 0.3)';
                }}
              >
                🗑️ Clear All Filters
              </button>
            )}
          </div>
        </div>

        {/* Modal for enlarged image */}
        {modalImage && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              background: 'rgba(0, 0, 0, 0.9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              backdropFilter: 'blur(20px)'
            }}
            onClick={() => setModalImage(null)}
          >
            <img
              src={modalImage}
              alt=""
              style={{
                maxWidth: '90vw',
                maxHeight: '90vh',
                borderRadius: '16px',
                boxShadow: '0 30px 80px rgba(0, 0, 0, 0.7)',
                border: '3px solid rgba(135, 206, 235, 0.5)'
              }}
              onClick={e => e.stopPropagation()}
            />
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div style={{
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            color: 'white',
            border: '2px solid rgba(239, 68, 68, 0.3)',
            padding: '20px 24px',
            borderRadius: '16px',
            marginBottom: '32px',
            display: 'flex',
            alignItems: 'center',
            fontWeight: '600',
            fontSize: '1.1rem',
            boxShadow: '0 8px 25px rgba(239, 68, 68, 0.3)'
          }}>
            <span style={{marginRight: '12px', fontSize: '1.2rem'}}>⚠️</span>
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{
            textAlign: 'center',
            fontSize: '1.3rem',
            color: '#1565c0',
            padding: '60px',
            background: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '20px',
            backdropFilter: 'blur(20px)',
            border: '2px solid rgba(135, 206, 235, 0.3)',
            boxShadow: '0 15px 35px rgba(135, 206, 235, 0.2)'
          }}>
            <div style={{
              display: 'inline-block',
              width: '32px',
              height: '32px',
              border: '4px solid rgba(135, 206, 235, 0.3)',
              borderTop: '4px solid #87ceeb',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginBottom: '20px'
            }}></div>
            <div>Loading disasters...</div>
          </div>
        )}

        {/* No Disasters Alert */}
        {!loading && disasters.length === 0 && (
          <div style={{
            background: 'linear-gradient(135deg, #87ceeb 0%, #5dade2 100%)',
            color: 'white',
            border: '2px solid rgba(135, 206, 235, 0.3)',
            padding: '40px 28px',
            borderRadius: '16px',
            marginBottom: '32px',
            display: 'flex',
            alignItems: 'center',
            fontWeight: '600',
            fontSize: '1.1rem',
            textAlign: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 25px rgba(135, 206, 235, 0.3)',
            flexDirection: 'column'
          }}>
            <span style={{fontSize: '3rem', marginBottom: '16px'}}>📊</span>
            No disasters reported yet.
          </div>
        )}

        {/* No Search Results */}
        {!loading && disasters.length > 0 && filteredAndSortedDisasters.length === 0 && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.9)',
            color: '#374151',
            border: '2px solid rgba(135, 206, 235, 0.3)',
            padding: '40px 20px',
            borderRadius: '16px',
            textAlign: 'center',
            fontWeight: '600',
            fontSize: '1.1rem',
            marginBottom: '32px',
            boxShadow: '0 8px 25px rgba(135, 206, 235, 0.2)'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
            No disasters found matching current filters
            <br />
            <button
              onClick={clearFilters}
              style={{
                marginTop: '16px',
                padding: '8px 16px',
                borderRadius: '8px',
                border: '2px solid rgba(135, 206, 235, 0.3)',
                background: 'rgba(135, 206, 235, 0.1)',
                color: '#1565c0',
                fontSize: '0.95rem',
                fontWeight: '600',
                cursor: 'pointer',
                outline: 'none',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(135, 206, 235, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(135, 206, 235, 0.1)';
              }}
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Disasters Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
          gap: '32px',
          marginTop: '24px'
        }}>
          {filteredAndSortedDisasters.map(d => (
            <div key={d._id} 
              className="disaster-card"
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                borderRadius: '20px',
                padding: '32px',
                boxShadow: '0 15px 35px rgba(135, 206, 235, 0.15)',
                border: '2px solid rgba(135, 206, 235, 0.2)',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                height: 'fit-content',
                backdropFilter: 'blur(10px)'
              }}
            >
              {/* Type Badge */}
              <div 
                className="type-badge"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: getTypeColor(d.type),
                  color: 'white',
                  padding: '10px 18px',
                  borderRadius: '25px',
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  marginBottom: '20px',
                  boxShadow: '0 6px 20px rgba(0, 0, 0, 0.3)',
                  transition: 'all 0.3s ease',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                <span style={{fontSize: '1.1rem'}}>{getTypeIcon(d.type)}</span>
                <span>{d.type}</span>
              </div>

              {/* Title */}
              <h2 style={{
                fontSize: '1.6rem',
                fontWeight: '800',
                color: '#1f2937',
                marginBottom: '20px',
                lineHeight: '1.3',
                letterSpacing: '0.3px'
              }}>
                {d.title}
              </h2>

              {/* Location and Date Info */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                marginBottom: '20px'
              }}>
                <div style={{
                  background: 'rgba(135, 206, 235, 0.1)',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  color: '#1565c0',
                  border: '1px solid rgba(135, 206, 235, 0.3)'
                }}>
                  <span style={{color: '#1f2937', marginRight: '8px'}}>📍</span>
                  <strong>Location:</strong> {d.province}, {d.district}, {d.town}
                </div>
                <div style={{
                  display: 'flex',
                  gap: '12px'
                }}>
                  <div style={{
                    background: 'rgba(135, 206, 235, 0.1)',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    color: '#1565c0',
                    border: '1px solid rgba(135, 206, 235, 0.3)',
                    flex: 1
                  }}>
                    <span style={{color: '#1f2937', marginRight: '8px'}}>📅</span>
                    <strong>Date:</strong> {d.date}
                  </div>
                  <div style={{
                    background: 'rgba(135, 206, 235, 0.1)',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    color: '#1565c0',
                    border: '1px solid rgba(135, 206, 235, 0.3)',
                    flex: 1
                  }}>
                    <span style={{color: '#1f2937', marginRight: '8px'}}>🕐</span>
                    <strong>Time:</strong> {d.time}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div style={{
                background: 'rgba(135, 206, 235, 0.05)',
                padding: '20px',
                borderRadius: '12px',
                border: '1px solid rgba(135, 206, 235, 0.2)',
                marginBottom: '24px'
              }}>
                <p style={{
                  fontSize: '1.05rem',
                  lineHeight: '1.7',
                  color: '#374151',
                  margin: '0'
                }}>
                  {d.description || 'No description provided'}
                </p>
              </div>

              {/* Photos */}
              {d.photos && d.photos.length > 0 && (
                <div style={{
                  display: 'flex',
                  gap: '16px',
                  flexWrap: 'wrap',
                  marginBottom: '20px'
                }}>
                  {d.photos.map((src, idx) => (
                    <img
                      key={idx}
                      src={`http://localhost:5000/${src.replace(/\\/g, '/')}`}
                      alt=""
                      className="disaster-image"
                      style={{
                        width: '100px',
                        height: '100px',
                        objectFit: 'cover',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        border: '2px solid rgba(135, 206, 235, 0.3)',
                        boxShadow: '0 6px 20px rgba(135, 206, 235, 0.2)'
                      }}
                      onClick={() => setModalImage(`http://localhost:5000/${src.replace(/\\/g, '/')}`)}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CurrentDisastersUser;