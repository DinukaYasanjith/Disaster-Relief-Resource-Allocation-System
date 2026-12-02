import React, { useEffect, useState, useMemo } from "react";
import { api } from "../api/api";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [deleting, setDeleting] = useState(null);
  
  // Filter and Search States
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    province: "",
    district: "",
    dateFrom: "",
    dateTo: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  useEffect(() => {
    async function fetchIncidents() {
      setLoading(true);
      try {
        const res = await api.get("/incidents");
        setIncidents(res.data.reverse());
      } catch (err) {
        setError("Failed to load incidents.");
      }
      setLoading(false);
    }
    fetchIncidents();
  }, []);

  // Get unique values for filter dropdowns
  const uniqueProvinces = useMemo(() => {
    return [...new Set(incidents.map(inc => inc.province).filter(Boolean))].sort();
  }, [incidents]);

  const uniqueDistricts = useMemo(() => {
    return [...new Set(incidents.map(inc => inc.district).filter(Boolean))].sort();
  }, [incidents]);

  // Filter and search logic
  const filteredIncidents = useMemo(() => {
    let filtered = incidents.filter(incident => {
      // Search filter
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = !searchTerm || 
        incident.province?.toLowerCase().includes(searchLower) ||
        incident.district?.toLowerCase().includes(searchLower) ||
        incident.town?.toLowerCase().includes(searchLower) ||
        incident.description?.toLowerCase().includes(searchLower) ||
        incident.contact?.toLowerCase().includes(searchLower);

      // Province filter
      const matchesProvince = !filters.province || incident.province === filters.province;
      
      // District filter
      const matchesDistrict = !filters.district || incident.district === filters.district;
      
      // Date range filter
      const incidentDate = new Date(incident.date);
      const matchesDateFrom = !filters.dateFrom || incidentDate >= new Date(filters.dateFrom);
      const matchesDateTo = !filters.dateTo || incidentDate <= new Date(filters.dateTo);

      return matchesSearch && matchesProvince && matchesDistrict && matchesDateFrom && matchesDateTo;
    });

    // Apply sorting
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key] || '';
        const bValue = b[sortConfig.key] || '';
        
        if (sortConfig.direction === 'asc') {
          return aValue.localeCompare(bValue);
        } else {
          return bValue.localeCompare(aValue);
        }
      });
    }

    return filtered;
  }, [incidents, searchTerm, filters, sortConfig]);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilters({
      province: "",
      district: "",
      dateFrom: "",
      dateTo: "",
    });
    setSortConfig({ key: null, direction: 'asc' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this incident?")) return;
    setDeleting(id);
    try {
      await api.delete(`/incidents/${id}`);
      setIncidents((prev) => prev.filter((inc) => inc._id !== id));
    } catch (err) {
      alert("Delete failed!");
    }
    setDeleting(null);
  };

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Province', 'District', 'Town/Village', 'Date', 'Time', 'Contact Number', 'Description'];
    const csvData = filteredIncidents.map(inc => [
      inc.province || '',
      inc.district || '',
      inc.town || '',
      inc.date || '',
      inc.time || '',
      inc.contact || '',
      (inc.description || '').replace(/[",\r\n]/g, ' ')
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `incidents_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to PDF
  const exportToPDF = () => {
    try {
      const doc = new jsPDF('l', 'mm', 'a4'); // Landscape orientation
      
      doc.setFontSize(20);
      doc.setTextColor('#d90429');
      doc.setFont('helvetica', 'bold');
      doc.text('Incidents Report', 14, 20);
      
      doc.setFontSize(12);
      doc.setTextColor('#000');
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
      doc.text(`Total Incidents: ${filteredIncidents.length}`, 14, 38);
      
      const tableData = filteredIncidents.map(inc => [
        inc.province || '',
        inc.district || '',
        inc.town || '',
        inc.date || '',
        inc.time || '',
        inc.contact || '',
        (inc.description || '').substring(0, 100) + (inc.description?.length > 100 ? '...' : '')
      ]);
      
      autoTable(doc, {
        startY: 45,
        head: [['Province', 'District', 'Town/Village', 'Date', 'Time', 'Contact', 'Description']],
        body: tableData,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [33, 150, 243], textColor: 255 },
        alternateRowStyles: { fillColor: [245, 245, 245] },
        margin: { top: 45, left: 14, right: 14 },
      });
      
      doc.save(`incidents_report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF report');
    }
  };

  // Export selected incidents
  const exportSelected = (format) => {
    if (format === 'csv') {
      exportToCSV();
    } else if (format === 'pdf') {
      exportToPDF();
    }
  };

  const getSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) return '↕️';
    return sortConfig.direction === 'asc' ? '↑' : '↓';
  };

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
          marginBottom: '40px'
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
            🚨 Incidents Management
          </h1>
          <p style={{
            fontSize: '1.2rem',
            color: '#546e7a',
            fontWeight: '400'
          }}>
            Review and manage all incident reports
          </p>
        </div>

        {/* Search and Filter Controls */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 8px 32px rgba(32, 147, 255, 0.1)',
          border: '1px solid rgba(32, 147, 255, 0.15)'
        }}>
          {/* Search Bar and Export Controls */}
          <div style={{
            display: 'flex',
            gap: '16px',
            marginBottom: '20px',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            {/* Search Input */}
            <div style={{ flex: '1', minWidth: '300px' }}>
              <input
                type="text"
                placeholder="🔍 Search incidents (province, district, town, description, contact...)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  border: '2px solid rgba(32, 147, 255, 0.2)',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'border-color 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#2093ff'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)'}
              />
            </div>
            
            {/* Export Buttons */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={() => exportSelected('csv')}
                style={{
                  background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '10px 16px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(76, 175, 80, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                📊 Export CSV
              </button>
              
              <button
                onClick={() => exportSelected('pdf')}
                style={{
                  background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '10px 16px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(255, 152, 0, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                📄 Export PDF
              </button>
              
              <button
                onClick={() => setShowFilters(!showFilters)}
                style={{
                  background: showFilters 
                    ? 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)' 
                    : 'rgba(32, 147, 255, 0.1)',
                  color: showFilters ? 'white' : '#1565c0',
                  border: '2px solid rgba(32, 147, 255, 0.3)',
                  padding: '10px 16px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                🎛️ {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              padding: '20px',
              background: 'rgba(32, 147, 255, 0.04)',
              borderRadius: '12px',
              border: '1px solid rgba(32, 147, 255, 0.1)'
            }}>
              {/* Province Filter */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#37474f',
                  marginBottom: '6px'
                }}>
                  Province
                </label>
                <select
                  value={filters.province}
                  onChange={(e) => setFilters({...filters, province: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid rgba(32, 147, 255, 0.2)',
                    fontSize: '13px',
                    outline: 'none',
                    backgroundColor: 'white'
                  }}
                >
                  <option value="">All Provinces</option>
                  {uniqueProvinces.map(province => (
                    <option key={province} value={province}>{province}</option>
                  ))}
                </select>
              </div>

              {/* District Filter */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#37474f',
                  marginBottom: '6px'
                }}>
                  District
                </label>
                <select
                  value={filters.district}
                  onChange={(e) => setFilters({...filters, district: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid rgba(32, 147, 255, 0.2)',
                    fontSize: '13px',
                    outline: 'none',
                    backgroundColor: 'white'
                  }}
                >
                  <option value="">All Districts</option>
                  {uniqueDistricts.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>

              {/* Date From */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#37474f',
                  marginBottom: '6px'
                }}>
                  Date From
                </label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid rgba(32, 147, 255, 0.2)',
                    fontSize: '13px',
                    outline: 'none',
                    backgroundColor: 'white'
                  }}
                />
              </div>

              {/* Date To */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#37474f',
                  marginBottom: '6px'
                }}>
                  Date To
                </label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid rgba(32, 147, 255, 0.2)',
                    fontSize: '13px',
                    outline: 'none',
                    backgroundColor: 'white'
                  }}
                />
              </div>

              {/* Clear Filters Button */}
              <div style={{ display: 'flex', alignItems: 'end' }}>
                <button
                  onClick={clearFilters}
                  style={{
                    width: '100%',
                    background: 'rgba(255, 107, 107, 0.1)',
                    color: '#d32f2f',
                    border: '1px solid rgba(255, 107, 107, 0.3)',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = '#ff6b6b';
                    e.target.style.color = 'white';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(255, 107, 107, 0.1)';
                    e.target.style.color = '#d32f2f';
                  }}
                >
                  🗑️ Clear All
                </button>
              </div>
            </div>
          )}

          {/* Results Summary */}
          <div style={{
            marginTop: '16px',
            padding: '12px 16px',
            background: 'rgba(32, 147, 255, 0.08)',
            borderRadius: '8px',
            fontSize: '14px',
            color: '#1565c0',
            fontWeight: '600'
          }}>
            📊 Showing {filteredIncidents.length} of {incidents.length} incidents
            {(searchTerm || Object.values(filters).some(f => f)) && (
              <span style={{ color: '#4caf50', marginLeft: '8px' }}>
                (filtered)
              </span>
            )}
          </div>
        </div>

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
        {loading ? (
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
            Loading incidents...
          </div>
        ) : (
          /* Table Container */
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
            border: '1px solid rgba(32, 147, 255, 0.15)',
            overflow: 'hidden'
          }}>
            {filteredIncidents.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '60px',
                color: '#90a4ae',
                fontSize: '18px'
              }}>
                {incidents.length === 0 ? '📋 No incidents reported yet' : '🔍 No incidents match your search criteria'}
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '14px'
                }}>
                  {/* Table Header */}
                  <thead>
                    <tr style={{
                      background: 'linear-gradient(135deg, rgba(32, 147, 255, 0.1) 0%, rgba(32, 147, 255, 0.15) 100%)'
                    }}>
                      {[
                        { key: 'province', label: 'Province' },
                        { key: 'district', label: 'District' },
                        { key: 'town', label: 'Town/Village' },
                        { key: 'date', label: 'Date' },
                        { key: 'time', label: 'Time' },
                        { key: 'contact', label: 'Contact Number' },
                        { key: 'description', label: 'Description' },
                        { key: null, label: 'Photos' },
                        { key: null, label: 'Action' }
                      ].map((header, index) => (
                        <th 
                          key={index} 
                          style={{
                            padding: '20px 16px',
                            fontWeight: '700',
                            color: '#1565c0',
                            textAlign: 'left',
                            borderBottom: '2px solid rgba(32, 147, 255, 0.2)',
                            fontSize: '15px',
                            letterSpacing: '0.3px',
                            cursor: header.key ? 'pointer' : 'default',
                            userSelect: 'none'
                          }}
                          onClick={() => header.key && handleSort(header.key)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {header.label}
                            {header.key && (
                              <span style={{ fontSize: '12px' }}>
                                {getSortIcon(header.key)}
                              </span>
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  {/* Table Body */}
                  <tbody>
                    {filteredIncidents.map((inc, i) => (
                      <tr 
                        key={inc._id || i}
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
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle',
                          fontWeight: '600',
                          color: '#263238'
                        }}>
                          {inc.province}
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle',
                          color: '#37474f'
                        }}>
                          {inc.district}
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle',
                          color: '#37474f'
                        }}>
                          {inc.town}
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle',
                          color: '#37474f'
                        }}>
                          {inc.date}
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle',
                          color: '#37474f'
                        }}>
                          {inc.time}
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle'
                        }}>
                          <a 
                            href={`tel:${inc.contact}`}
                            style={{
                              color: '#1976d2',
                              textDecoration: 'none',
                              fontWeight: '600',
                              padding: '6px 12px',
                              background: 'rgba(32, 147, 255, 0.1)',
                              borderRadius: '20px',
                              border: '1px solid rgba(32, 147, 255, 0.2)',
                              transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.background = 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)';
                              e.target.style.color = 'white';
                              e.target.style.transform = 'translateY(-1px)';
                              e.target.style.boxShadow = '0 4px 12px rgba(32, 147, 255, 0.3)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = 'rgba(32, 147, 255, 0.1)';
                              e.target.style.color = '#1976d2';
                              e.target.style.transform = 'translateY(0)';
                              e.target.style.boxShadow = 'none';
                            }}
                          >
                            📞 {inc.contact}
                          </a>
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle',
                          color: '#37474f',
                          maxWidth: '200px'
                        }}>
                          <div style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }} title={inc.description}>
                            {inc.description}
                          </div>
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle'
                        }}>
                          {inc.photos && inc.photos.length > 0 ? (
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              {inc.photos.map((src, idx) => (
                                <img
                                  key={idx}
                                  src={`http://localhost:5000/${src.replace(/\\/g, "/")}`}
                                  alt=""
                                  style={{
                                    width: '50px',
                                    height: '50px',
                                    objectFit: 'cover',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    border: '2px solid rgba(32, 147, 255, 0.2)',
                                    transition: 'all 0.3s ease',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                                  }}
                                  onClick={() =>
                                    setSelectedImage(
                                      `http://localhost:5000/${src.replace(/\\/g, "/")}`
                                    )
                                  }
                                  onMouseEnter={(e) => {
                                    e.target.style.transform = 'scale(1.1)';
                                    e.target.style.borderColor = '#2093ff';
                                    e.target.style.boxShadow = '0 4px 12px rgba(32, 147, 255, 0.3)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.target.style.transform = 'scale(1)';
                                    e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)';
                                    e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
                                  }}
                                />
                              ))}
                            </div>
                          ) : (
                            <span style={{ 
                              color: '#90a4ae',
                              fontStyle: 'italic',
                              fontSize: '13px'
                            }}>
                              📷 No Photos
                            </span>
                          )}
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle'
                        }}>
                          <button
                            disabled={deleting === inc._id}
                            onClick={() => handleDelete(inc._id)}
                            style={{
                              background: deleting === inc._id
                                ? 'linear-gradient(135deg, #90a4ae 0%, #78909c 100%)'
                                : 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
                              color: 'white',
                              border: 'none',
                              padding: '8px 16px',
                              borderRadius: '8px',
                              fontSize: '13px',
                              fontWeight: '600',
                              cursor: deleting === inc._id ? 'not-allowed' : 'pointer',
                              transition: 'all 0.3s ease',
                              boxShadow: deleting === inc._id
                                ? '0 2px 8px rgba(0, 0, 0, 0.1)'
                                : '0 2px 8px rgba(255, 107, 107, 0.3)'
                            }}
                            onMouseEnter={(e) => {
                              if (deleting !== inc._id) {
                                e.target.style.background = 'linear-gradient(135deg, #ee5a52 0%, #d32f2f 100%)';
                                e.target.style.transform = 'translateY(-1px)';
                                e.target.style.boxShadow = '0 4px 12px rgba(255, 107, 107, 0.4)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (deleting !== inc._id) {
                                e.target.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)';
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 2px 8px rgba(255, 107, 107, 0.3)';
                              }
                            }}
                          >
                            {deleting === inc._id ? (
                              <>
                                <span style={{
                                  display: 'inline-block',
                                  width: '12px',
                                  height: '12px',
                                  border: '2px solid transparent',
                                  borderTop: '2px solid white',
                                  borderRadius: '50%',
                                  animation: 'spin 1s linear infinite',
                                  marginRight: '6px'
                                }}></span>
                                Deleting...
                              </>
                            ) : (
                              <>🗑️ Delete</>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Big photo modal */}
        {selectedImage && (
          <div
            style={{
              position: "fixed",
              zIndex: 10000,
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              background: "rgba(0, 0, 0, 0.8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backdropFilter: 'blur(8px)'
            }}
            onClick={() => setSelectedImage(null)}
          >
            <img
              src={selectedImage}
              alt="Big Preview"
              style={{
                maxWidth: "90vw",
                maxHeight: "85vh",
                borderRadius: '16px',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
                border: '4px solid white',
                transition: 'all 0.3s ease'
              }}
              onClick={(e) => e.stopPropagation()}
            />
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

export default Incidents;