import React, { useEffect, useState } from "react";
import { Search, Filter, Download, FileText } from "lucide-react";

function FindShelters() {
  const [shelters, setShelters] = useState([]);
  const [filteredShelters, setFilteredShelters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    province: "",
    district: "",
    minCapacity: "",
    maxCapacity: ""
  });

  // Sample data for demo (replace with your API call)
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const sampleShelters = [
        {
          _id: "1",
          name: "Central Community Shelter",
          town: "Colombo",
          district: "Colombo",
          province: "Western",
          address: "123 Main Street, Colombo 01",
          capacity: 150,
          description: "Modern facility with medical support and emergency services available 24/7."
        },
        {
          _id: "2",
          name: "Safe Haven Center",
          town: "Kandy",
          district: "Kandy",
          province: "Central",
          address: "45 Temple Road, Kandy",
          capacity: 100,
          description: "Family-friendly shelter with separate areas for children and adults."
        },
        {
          _id: "3",
          name: "Emergency Relief Base",
          town: "Galle",
          district: "Galle",
          province: "Southern",
          address: "78 Beach Road, Galle",
          capacity: 200,
          description: "Large capacity shelter near the coast with full amenities."
        }
      ];
      setShelters(sampleShelters);
      setFilteredShelters(sampleShelters);
      setLoading(false);
    }, 1000);
  }, []);

  // Filter and search logic
  useEffect(() => {
    let filtered = shelters;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(shelter =>
        shelter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shelter.town.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shelter.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shelter.province.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shelter.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (shelter.description && shelter.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply other filters
    if (filters.province) {
      filtered = filtered.filter(shelter => shelter.province === filters.province);
    }
    if (filters.district) {
      filtered = filtered.filter(shelter => shelter.district === filters.district);
    }
    if (filters.minCapacity) {
      filtered = filtered.filter(shelter => shelter.capacity >= parseInt(filters.minCapacity));
    }
    if (filters.maxCapacity) {
      filtered = filtered.filter(shelter => shelter.capacity <= parseInt(filters.maxCapacity));
    }

    setFilteredShelters(filtered);
  }, [shelters, searchTerm, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      province: "",
      district: "",
      minCapacity: "",
      maxCapacity: ""
    });
    setSearchTerm("");
  };

  const exportToCSV = () => {
    const csvContent = [
      ["Name", "Town", "District", "Province", "Address", "Capacity", "Description"],
      ...filteredShelters.map(shelter => [
        shelter.name,
        shelter.town,
        shelter.district,
        shelter.province,
        shelter.address,
        shelter.capacity,
        shelter.description || ""
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shelters.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    // Simple text-based PDF export (in a real app, you'd use a proper PDF library)
    const content = filteredShelters.map(shelter => 
      `${shelter.name}\nLocation: ${shelter.town}, ${shelter.district}, ${shelter.province}\nAddress: ${shelter.address}\nCapacity: ${shelter.capacity}\nDescription: ${shelter.description || "N/A"}\n\n`
    ).join("");
    
    const blob = new Blob([content], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shelters.txt";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const uniqueProvinces = [...new Set(shelters.map(s => s.province))];
  const uniqueDistricts = [...new Set(shelters.map(s => s.district))];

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
          
          .shelter-card:hover {
            transform: translateY(-8px);
            box-shadow: 0 25px 50px rgba(135, 206, 235, 0.3);
            border-color: rgba(135, 206, 235, 0.7);
          }
          
          .shelter-card:before {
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
          
          .shelter-card:hover:before {
            transform: translateX(100%);
          }
          
          .filter-input {
            border: 1px solid #d1d5db;
            border-radius: 8px;
            padding: 8px 12px;
            font-size: 14px;
            background: white;
            transition: border-color 0.2s;
          }
          
          .filter-input:focus {
            outline: none;
            border-color: #3b82f6;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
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
          marginBottom: '40px'
        }}>
          <h2 style={{
            fontSize: '3.5rem',
            fontWeight: '900',
            color: 'white',
            textShadow: '0 4px 8px rgba(0,0,0,0.2)',
            marginBottom: '20px',
            letterSpacing: '1px'
          }}>
            Available Shelters
          </h2>
          <p style={{
            fontSize: '1.3rem',
            color: 'rgba(255,255,255,0.9)',
            fontWeight: '500',
            letterSpacing: '0.5px',
            textShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            Find safe shelter locations near you
          </p>
        </div>

        {/* Search and Controls Bar */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '24px',
          boxShadow: '0 8px 25px rgba(135, 206, 235, 0.15)',
          border: '1px solid rgba(135, 206, 235, 0.2)',
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            {/* Search Bar */}
            <div style={{ 
              position: 'relative', 
              flex: '1 1 300px',
              minWidth: '250px'
            }}>
              <Search 
                size={20} 
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#6b7280'
                }} 
              />
              <input
                type="text"
                placeholder="Search shelters (title, type, location, description...)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 44px',
                  border: '1px solid #d1d5db',
                  borderRadius: '12px',
                  fontSize: '16px',
                  background: '#f9fafb',
                  transition: 'border-color 0.2s, box-shadow 0.2s'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#3b82f6';
                  e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#d1d5db';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Export Buttons and Show Filters */}
            <div style={{
              display: 'flex',
              gap: '12px',
              alignItems: 'center',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={exportToCSV}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#059669'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#10b981'}
              >
                <Download size={16} />
                Export CSV
              </button>

              <button
                onClick={exportToPDF}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  background: '#f59e0b',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#d97706'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f59e0b'}
              >
                <FileText size={16} />
                Export PDF
              </button>

              <button
                onClick={() => setShowFilters(!showFilters)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  background: showFilters ? '#3b82f6' : '#e5e7eb',
                  color: showFilters ? 'white' : '#374151',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <Filter size={16} />
                Show Filters
              </button>
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div style={{
              marginTop: '20px',
              padding: '20px',
              background: '#f8fafc',
              borderRadius: '12px',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                marginBottom: '16px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Province
                  </label>
                  <select
                    value={filters.province}
                    onChange={(e) => handleFilterChange('province', e.target.value)}
                    className="filter-input"
                    style={{ width: '100%' }}
                  >
                    <option value="">All Provinces</option>
                    {uniqueProvinces.map(province => (
                      <option key={province} value={province}>{province}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    District
                  </label>
                  <select
                    value={filters.district}
                    onChange={(e) => handleFilterChange('district', e.target.value)}
                    className="filter-input"
                    style={{ width: '100%' }}
                  >
                    <option value="">All Districts</option>
                    {uniqueDistricts.map(district => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Min Capacity
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 50"
                    value={filters.minCapacity}
                    onChange={(e) => handleFilterChange('minCapacity', e.target.value)}
                    className="filter-input"
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Max Capacity
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 200"
                    value={filters.maxCapacity}
                    onChange={(e) => handleFilterChange('maxCapacity', e.target.value)}
                    className="filter-input"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <button
                onClick={clearFilters}
                style={{
                  padding: '8px 16px',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#dc2626'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#ef4444'}
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.9)',
          padding: '12px 20px',
          borderRadius: '12px',
          marginBottom: '24px',
          boxShadow: '0 4px 15px rgba(135, 206, 235, 0.1)',
          border: '1px solid rgba(135, 206, 235, 0.2)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '16px',
            fontWeight: '600',
            color: '#374151'
          }}>
            <span style={{ fontSize: '18px' }}>📊</span>
            Showing {filteredShelters.length} of {shelters.length} shelters
          </div>
        </div>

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
            <div>Loading shelters...</div>
          </div>
        )}

        {/* No Shelters Alert */}
        {!loading && filteredShelters.length === 0 && (
          <div style={{
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            color: 'white',
            border: '2px solid rgba(245, 158, 11, 0.3)',
            padding: '24px 28px',
            borderRadius: '16px',
            marginBottom: '32px',
            display: 'flex',
            alignItems: 'center',
            fontWeight: '600',
            fontSize: '1.1rem',
            textAlign: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 25px rgba(245, 158, 11, 0.3)'
          }}>
            <span style={{marginRight: '12px', fontSize: '1.2rem'}}>⚠️</span>
            {shelters.length === 0 ? 'No shelters available yet.' : 'No shelters match your current filters.'}
          </div>
        )}

        {/* Shelters Grid */}
        {!loading && filteredShelters.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
            gap: '32px',
            marginTop: '24px'
          }}>
            {filteredShelters.map((shelter) => (
              <div 
                key={shelter._id} 
                className="shelter-card"
                style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '20px',
                  padding: '32px',
                  boxShadow: '0 15px 35px rgba(135, 206, 235, 0.15)',
                  border: '2px solid rgba(135, 206, 235, 0.2)',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  height: 'fit-content',
                  backdropFilter: 'blur(10px)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Shelter Icon */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '60px',
                  height: '60px',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  borderRadius: '50%',
                  marginBottom: '20px',
                  boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)',
                  fontSize: '1.8rem'
                }}>
                  🏠
                </div>

                {/* Shelter Name */}
                <h5 style={{
                  fontSize: '1.4rem',
                  fontWeight: '700',
                  color: '#1f2937',
                  marginBottom: '20px',
                  letterSpacing: '0.3px',
                  lineHeight: '1.3'
                }}>
                  {shelter.name}
                </h5>

                {/* Location Info */}
                <div style={{
                  background: 'rgba(135, 206, 235, 0.1)',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  color: '#1565c0',
                  border: '1px solid rgba(135, 206, 235, 0.3)',
                  marginBottom: '16px'
                }}>
                  <span style={{color: '#1f2937', marginRight: '8px'}}>📍</span>
                  <strong>Location:</strong> {shelter.town}, {shelter.district}, {shelter.province}
                </div>

                {/* Address */}
                <div style={{
                  background: 'rgba(135, 206, 235, 0.05)',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  color: '#374151',
                  border: '1px solid rgba(135, 206, 235, 0.2)',
                  marginBottom: '16px'
                }}>
                  <span style={{color: '#1f2937', marginRight: '8px'}}>🏘️</span>
                  <strong>Address:</strong> {shelter.address}
                </div>

                {/* Capacity */}
                <div style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  color: '#047857',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  marginBottom: '20px'
                }}>
                  <span style={{color: '#1f2937', marginRight: '8px'}}>👥</span>
                  <strong>Capacity:</strong> {shelter.capacity} people
                </div>

                {/* Description */}
                {shelter.description && (
                  <div style={{
                    background: 'rgba(135, 206, 235, 0.05)',
                    padding: '16px 20px',
                    borderRadius: '12px',
                    border: '1px solid rgba(135, 206, 235, 0.2)',
                    marginTop: '16px'
                  }}>
                    <div style={{
                      fontSize: '0.9rem',
                      fontWeight: '600',
                      color: '#1565c0',
                      marginBottom: '8px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      About This Shelter
                    </div>
                    <p style={{
                      fontSize: '1rem',
                      lineHeight: '1.6',
                      color: '#374151',
                      margin: '0'
                    }}>
                      {shelter.description}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default FindShelters;