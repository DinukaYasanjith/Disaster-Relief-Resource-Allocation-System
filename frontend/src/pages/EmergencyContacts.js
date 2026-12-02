import React, { useEffect, useState, useMemo } from "react";
import { api } from "../api/api";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function EmergencyContacts() {
  const [contacts, setContacts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", description: "", category: "" });
  const [message, setMessage] = useState("");

  // Filter and Search States
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const res = await api.get("/emergency-contacts");
      setContacts(res.data);
    } catch {
      setMessage("Failed to load contacts");
    }
  };

  // Get unique categories for filter dropdown
  const uniqueCategories = useMemo(() => {
    return [...new Set(contacts.map(contact => contact.category).filter(Boolean))].sort();
  }, [contacts]);

  // Filter and search logic
  const filteredContacts = useMemo(() => {
    let filtered = contacts.filter(contact => {
      // Search filter
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = !searchTerm || 
        contact.name?.toLowerCase().includes(searchLower) ||
        contact.phone?.toLowerCase().includes(searchLower) ||
        contact.description?.toLowerCase().includes(searchLower) ||
        contact.category?.toLowerCase().includes(searchLower);

      // Category filter
      const matchesCategory = !filters.category || contact.category === filters.category;
      
      return matchesSearch && matchesCategory;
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
  }, [contacts, searchTerm, filters, sortConfig]);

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
      category: '',
    });
    setSortConfig({ key: null, direction: 'asc' });
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleEdit = contact => {
    setEditingId(contact._id);
    setForm({ 
      name: contact.name, 
      phone: contact.phone, 
      description: contact.description || "",
      category: contact.category || ""
    });
    setMessage("");
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm({ name: "", phone: "", description: "", category: "" });
    setMessage("");
  };

  const handleDelete = async id => {
    if (!window.confirm("Delete this emergency contact?")) return;
    try {
      await api.delete(`/emergency-contacts/${id}`);
      setContacts(contacts.filter(c => c._id !== id));
      setMessage("Contact deleted successfully");
    } catch {
      setMessage("Failed to delete contact");
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setMessage("");
    try {
      if (editingId) {
        await api.put(`/emergency-contacts/${editingId}`, form);
        setContacts(contacts.map(c =>
          c._id === editingId ? { ...c, ...form } : c
        ));
        setMessage("Contact updated successfully");
      } else {
        const res = await api.post("/emergency-contacts", form);
        setContacts([...contacts, res.data]);
        setMessage("Contact added successfully");
      }
      setEditingId(null);
      setForm({ name: "", phone: "", description: "", category: "" });
    } catch {
      setMessage("Failed to save contact");
    }
  };

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Service Name', 'Phone Number', 'Category', 'Description'];
    const csvData = filteredContacts.map(contact => [
      contact.name || '',
      contact.phone || '',
      contact.category || '',
      (contact.description || '').replace(/[",\r\n]/g, ' ')
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `emergency_contacts_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to PDF
  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      
      doc.setFontSize(20);
      doc.setTextColor('#d90429');
      doc.setFont('helvetica', 'bold');
      doc.text('Emergency Contacts Directory', 14, 20);
      
      doc.setFontSize(12);
      doc.setTextColor('#000');
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
      doc.text(`Total Contacts: ${filteredContacts.length}`, 14, 38);
      
      const tableData = filteredContacts.map(contact => [
        contact.name || '',
        contact.phone || '',
        contact.category || '',
        (contact.description || '').substring(0, 80) + (contact.description?.length > 80 ? '...' : '')
      ]);
      
      autoTable(doc, {
        startY: 45,
        head: [['Service Name', 'Phone Number', 'Category', 'Description']],
        body: tableData,
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [33, 150, 243], textColor: 255 },
        alternateRowStyles: { fillColor: [245, 245, 245] },
        margin: { top: 45, left: 14, right: 14 },
        columnStyles: {
          0: { cellWidth: 40 }, // Service Name
          1: { cellWidth: 30 }, // Phone Number  
          2: { cellWidth: 25 }, // Category
          3: { cellWidth: 'auto' } // Description
        }
      });
      
      doc.save(`emergency_contacts_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF report');
    }
  };

  // Export selected contacts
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

  const getCategoryIcon = (category) => {
    const icons = {
      'Police': '🚔',
      'Fire Department': '🚒',
      'Medical/Ambulance': '🚑',
      'Hospital': '🏥',
      'Disaster Management': '🌪️',
      'Utility': '⚡',
      'Government': '🏛️',
      'Other': '📞'
    };
    return icons[category] || icons['Other'];
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f8ff 0%, #e3f2fd 50%, #e1f5fe 100%)',
      padding: '40px 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{
        maxWidth: '1200px',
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
            ☎️ Emergency Contacts
          </h1>
          <p style={{
            fontSize: '1.2rem',
            color: '#546e7a',
            fontWeight: '400'
          }}>
            Manage critical emergency contact numbers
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
          {/* Search Bar and Controls */}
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
                placeholder="🔍 Search contacts (name, phone, category, description...)"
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
            
            {/* Control Buttons */}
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

              <button
                onClick={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
                style={{
                  background: 'rgba(32, 147, 255, 0.1)',
                  color: '#1565c0',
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
                {viewMode === 'list' ? '⊞ Grid View' : '☰ List View'}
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
              {/* Category Filter */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#37474f',
                  marginBottom: '6px'
                }}>
                  Category
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({...filters, category: e.target.value})}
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
                  <option value="">All Categories</option>
                  {uniqueCategories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              {/* Sort Options */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#37474f',
                  marginBottom: '6px'
                }}>
                  Sort By
                </label>
                <select
                  value={`${sortConfig.key}-${sortConfig.direction}`}
                  onChange={(e) => {
                    const [key, direction] = e.target.value.split('-');
                    setSortConfig({ key: key === 'null' ? null : key, direction });
                  }}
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
                  <option value="null-asc">Default</option>
                  <option value="name-asc">Name A-Z</option>
                  <option value="name-desc">Name Z-A</option>
                  <option value="category-asc">Category A-Z</option>
                  <option value="category-desc">Category Z-A</option>
                </select>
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
            📊 Showing {filteredContacts.length} of {contacts.length} emergency contacts
            {(searchTerm || Object.values(filters).some(f => f)) && (
              <span style={{ color: '#4caf50', marginLeft: '8px' }}>
                (filtered)
              </span>
            )}
          </div>
        </div>

        {/* Add/Edit Form */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          padding: '32px',
          boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
          border: '1px solid rgba(32, 147, 255, 0.15)',
          marginBottom: '24px'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: '700',
            color: '#263238',
            marginBottom: '24px',
            letterSpacing: '0.3px'
          }}>
            {editingId ? '✏️ Edit Contact' : '➕ Add New Contact'}
          </h2>

          <form onSubmit={handleSubmit}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px',
              marginBottom: '24px'
            }}>
              {/* Service Name Input */}
              <input
                name="name"
                placeholder="Service Name (e.g., Ambulance, Fire Department) *"
                value={form.name}
                onChange={handleChange}
                required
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

              {/* Phone Number Input */}
              <input
                name="phone"
                placeholder="Phone Number *"
                value={form.phone}
                onChange={handleChange}
                required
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

              {/* Category Select */}
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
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
              >
                <option value="">Select Category</option>
                <option value="Police">🚔 Police</option>
                <option value="Fire Department">🚒 Fire Department</option>
                <option value="Medical/Ambulance">🚑 Medical/Ambulance</option>
                <option value="Hospital">🏥 Hospital</option>
                <option value="Disaster Management">🌪️ Disaster Management</option>
                <option value="Utility">⚡ Utility</option>
                <option value="Government">🏛️ Government</option>
                <option value="Other">📞 Other</option>
              </select>

              {/* Description Input */}
              <input
                name="description"
                placeholder="Description (optional)"
                value={form.description}
                onChange={handleChange}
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
            </div>

            {/* Form Buttons */}
            <div style={{ display: 'flex', gap: '16px' }}>
              <button
                type="submit"
                style={{
                  background: 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '14px 28px',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: '0 4px 12px rgba(32, 147, 255, 0.3)',
                  flex: editingId ? 1 : 'none'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)';
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(32, 147, 255, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(32, 147, 255, 0.3)';
                }}
              >
                {editingId ? '💾 Update Contact' : '➕ Add Contact'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancel}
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
              )}
            </div>
          </form>
        </div>

        {/* Success/Error Message */}
        {message && (
          <div style={{
            backgroundColor: message.includes('Failed') ? '#ffebee' : message.includes('deleted') ? '#fff3e0' : 'rgba(76, 175, 80, 0.1)',
            color: message.includes('Failed') ? '#c62828' : message.includes('deleted') ? '#ef6c00' : '#2e7d32',
            border: `2px solid ${message.includes('Failed') ? '#f44336' : message.includes('deleted') ? '#ff9800' : '#4caf50'}`,
            padding: '16px 20px',
            borderRadius: '12px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            fontWeight: '600'
          }}>
            <span style={{marginRight: '8px'}}>
              {message.includes('Failed') ? '❌' : message.includes('deleted') ? '🗑️' : '✅'}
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

        {/* Emergency Contacts List */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          boxShadow: '0 20px 40px rgba(32, 147, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04)',
          border: '1px solid rgba(32, 147, 255, 0.15)',
          overflow: 'hidden'
        }}>
          {filteredContacts.length === 0 ? (
            <div style={{
              padding: '60px 40px',
              textAlign: 'center',
              color: '#90a4ae'
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📱</div>
              <p style={{ fontSize: '1.1rem', margin: 0 }}>
                {contacts.length === 0 ? 'No emergency contacts added yet' : 'No contacts match your search criteria'}
              </p>
            </div>
          ) : (
            <div style={{
              display: viewMode === 'grid' ? 'grid' : 'block',
              gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(350px, 1fr))' : 'none',
              gap: viewMode === 'grid' ? '20px' : '0',
              padding: viewMode === 'grid' ? '20px' : '0'
            }}>
              {filteredContacts.map((c, index) => (
                <div
                  key={c._id}
                  style={{
                    padding: viewMode === 'grid' ? '24px' : '24px 32px',
                    borderBottom: viewMode === 'grid' ? 'none' : (index < filteredContacts.length - 1 ? '1px solid rgba(32, 147, 255, 0.1)' : 'none'),
                    border: viewMode === 'grid' ? '1px solid rgba(32, 147, 255, 0.15)' : 'none',
                    borderRadius: viewMode === 'grid' ? '16px' : '0',
                    background: viewMode === 'grid' ? 'rgba(255, 255, 255, 0.8)' : 'transparent',
                    display: 'flex',
                    flexDirection: viewMode === 'grid' ? 'column' : 'row',
                    justifyContent: 'space-between',
                    alignItems: viewMode === 'grid' ? 'stretch' : 'center',
                    transition: 'all 0.3s ease',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = viewMode === 'grid' ? 'rgba(255, 255, 255, 1)' : 'rgba(32, 147, 255, 0.04)';
                    e.currentTarget.style.paddingLeft = viewMode === 'grid' ? '24px' : '40px';
                    if (viewMode === 'grid') {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 8px 25px rgba(32, 147, 255, 0.15)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = viewMode === 'grid' ? 'rgba(255, 255, 255, 0.8)' : 'transparent';
                    e.currentTarget.style.paddingLeft = viewMode === 'grid' ? '24px' : '32px';
                    if (viewMode === 'grid') {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }
                  }}
                >
                  {/* Contact Info */}
                  <div style={{ flex: 1, marginBottom: viewMode === 'grid' ? '16px' : '0' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      marginBottom: '8px'
                    }}>
                      <span style={{
                        fontSize: '1.5rem',
                        marginRight: '12px'
                      }}>
                        {getCategoryIcon(c.category)}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <h3 style={{
                            fontSize: '1.2rem',
                            fontWeight: '700',
                            color: '#263238',
                            margin: 0,
                            letterSpacing: '0.3px'
                          }}>
                            {c.name}
                          </h3>
                          {c.category && (
                            <span style={{
                              background: 'rgba(32, 147, 255, 0.1)',
                              color: '#1976d2',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              fontSize: '11px',
                              fontWeight: '600',
                              border: '1px solid rgba(32, 147, 255, 0.2)'
                            }}>
                              {c.category}
                            </span>
                          )}
                        </div>
                        <a
                          href={`tel:${c.phone}`}
                          style={{
                            fontSize: '1.1rem',
                            color: '#1976d2',
                            textDecoration: 'none',
                            fontWeight: '600',
                            padding: '6px 12px',
                            background: 'rgba(32, 147, 255, 0.1)',
                            borderRadius: '16px',
                            border: '1px solid rgba(32, 147, 255, 0.2)',
                            transition: 'all 0.3s ease',
                            display: 'inline-block'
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
                          📞 {c.phone}
                        </a>
                      </div>
                    </div>
                    {c.description && (
                      <p style={{
                        fontSize: '0.95rem',
                        color: '#546e7a',
                        margin: '8px 0 0 44px',
                        fontStyle: 'italic',
                        lineHeight: '1.4'
                      }}>
                        💡 {c.description}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div style={{ 
                    display: 'flex', 
                    gap: '12px', 
                    marginLeft: viewMode === 'grid' ? '0' : '20px',
                    justifyContent: viewMode === 'grid' ? 'stretch' : 'flex-end'
                  }}>
                    {/* Edit Button */}
                    <button
                      onClick={() => handleEdit(c)}
                      style={{
                        background: 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)',
                        color: 'white',
                        border: 'none',
                        padding: '10px 16px',
                        borderRadius: '10px',
                        fontSize: '14px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 3px 10px rgba(32, 147, 255, 0.3)',
                        flex: viewMode === 'grid' ? 1 : 'none'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)';
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 6px 15px rgba(32, 147, 255, 0.4)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = 'linear-gradient(135deg, #2093ff 0%, #1976d2 100%)';
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 3px 10px rgba(32, 147, 255, 0.3)';
                      }}
                    >
                      ✏️ Edit
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(c._id)}
                      style={{
                        background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
                        color: 'white',
                        border: 'none',
                        padding: '10px 16px',
                        borderRadius: '10px',
                        fontSize: '14px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 3px 10px rgba(255, 107, 107, 0.3)',
                        flex: viewMode === 'grid' ? 1 : 'none'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = 'linear-gradient(135deg, #ee5a52 0%, #d32f2f 100%)';
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 6px 15px rgba(255, 107, 107, 0.4)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)';
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 3px 10px rgba(255, 107, 107, 0.3)';
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EmergencyContacts;