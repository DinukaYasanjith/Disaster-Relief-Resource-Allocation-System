import React, { useEffect, useState } from 'react';
import { api } from '../api/api';

function EmergencyContactsUser() {
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  useEffect(() => {
    api.get('/emergency-contacts')
      .then(res => {
        setContacts(res.data);
        setFilteredContacts(res.data);
      })
      .catch(() => alert('Error loading contacts'));
  }, []);

  // Filter and search logic
  useEffect(() => {
    let filtered = contacts;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(contact =>
        contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.phone.includes(searchTerm) ||
        (contact.description && contact.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply category filter (assuming contacts might have categories)
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(contact =>
        contact.category?.toLowerCase() === selectedFilter.toLowerCase()
      );
    }

    setFilteredContacts(filtered);
  }, [contacts, searchTerm, selectedFilter]);

  // Get unique categories for filter options
  const getCategories = () => {
    const categories = contacts.map(contact => contact.category).filter(Boolean);
    return [...new Set(categories)];
  };

  // Export functions
  const exportToCSV = () => {
    const headers = ['Name', 'Phone', 'Description', 'Category'];
    const csvContent = [
      headers.join(','),
      ...filteredContacts.map(contact => [
        `"${contact.name}"`,
        `"${contact.phone}"`,
        `"${contact.description || ''}"`,
        `"${contact.category || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'emergency-contacts.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToJSON = () => {
    const jsonContent = JSON.stringify(filteredContacts, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'emergency-contacts.json';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const printContacts = () => {
    const printWindow = window.open('', '_blank');
    const printContent = `
      <html>
        <head>
          <title>Emergency Contacts</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .contact { margin-bottom: 20px; padding: 10px; border: 1px solid #ccc; }
            .contact-name { font-weight: bold; font-size: 18px; }
            .contact-phone { color: #0066cc; font-size: 16px; }
            .contact-description { color: #666; font-style: italic; }
          </style>
        </head>
        <body>
          <h1>Emergency Contacts</h1>
          ${filteredContacts.map(contact => `
            <div class="contact">
              <div class="contact-name">${contact.name}</div>
              <div class="contact-phone">${contact.phone}</div>
              ${contact.description ? `<div class="contact-description">${contact.description}</div>` : ''}
            </div>
          `).join('')}
        </body>
      </html>
    `;
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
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
          .contact-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 40px rgba(135, 206, 235, 0.25);
            border-color: rgba(135, 206, 235, 0.6);
          }
          
          .contact-card:before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
            transform: translateX(-100%);
            transition: transform 0.6s;
          }
          
          .contact-card:hover:before {
            transform: translateX(100%);
          }
          
          .phone-number {
            transition: all 0.3s ease;
          }
          
          .phone-number:hover {
            color: #1565c0 !important;
            text-decoration: underline;
            cursor: pointer;
          }

          .search-input {
            border: 2px solid rgba(135, 206, 235, 0.3);
            transition: all 0.3s ease;
          }

          .search-input:focus {
            outline: none;
            border-color: rgba(135, 206, 235, 0.6);
            box-shadow: 0 0 15px rgba(135, 206, 235, 0.2);
          }

          .filter-select {
            border: 2px solid rgba(135, 206, 235, 0.3);
            transition: all 0.3s ease;
          }

          .filter-select:focus {
            outline: none;
            border-color: rgba(135, 206, 235, 0.6);
            box-shadow: 0 0 15px rgba(135, 206, 235, 0.2);
          }

          .export-button {
            transition: all 0.3s ease;
          }

          .export-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(135, 206, 235, 0.3);
          }
        `}
      </style>

      <div style={{
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '60px'
        }}>
          <h2 style={{
            fontSize: '3.5rem',
            fontWeight: '900',
            color: 'white',
            textShadow: '0 4px 8px rgba(0,0,0,0.2)',
            marginBottom: '20px',
            letterSpacing: '1px'
          }}>
            📞 Emergency Contacts
          </h2>
          <p style={{
            fontSize: '1.3rem',
            color: 'rgba(255,255,255,0.9)',
            fontWeight: '500',
            letterSpacing: '0.5px',
            textShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            Important numbers for immediate assistance
          </p>
        </div>

        {/* Search and Filter Section */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '40px',
          boxShadow: '0 10px 30px rgba(135, 206, 235, 0.15)',
          border: '2px solid rgba(135, 206, 235, 0.2)',
          backdropFilter: 'blur(10px)'
        }}>
          {/* Search Bar */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '1rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px'
            }}>
              🔍 Search Contacts
            </label>
            <input
              type="text"
              placeholder="Search by name, phone, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '12px',
                fontSize: '1rem',
                backgroundColor: 'white',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Filters and Export Row */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            {/* Category Filter */}
            <div style={{ flex: '1', minWidth: '200px' }}>
              <label style={{
                display: 'block',
                fontSize: '1rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '8px'
              }}>
                📋 Filter by Category
              </label>
              <select
                value={selectedFilter}
                onChange={(e) => setSelectedFilter(e.target.value)}
                className="filter-select"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  fontSize: '1rem',
                  backgroundColor: 'white',
                  boxSizing: 'border-box'
                }}
              >
                <option value="all">All Categories</option>
                {getCategories().map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Export Options */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '1rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '8px'
              }}>
                📤 Export Options
              </label>
              <div style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap'
              }}>
                <button
                  onClick={exportToCSV}
                  className="export-button"
                  style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: 'white',
                    border: 'none',
                    padding: '10px 16px',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                  }}
                >
                  📊 CSV
                </button>
                <button
                  onClick={exportToJSON}
                  className="export-button"
                  style={{
                    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                    color: 'white',
                    border: 'none',
                    padding: '10px 16px',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                  }}
                >
                  📋 JSON
                </button>
                <button
                  onClick={printContacts}
                  className="export-button"
                  style={{
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                    color: 'white',
                    border: 'none',
                    padding: '10px 16px',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
                  }}
                >
                  🖨️ Print
                </button>
              </div>
            </div>
          </div>

          {/* Results Counter */}
          <div style={{
            marginTop: '16px',
            padding: '8px 16px',
            background: 'rgba(135, 206, 235, 0.1)',
            borderRadius: '8px',
            fontSize: '0.9rem',
            color: '#374151',
            fontWeight: '500'
          }}>
            📈 Showing {filteredContacts.length} of {contacts.length} contacts
          </div>
        </div>

        {/* Emergency Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          color: 'white',
          padding: '20px 24px',
          borderRadius: '16px',
          marginBottom: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 25px rgba(239, 68, 68, 0.3)',
          border: '2px solid rgba(255, 255, 255, 0.2)'
        }}>
          <span style={{marginRight: '12px', fontSize: '1.5rem'}}>🚨</span>
          <span style={{fontWeight: '600', fontSize: '1.1rem'}}>
            In case of emergency, call these numbers immediately
          </span>
        </div>

        {/* Contacts List */}
        {filteredContacts.length === 0 ? (
          <div style={{
            background: 'rgba(255, 255, 255, 0.9)',
            padding: '60px',
            borderRadius: '20px',
            textAlign: 'center',
            border: '2px solid rgba(135, 206, 235, 0.3)',
            boxShadow: '0 15px 35px rgba(135, 206, 235, 0.2)'
          }}>
            <div style={{
              fontSize: '3rem',
              marginBottom: '20px'
            }}>
              {contacts.length === 0 ? '📱' : '🔍'}
            </div>
            <div style={{
              fontSize: '1.2rem',
              color: '#6b7280',
              fontWeight: '500'
            }}>
              {contacts.length === 0 
                ? 'Loading emergency contacts...' 
                : searchTerm || selectedFilter !== 'all'
                  ? 'No contacts match your search criteria'
                  : 'No contacts found'
              }
            </div>
          </div>
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            {filteredContacts.map(contact => (
              <div 
                key={contact._id} 
                className="contact-card"
                style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '16px',
                  padding: '24px 28px',
                  boxShadow: '0 10px 30px rgba(135, 206, 235, 0.15)',
                  border: '2px solid rgba(135, 206, 235, 0.2)',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  backdropFilter: 'blur(10px)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  marginBottom: contact.description ? '12px' : '0'
                }}>
                  {/* Icon */}
                  <div style={{
                    width: '50px',
                    height: '50px',
                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.4rem',
                    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                    flexShrink: 0
                  }}>
                    📞
                  </div>

                  {/* Contact Info */}
                  <div style={{flex: 1}}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      flexWrap: 'wrap'
                    }}>
                      <h3 style={{
                        fontSize: '1.3rem',
                        fontWeight: '700',
                        color: '#1f2937',
                        margin: '0',
                        letterSpacing: '0.3px'
                      }}>
                        {contact.name}
                      </h3>
                      
                      <div style={{
                        background: 'linear-gradient(135deg, #87ceeb 0%, #5dade2 100%)',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '20px',
                        fontSize: '1.1rem',
                        fontWeight: '600',
                        letterSpacing: '0.5px',
                        boxShadow: '0 4px 12px rgba(135, 206, 235, 0.3)',
                        cursor: 'pointer'
                      }}
                      className="phone-number"
                      onClick={() => window.open(`tel:${contact.phone}`, '_self')}
                      >
                        {contact.phone}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                {contact.description && (
                  <div style={{
                    background: 'rgba(135, 206, 235, 0.05)',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: '1px solid rgba(135, 206, 235, 0.2)',
                    marginLeft: '66px'
                  }}>
                    <p style={{
                      fontSize: '0.95rem',
                      color: '#4b5563',
                      margin: '0',
                      lineHeight: '1.5',
                      fontStyle: 'italic'
                    }}>
                      {contact.description}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Footer Info */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.9)',
          padding: '20px 24px',
          borderRadius: '16px',
          marginTop: '40px',
          border: '2px solid rgba(135, 206, 235, 0.3)',
          boxShadow: '0 8px 25px rgba(135, 206, 235, 0.2)',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '1rem',
            color: '#6b7280',
            fontWeight: '500'
          }}>
            💡 <strong>Tip:</strong> Save these numbers in your phone for quick access during emergencies
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmergencyContactsUser;