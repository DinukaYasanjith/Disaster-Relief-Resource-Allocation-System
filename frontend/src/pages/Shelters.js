import React, { useEffect, useState, useMemo } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function Shelters() {
  const [shelters, setShelters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    _id: null,
    name: '',
    province: '',
    district: '',
    town: '',
    capacity: '',
    address: '',
    description: ''
  });
  const [message, setMessage] = useState('');

  // Filter and Search States
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    province: '',
    district: '',
    capacityMin: '',
    capacityMax: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  // Fetch all shelters
  useEffect(() => {
    fetch('http://localhost:5000/api/shelters')
      .then(res => res.json())
      .then(data => {
        setShelters(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching shelters:', err);
        setLoading(false);
      });
  }, [message]); // Refresh list after add/edit/delete

  // Get unique values for filter dropdowns
  const uniqueProvinces = useMemo(() => {
    return [...new Set(shelters.map(shelter => shelter.province).filter(Boolean))].sort();
  }, [shelters]);

  const uniqueDistricts = useMemo(() => {
    return [...new Set(shelters.map(shelter => shelter.district).filter(Boolean))].sort();
  }, [shelters]);

  // Filter and search logic
  const filteredShelters = useMemo(() => {
    let filtered = shelters.filter(shelter => {
      // Search filter
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = !searchTerm || 
        shelter.name?.toLowerCase().includes(searchLower) ||
        shelter.province?.toLowerCase().includes(searchLower) ||
        shelter.district?.toLowerCase().includes(searchLower) ||
        shelter.town?.toLowerCase().includes(searchLower) ||
        shelter.address?.toLowerCase().includes(searchLower) ||
        shelter.description?.toLowerCase().includes(searchLower);

      // Province filter
      const matchesProvince = !filters.province || shelter.province === filters.province;
      
      // District filter
      const matchesDistrict = !filters.district || shelter.district === filters.district;
      
      // Capacity range filter
      const capacity = parseInt(shelter.capacity) || 0;
      const matchesCapacityMin = !filters.capacityMin || capacity >= parseInt(filters.capacityMin);
      const matchesCapacityMax = !filters.capacityMax || capacity <= parseInt(filters.capacityMax);

      return matchesSearch && matchesProvince && matchesDistrict && matchesCapacityMin && matchesCapacityMax;
    });

    // Apply sorting
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        let aValue = a[sortConfig.key] || '';
        let bValue = b[sortConfig.key] || '';
        
        // Special handling for capacity (numeric sort)
        if (sortConfig.key === 'capacity') {
          aValue = parseInt(aValue) || 0;
          bValue = parseInt(bValue) || 0;
          return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }
        
        // String sort
        if (sortConfig.direction === 'asc') {
          return aValue.localeCompare(bValue);
        } else {
          return bValue.localeCompare(aValue);
        }
      });
    }

    return filtered;
  }, [shelters, searchTerm, filters, sortConfig]);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilters({
      province: '',
      district: '',
      capacityMin: '',
      capacityMax: ''
    });
    setSortConfig({ key: null, direction: 'asc' });
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  // Open the form for new or edit
  const openForm = (shelter = null) => {
    if (shelter) {
      setForm(shelter);
    } else {
      setForm({
        _id: null,
        name: '',
        province: '',
        district: '',
        town: '',
        capacity: '',
        address: '',
        description: ''
      });
    }
    setShowForm(true);
  };

  // Create or update shelter
  const handleSubmit = async e => {
    e.preventDefault();
    const isEdit = !!form._id;
    const url = isEdit
      ? `http://localhost:5000/api/shelters/${form._id}`
      : 'http://localhost:5000/api/shelters';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        setMessage(isEdit ? 'Shelter updated successfully!' : 'Shelter added successfully!');
        setShowForm(false);
      } else {
        setMessage('Failed to save shelter');
      }
    } catch (error) {
      console.error('Error saving shelter:', error);
      setMessage('Failed to save shelter');
    }
  };

  // Delete shelter
  const handleDelete = async id => {
    if (!window.confirm('Are you sure you want to delete this shelter?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/shelters/${id}`, { method: 'DELETE' });
      if (res.ok) setMessage('Shelter deleted successfully!');
      else setMessage('Failed to delete shelter');
    } catch (error) {
      console.error('Error deleting shelter:', error);
      setMessage('Failed to delete shelter');
    }
  };

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Shelter Name', 'Province', 'District', 'Town', 'Capacity', 'Address', 'Description'];
    const csvData = filteredShelters.map(shelter => [
      shelter.name || '',
      shelter.province || '',
      shelter.district || '',
      shelter.town || '',
      shelter.capacity || '',
      shelter.address || '',
      (shelter.description || '').replace(/[",\r\n]/g, ' ')
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `shelters_export_${new Date().toISOString().split('T')[0]}.csv`);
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
      doc.text('Emergency Shelters Report', 14, 20);
      
      doc.setFontSize(12);
      doc.setTextColor('#000');
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
      doc.text(`Total Shelters: ${filteredShelters.length}`, 14, 38);
      
      // Calculate total capacity
      const totalCapacity = filteredShelters.reduce((sum, shelter) => sum + (parseInt(shelter.capacity) || 0), 0);
      doc.text(`Total Capacity: ${totalCapacity} people`, 14, 46);
      
      const tableData = filteredShelters.map(shelter => [
        shelter.name || '',
        shelter.province || '',
        shelter.district || '',
        shelter.town || '',
        shelter.capacity || '',
        (shelter.address || '').substring(0, 50) + (shelter.address?.length > 50 ? '...' : ''),
        (shelter.description || '').substring(0, 60) + (shelter.description?.length > 60 ? '...' : '')
      ]);
      
      autoTable(doc, {
        startY: 55,
        head: [['Shelter Name', 'Province', 'District', 'Town', 'Capacity', 'Address', 'Description']],
        body: tableData,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [33, 150, 243], textColor: 255 },
        alternateRowStyles: { fillColor: [245, 245, 245] },
        margin: { top: 55, left: 14, right: 14 },
      });
      
      doc.save(`shelters_report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF report');
    }
  };

  // Export selected shelters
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
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '40px',
          flexWrap: 'wrap',
          gap: '20px'
        }}>
          <div>
            <h1 style={{
              fontSize: '3rem',
              fontWeight: '800',
              background: 'linear-gradient(135deg, #1565c0 0%, #2093ff 50%, #42a5f5 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              marginBottom: '8px',
              letterSpacing: '-0.5px'
            }}>
              🏚️ Shelter Management
            </h1>
            <p style={{
              fontSize: '1.2rem',
              color: '#546e7a',
              fontWeight: '400',
              margin: 0
            }}>
              Manage emergency shelter locations and capacity
            </p>
          </div>

          {/* Add Shelter Button */}
          <button 
            onClick={() => openForm()}
            style={{
              background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
              color: 'white',
              border: 'none',
              padding: '16px 32px',
              borderRadius: '16px',
              fontSize: '16px',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 8px 25px rgba(76, 175, 80, 0.3)',
              letterSpacing: '0.5px'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)';
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 12px 30px rgba(76, 175, 80, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(76, 175, 80, 0.3)';
            }}
          >
            ➕ Add New Shelter
          </button>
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
                placeholder="🔍 Search shelters (name, location, address, description...)"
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

              {/* Capacity Min */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#37474f',
                  marginBottom: '6px'
                }}>
                  Min Capacity
                </label>
                <input
                  type="number"
                  value={filters.capacityMin}
                  onChange={(e) => setFilters({...filters, capacityMin: e.target.value})}
                  placeholder="0"
                  min="0"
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

              {/* Capacity Max */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#37474f',
                  marginBottom: '6px'
                }}>
                  Max Capacity
                </label>
                <input
                  type="number"
                  value={filters.capacityMax}
                  onChange={(e) => setFilters({...filters, capacityMax: e.target.value})}
                  placeholder="1000"
                  min="0"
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
            fontWeight: '600',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px'
          }}>
            <div>
              📊 Showing {filteredShelters.length} of {shelters.length} shelters
              {(searchTerm || Object.values(filters).some(f => f)) && (
                <span style={{ color: '#4caf50', marginLeft: '8px' }}>
                  (filtered)
                </span>
              )}
            </div>
            <div style={{ fontSize: '13px', color: '#388e3c' }}>
              🏠 Total Capacity: {filteredShelters.reduce((sum, shelter) => sum + (parseInt(shelter.capacity) || 0), 0)} people
            </div>
          </div>
        </div>

        {/* Success/Error Message */}
        {message && (
          <div style={{
            backgroundColor: message.includes('Failed') ? '#ffebee' : 'rgba(76, 175, 80, 0.1)',
            color: message.includes('Failed') ? '#c62828' : '#2e7d32',
            border: `2px solid ${message.includes('Failed') ? '#f44336' : '#4caf50'}`,
            padding: '16px 20px',
            borderRadius: '12px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            fontWeight: '600'
          }}>
            <span style={{marginRight: '8px'}}>
              {message.includes('Failed') ? '❌' : '✅'}
            </span>
            {message}
            <button
              onClick={() => setMessage('')}
              style={{
                marginLeft: 'auto',
                background: 'none',
                border: 'none',
                fontSize: '18px',
                cursor: 'pointer',
                color: 'inherit',
                padding: '0 8px'
              }}
            >
              ×
            </button>
          </div>
        )}

        {/* Add/Edit Form */}
        {showForm && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '32px',
            boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
            border: '1px solid rgba(32, 147, 255, 0.15)',
            marginBottom: '40px'
          }}>
            <h2 style={{
              fontSize: '1.8rem',
              fontWeight: '700',
              color: '#263238',
              marginBottom: '24px',
              letterSpacing: '0.3px'
            }}>
              {form._id ? '✏️ Edit Shelter' : '🏗️ Add New Shelter'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '20px',
                marginBottom: '24px'
              }}>
                {/* Form Fields */}
                {[
                  { name: 'name', placeholder: 'Shelter Name *', type: 'text', required: true },
                  { name: 'province', placeholder: 'Province *', type: 'text', required: true },
                  { name: 'district', placeholder: 'District *', type: 'text', required: true },
                  { name: 'town', placeholder: 'Town *', type: 'text', required: true },
                  { name: 'capacity', placeholder: 'Capacity (number of people) *', type: 'number', required: true },
                  { name: 'address', placeholder: 'Full Address *', type: 'text', required: true }
                ].map(field => (
                  <input
                    key={field.name}
                    name={field.name}
                    type={field.type}
                    value={form[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    required={field.required}
                    min={field.type === 'number' ? 1 : undefined}
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      border: '2px solid #e3f2fd',
                      borderRadius: '12px',
                      fontSize: '16px',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxSizing: 'border-box',
                      backgroundColor: 'rgba(255, 255, 255, 0.8)',
                      fontFamily: 'inherit'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#2093ff';
                      e.target.style.boxShadow = '0 0 0 4px rgba(32, 147, 255, 0.1)';
                      e.target.style.backgroundColor = 'white';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e3f2fd';
                      e.target.style.boxShadow = 'none';
                      e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
                    }}
                  />
                ))}
              </div>

              {/* Description Textarea */}
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Description (optional) - Additional details about the shelter"
                style={{
                  width: '100%',
                  padding: '14px 18px',
                  border: '2px solid #e3f2fd',
                  borderRadius: '12px',
                  fontSize: '16px',
                  minHeight: '100px',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  marginBottom: '24px'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#2093ff';
                  e.target.style.boxShadow = '0 0 0 4px rgba(32, 147, 255, 0.1)';
                  e.target.style.backgroundColor = 'white';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e3f2fd';
                  e.target.style.boxShadow = 'none';
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
                }}
              />

              {/* Form Buttons */}
              <div style={{ display: 'flex', gap: '16px' }}>
                <button
                  type="submit"
                  style={{
                    background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                    color: 'white',
                    border: 'none',
                    padding: '14px 28px',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
                    flex: 1
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)';
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(76, 175, 80, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 12px rgba(76, 175, 80, 0.3)';
                  }}
                >
                  {form._id ? '💾 Update Shelter' : '➕ Add Shelter'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={{
                    background: 'rgba(120, 144, 156, 0.1)',
                    color: '#546e7a',
                    border: '2px solid #90a4ae',
                    padding: '14px 28px',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    flex: 1
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'linear-gradient(135deg, #90a4ae 0%, #78909c 100%)';
                    e.target.style.color = 'white';
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 4px 12px rgba(144, 164, 174, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(120, 144, 156, 0.1)';
                    e.target.style.color = '#546e7a';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  ❌ Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Shelters Table */}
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
            Loading shelters...
          </div>
        ) : (
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
            border: '1px solid rgba(32, 147, 255, 0.15)',
            overflow: 'hidden'
          }}>
            {filteredShelters.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '60px',
                color: '#90a4ae',
                fontSize: '18px'
              }}>
                {shelters.length === 0 ? '🏠 No shelters registered yet' : '🔍 No shelters match your search criteria'}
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
                        { key: 'name', label: 'Shelter Name' },
                        { key: 'province', label: 'Province' },
                        { key: 'district', label: 'District' },
                        { key: 'town', label: 'Town' },
                        { key: 'capacity', label: 'Capacity' },
                        { key: 'address', label: 'Address' },
                        { key: 'description', label: 'Description' },
                        { key: null, label: 'Actions' }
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
                    {filteredShelters.map(s => (
                      <tr 
                        key={s._id}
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
                          🏠 {s.name}
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle',
                          color: '#37474f'
                        }}>
                          {s.province}
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle',
                          color: '#37474f'
                        }}>
                          {s.district}
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle',
                          color: '#37474f'
                        }}>
                          {s.town}
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle'
                        }}>
                          <span style={{
                            background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(76, 175, 80, 0.15) 100%)',
                            color: '#2e7d32',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontSize: '13px',
                            fontWeight: '600',
                            border: '1px solid rgba(76, 175, 80, 0.3)'
                          }}>
                            👥 {s.capacity} people
                          </span>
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
                          }} title={s.address}>
                            📍 {s.address}
                          </div>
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
                          }} title={s.description}>
                            {s.description || 'No description'}
                          </div>
                        </td>
                        <td style={{
                          padding: '16px',
                          verticalAlign: 'middle'
                        }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            {/* Edit Button */}
                            <button
                              onClick={() => openForm(s)}
                              style={{
                                background: 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)',
                                color: 'white',
                                border: 'none',
                                padding: '8px 14px',
                                borderRadius: '8px',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 2px 8px rgba(32, 147, 255, 0.3)'
                              }}
                              onMouseEnter={(e) => {
                                e.target.style.background = 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)';
                                e.target.style.transform = 'translateY(-1px)';
                                e.target.style.boxShadow = '0 4px 12px rgba(32, 147, 255, 0.4)';
                              }}
                              onMouseLeave={(e) => {
                                e.target.style.background = 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)';
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 2px 8px rgba(32, 147, 255, 0.3)';
                              }}
                            >
                              ✏️ Edit
                            </button>

                            {/* Delete Button */}
                            <button
                              onClick={() => handleDelete(s._id)}
                              style={{
                                background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
                                color: 'white',
                                border: 'none',
                                padding: '8px 14px',
                                borderRadius: '8px',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 2px 8px rgba(255, 107, 107, 0.3)'
                              }}
                              onMouseEnter={(e) => {
                                e.target.style.background = 'linear-gradient(135deg, #ee5a52 0%, #d32f2f 100%)';
                                e.target.style.transform = 'translateY(-1px)';
                                e.target.style.boxShadow = '0 4px 12px rgba(255, 107, 107, 0.4)';
                              }}
                              onMouseLeave={(e) => {
                                e.target.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)';
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 2px 8px rgba(255, 107, 107, 0.3)';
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
              </div>
            )}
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

export default Shelters;