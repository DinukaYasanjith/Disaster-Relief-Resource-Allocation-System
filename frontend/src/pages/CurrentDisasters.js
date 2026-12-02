import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../api/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function CurrentDisasters() {
  const [disasters, setDisasters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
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
  
  // Edit Modal States
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingDisaster, setEditingDisaster] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    type: '',
    province: '',
    district: '',
    town: '',
    date: '',
    time: '',
    description: ''
  });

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
      console.error('Error fetching disasters:', err);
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

  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(20);
      doc.setTextColor('#d90429');
      doc.setFont('helvetica', 'bold');
      doc.text('Disasters Summary Report', 14, 20);
      
      // Date and summary
      doc.setFontSize(12);
      doc.setTextColor('#000');
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 35);
      doc.text(`Total Disasters: ${filteredAndSortedDisasters.length}`, 14, 45);
      
      // Table data
      const tableData = filteredAndSortedDisasters.map(d => [
        d.title,
        d.type,
        `${d.province}, ${d.district}`,
        d.date,
        d.time,
        (d.description || '').substring(0, 50) + (d.description?.length > 50 ? '...' : '')
      ]);
      
      // Add table
      autoTable(doc, {
        head: [['Title', 'Type', 'Location', 'Date', 'Time', 'Description']],
        body: tableData,
        startY: 55,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [33, 150, 243] }
      });
      
      doc.save(`disasters_summary_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Failed to generate PDF report');
    }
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

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this disaster?')) return;
    setDeleting(id);
    try {
      await api.delete(`/disasters/${id}`);
      setDisasters(disasters.filter(d => d._id !== id));
    } catch (err) {
      console.error('Error deleting disaster:', err);
      alert('Delete failed! Please try again.');
    }
    setDeleting(null);
  };

  const handleUpdate = (disaster) => {
    setEditingDisaster(disaster);
    setEditForm({
      title: disaster.title || '',
      type: disaster.type || '',
      province: disaster.province || '',
      district: disaster.district || '',
      town: disaster.town || '',
      date: disaster.date || '',
      time: disaster.time || '',
      description: disaster.description || ''
    });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    // Client-side validation
    const requiredFields = ['title', 'type', 'province', 'district', 'town', 'date', 'time'];
    const missingFields = requiredFields.filter(field => !editForm[field]?.trim());
    
    if (missingFields.length > 0) {
      alert(`Please fill in all required fields: ${missingFields.join(', ')}`);
      return;
    }

    setUpdating(true);
    try {
      console.log('Updating disaster with data:', editForm);
      const res = await api.put(`/disasters/${editingDisaster._id}`, editForm);
      
      // Update the disasters list with the updated disaster
      setDisasters(disasters.map(d => 
        d._id === editingDisaster._id ? res.data : d
      ));
      
      setEditModalOpen(false);
      setEditingDisaster(null);
      alert('Disaster updated successfully!');
    } catch (err) {
      console.error('Update error:', err);
      const errorMessage = err.response?.data?.message || 'Failed to update disaster';
      alert(`Update failed: ${errorMessage}`);
    }
    setUpdating(false);
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setEditingDisaster(null);
    setEditForm({
      title: '',
      type: '',
      province: '',
      district: '',
      town: '',
      date: '',
      time: '',
      description: ''
    });
  };

  const generateSinglePDF = (disaster) => {
    try {
      const doc = new jsPDF();

      doc.setFontSize(20);
      doc.setTextColor('#d90429');
      doc.setFont('helvetica', 'bold');
      doc.text('Disaster Detail Report', 14, 20);

      doc.setFontSize(12);
      doc.setTextColor('#000');
      doc.setFont('helvetica', 'normal');

      doc.text(`Title: ${disaster.title}`, 14, 35);
      doc.text(`Type: ${disaster.type}`, 14, 43);
      doc.text(`Location: ${disaster.province}, ${disaster.district}, ${disaster.town}`, 14, 51);
      doc.text(`Date: ${disaster.date}    Time: ${disaster.time}`, 14, 59);

      doc.setFont(undefined, 'bold');
      doc.text('Description:', 14, 70);
      doc.setFont(undefined, 'normal');
      const descriptionLines = doc.splitTextToSize(disaster.description || 'No description provided', 180);
      doc.text(descriptionLines, 14, 78);

      doc.setFont(undefined, 'bold');
      doc.text('Special Notes / Emergency Actions:', 14, 98 + descriptionLines.length * 4);
      doc.setFont(undefined, 'normal');
      doc.text('- [Add actions taken or notes here manually after print]', 14, 106 + descriptionLines.length * 4);

      if (disaster.photos?.length > 0) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = `http://localhost:5000/${disaster.photos[0].replace(/\\/g, '/')}`;
        img.onload = () => {
          doc.addImage(img, 'JPEG', 14, 120 + descriptionLines.length * 4, 60, 60);
          doc.save(`${disaster.title.replace(/[^a-z0-9]/gi, '_')}_Report.pdf`);
        };
        img.onerror = () => {
          // Save without image if image fails to load
          doc.save(`${disaster.title.replace(/[^a-z0-9]/gi, '_')}_Report.pdf`);
        };
      } else {
        doc.save(`${disaster.title.replace(/[^a-z0-9]/gi, '_')}_Report.pdf`);
      }
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Failed to generate PDF report');
    }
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

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '40px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f8ff 0%, #e3f2fd 50%, #e1f5fe 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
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
          Current Disasters
        </h1>
        <p style={{
          fontSize: '1.2rem',
          color: '#546e7a',
          fontWeight: '400'
        }}>
          Monitor and manage active disaster situations
        </p>
      </div>

      {/* Search and Filter Controls */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
        border: '1px solid rgba(32, 147, 255, 0.15)',
        marginBottom: '30px'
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

          {/* Export Buttons */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={exportToCSV}
              style={{
                background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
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
                boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 25px rgba(76, 175, 80, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(76, 175, 80, 0.3)';
              }}
            >
              📊 Export CSV
            </button>
            
            <button
              onClick={exportToPDF}
              style={{
                background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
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
                boxShadow: '0 4px 12px rgba(255, 152, 0, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 25px rgba(255, 152, 0, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(255, 152, 0, 0.3)';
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
                padding: '12px 18px',
                borderRadius: '10px',
                fontSize: '0.9rem',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              🔧 {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>
        </div>

        {/* Expandable Filters */}
        {showFilters && (
          <div style={{
            borderTop: '1px solid rgba(32, 147, 255, 0.1)',
            paddingTop: '20px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px'
          }}>
            {/* Type Filter */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '0.9rem',
                fontWeight: '600',
                color: '#546e7a',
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
                  border: '2px solid rgba(32, 147, 255, 0.2)',
                  background: 'rgba(32, 147, 255, 0.05)',
                  color: '#263238',
                  fontSize: '0.9rem',
                  outline: 'none'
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
                color: '#546e7a',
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
                  border: '2px solid rgba(32, 147, 255, 0.2)',
                  background: 'rgba(32, 147, 255, 0.05)',
                  color: '#263238',
                  fontSize: '0.9rem',
                  outline: 'none'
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
                color: '#546e7a',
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
                  border: '2px solid rgba(32, 147, 255, 0.2)',
                  background: 'rgba(32, 147, 255, 0.05)',
                  color: '#263238',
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
                color: '#546e7a',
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
                  border: '2px solid rgba(32, 147, 255, 0.2)',
                  background: 'rgba(32, 147, 255, 0.05)',
                  color: '#263238',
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
                color: '#546e7a',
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
                  border: '2px solid rgba(32, 147, 255, 0.2)',
                  background: 'rgba(32, 147, 255, 0.05)',
                  color: '#263238',
                  fontSize: '0.9rem',
                  outline: 'none'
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
                color: '#546e7a',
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
                  border: '2px solid rgba(32, 147, 255, 0.2)',
                  background: 'rgba(32, 147, 255, 0.1)',
                  color: '#1565c0',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  outline: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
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
          borderTop: '1px solid rgba(32, 147, 255, 0.1)',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{
            fontSize: '1rem',
            color: '#546e7a',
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
                background: 'rgba(244, 67, 54, 0.1)',
                color: '#c62828',
                border: '2px solid rgba(244, 67, 54, 0.2)',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '0.9rem',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#ff6b6b';
                e.target.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(244, 67, 54, 0.1)';
                e.target.style.color = '#c62828';
              }}
            >
              🗑️ Clear All Filters
            </button>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          backdropFilter: 'blur(8px)'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '30px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 30px 60px rgba(0, 0, 0, 0.3)'
          }}>
            <h2 style={{
              fontSize: '1.8rem',
              fontWeight: '700',
              color: '#1565c0',
              marginBottom: '24px',
              textAlign: 'center'
            }}>
              Update Disaster
            </h2>

            <form onSubmit={handleEditSubmit}>
              {/* Title */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: '#37474f',
                  marginBottom: '8px'
                }}>
                  Title *
                </label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '2px solid rgba(32, 147, 255, 0.2)',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2093ff'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)'}
                  required
                />
              </div>

              {/* Type */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: '#37474f',
                  marginBottom: '8px'
                }}>
                  Type *
                </label>
                <select
                  value={editForm.type}
                  onChange={(e) => setEditForm({...editForm, type: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '2px solid rgba(32, 147, 255, 0.2)',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.3s',
                    backgroundColor: 'white'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2093ff'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)'}
                  required
                >
                  <option value="">Select disaster type</option>
                  <option value="flood">Flood</option>
                  <option value="landslide">Landslide</option>
                  <option value="cyclone">Cyclone</option>
                  <option value="earthquake">Earthquake</option>
                  <option value="fire">Fire</option>
                  <option value="drought">Drought</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Location Fields */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: '#37474f',
                    marginBottom: '8px'
                  }}>
                    Province *
                  </label>
                  <input
                    type="text"
                    value={editForm.province}
                    onChange={(e) => setEditForm({...editForm, province: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      border: '2px solid rgba(32, 147, 255, 0.2)',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.3s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2093ff'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)'}
                    required
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: '#37474f',
                    marginBottom: '8px'
                  }}>
                    District *
                  </label>
                  <input
                    type="text"
                    value={editForm.district}
                    onChange={(e) => setEditForm({...editForm, district: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      border: '2px solid rgba(32, 147, 255, 0.2)',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.3s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2093ff'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)'}
                    required
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: '#37474f',
                    marginBottom: '8px'
                  }}>
                    Town *
                  </label>
                  <input
                    type="text"
                    value={editForm.town}
                    onChange={(e) => setEditForm({...editForm, town: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      border: '2px solid rgba(32, 147, 255, 0.2)',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.3s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2093ff'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)'}
                    required
                  />
                </div>
              </div>

              {/* Date and Time */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: '#37474f',
                    marginBottom: '8px'
                  }}>
                    Date *
                  </label>
                  <input
                    type="date"
                    value={editForm.date}
                    onChange={(e) => setEditForm({...editForm, date: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      border: '2px solid rgba(32, 147, 255, 0.2)',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.3s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2093ff'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)'}
                    required
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: '#37474f',
                    marginBottom: '8px'
                  }}>
                    Time *
                  </label>
                  <input
                    type="time"
                    value={editForm.time}
                    onChange={(e) => setEditForm({...editForm, time: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      border: '2px solid rgba(32, 147, 255, 0.2)',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.3s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2093ff'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)'}
                    required
                  />
                </div>
              </div>

              {/* Description */}
              <div style={{ marginBottom: '30px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: '#37474f',
                  marginBottom: '8px'
                }}>
                  Description
                </label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                  rows="4"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '2px solid rgba(32, 147, 255, 0.2)',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.3s',
                    resize: 'vertical'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2093ff'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)'}
                  placeholder="Optional: Add additional details about the disaster"
                />
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={updating}
                  style={{
                    background: 'rgba(255, 107, 107, 0.1)',
                    color: '#d32f2f',
                    border: '2px solid rgba(255, 107, 107, 0.3)',
                    padding: '12px 24px',
                    borderRadius: '12px',
                    fontSize: '1rem',
                    fontWeight: '600',
                    cursor: updating ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s',
                    opacity: updating ? 0.6 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (!updating) {
                      e.target.style.background = '#ff6b6b';
                      e.target.style.color = 'white';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!updating) {
                      e.target.style.background = 'rgba(255, 107, 107, 0.1)';
                      e.target.style.color = '#d32f2f';
                    }
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  style={{
                    background: updating 
                      ? 'rgba(76, 175, 80, 0.5)' 
                      : 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '12px',
                    fontSize: '1rem',
                    fontWeight: '600',
                    cursor: updating ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  {updating && (
                    <span style={{
                      display: 'inline-block',
                      width: '16px',
                      height: '16px',
                      border: '2px solid transparent',
                      borderTop: '2px solid white',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }}></span>
                  )}
                  {updating ? 'Updating...' : 'Update Disaster'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal for enlarged image */}
      {modalImage && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            backdropFilter: 'blur(8px)'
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
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
              transition: 'all 0.3s ease'
            }}
            onClick={e => e.stopPropagation()}
          />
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
          padding: '40px',
          background: 'rgba(255, 255, 255, 0.8)',
          borderRadius: '16px',
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{
            display: 'inline-block',
            width: '24px',
            height: '24px',
            border: '3px solid rgba(32, 147, 255, 0.3)',
            borderTop: '3px solid #2093ff',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            marginRight: '12px'
          }}></div>
          Loading disasters...
        </div>
      )}

      {/* No Disasters Alert */}
      {!loading && disasters.length === 0 && (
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
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📊</div>
          No disasters reported yet.
        </div>
      )}

      {/* No Search Results */}
      {!loading && disasters.length > 0 && filteredAndSortedDisasters.length === 0 && (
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
          No disasters found matching current filters
          <br />
          <button
            onClick={clearFilters}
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
            Clear all filters
          </button>
        </div>
      )}

      {/* Disasters Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '30px',
        marginTop: '20px'
      }}>
        {filteredAndSortedDisasters.map(d => (
          <div key={d._id} style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '28px',
            boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
            border: '1px solid rgba(32, 147, 255, 0.15)',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            position: 'relative',
            overflow: 'hidden',
            height: 'fit-content'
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
            {/* Type Tag */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '25px',
              fontSize: '0.9rem',
              fontWeight: '600',
              marginBottom: '16px',
              boxShadow: '0 4px 12px rgba(255, 107, 107, 0.3)'
            }}>
              <span>{getTypeIcon(d.type)}</span>
              <span style={{textTransform: 'capitalize'}}>{d.type}</span>
            </div>

            {/* Title */}
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '700',
              color: '#d32f2f',
              marginBottom: '16px',
              lineHeight: '1.3',
              letterSpacing: '0.3px'
            }}>
              {d.title}
            </h2>

            {/* Location and Date Info */}
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px'
            }}>
              <span style={{
                background: 'linear-gradient(135deg, rgba(32, 147, 255, 0.08) 0%, rgba(32, 147, 255, 0.12) 100%)',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '0.85rem',
                fontWeight: '600',
                color: '#1565c0',
                border: '1px solid rgba(32, 147, 255, 0.2)'
              }}>
                <strong>Location:</strong> {d.province}, {d.district}, {d.town}
              </span>
              <span style={{
                background: 'linear-gradient(135deg, rgba(32, 147, 255, 0.08) 0%, rgba(32, 147, 255, 0.12) 100%)',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '0.85rem',
                fontWeight: '600',
                color: '#1565c0',
                border: '1px solid rgba(32, 147, 255, 0.2)'
              }}>
                <strong>Date:</strong> {d.date}
              </span>
              <span style={{
                background: 'linear-gradient(135deg, rgba(32, 147, 255, 0.08) 0%, rgba(32, 147, 255, 0.12) 100%)',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '0.85rem',
                fontWeight: '600',
                color: '#1565c0',
                border: '1px solid rgba(32, 147, 255, 0.2)'
              }}>
                <strong>Time:</strong> {d.time}
              </span>
            </div>

            {/* Description */}
            <p style={{
              fontSize: '1rem',
              lineHeight: '1.6',
              color: '#37474f',
              marginBottom: '20px'
            }}>
              {d.description || 'No description provided'}
            </p>

            {/* Photos */}
            {d.photos && d.photos.length > 0 && (
              <div style={{
                display: 'flex',
                gap: '12px',
                flexWrap: 'wrap',
                marginBottom: '20px'
              }}>
                {d.photos.map((src, idx) => (
                  <img
                    key={idx}
                    src={`http://localhost:5000/${src.replace(/\\/g, '/')}`}
                    alt=""
                    style={{
                      width: '90px',
                      height: '90px',
                      objectFit: 'cover',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      border: '2px solid rgba(32, 147, 255, 0.2)',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                    }}
                    onClick={() => setModalImage(`http://localhost:5000/${src.replace(/\\/g, '/')}`)}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'scale(1.05)';
                      e.target.style.boxShadow = '0 8px 25px rgba(32, 147, 255, 0.3)';
                      e.target.style.borderColor = '#2093ff';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'scale(1)';
                      e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                      e.target.style.borderColor = 'rgba(32, 147, 255, 0.2)';
                    }}
                  />
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: '12px',
              marginTop: '20px'
            }}>
              {/* Update Button */}
              <button
                onClick={() => handleUpdate(d)}
                style={{
                  background: 'rgba(76, 175, 80, 0.1)',
                  color: '#388e3c',
                  border: '2px solid #4caf50',
                  padding: '12px 20px',
                  borderRadius: '12px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: '0 4px 12px rgba(76, 175, 80, 0.2)',
                  flex: 1
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)';
                  e.target.style.color = 'white';
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(76, 175, 80, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(76, 175, 80, 0.1)';
                  e.target.style.color = '#388e3c';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(76, 175, 80, 0.2)';
                }}
              >
                ✏️ Update
              </button>

              {/* Delete Button */}
              <button
                onClick={() => handleDelete(d._id)}
                disabled={deleting === d._id}
                style={{
                  background: deleting === d._id
                    ? 'linear-gradient(135deg, #90a4ae 0%, #78909c 100%)'
                    : 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: '12px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: deleting === d._id ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: deleting === d._id
                    ? '0 4px 12px rgba(0, 0, 0, 0.1)'
                    : '0 4px 12px rgba(255, 107, 107, 0.3)',
                  flex: 1
                }}
                onMouseEnter={(e) => {
                  if (deleting !== d._id) {
                    e.target.style.background = 'linear-gradient(135deg, #ee5a52 0%, #d32f2f 100%)';
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(255, 107, 107, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (deleting !== d._id) {
                    e.target.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 12px rgba(255, 107, 107, 0.3)';
                  }
                }}
              >
                {deleting === d._id ? (
                  <>
                    <span style={{
                      display: 'inline-block',
                      width: '16px',
                      height: '16px',
                      border: '2px solid transparent',
                      borderTop: '2px solid white',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                      marginRight: '8px'
                    }}></span>
                    Deleting...
                  </>
                ) : (
                  <>🗑️ Delete</>
                )}
              </button>

              {/* Generate Report Button */}
              <button
                onClick={() => generateSinglePDF(d)}
                style={{
                  background: 'rgba(32, 147, 255, 0.1)',
                  color: '#1565c0',
                  border: '2px solid #2093ff',
                  padding: '12px 20px',
                  borderRadius: '12px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: '0 4px 12px rgba(32, 147, 255, 0.2)',
                  flex: 1
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)';
                  e.target.style.color = 'white';
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(32, 147, 255, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(32, 147, 255, 0.1)';
                  e.target.style.color = '#1565c0';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(32, 147, 255, 0.2)';
                }}
              >
                📝 Generate Report
              </button>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default CurrentDisasters;