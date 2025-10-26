import React, { useState, useEffect } from 'react';
import { useCustomerContext } from '../../contexts/CustomerContext';
import type { Customer, CreateCustomer, UpdateCustomer, Contact } from '../../services/customerService';
import { CustomerStatus } from '../../services/customerService';
import { FaTimes, FaUser, FaLink, FaCog, FaSave, FaPlus, FaTrash, FaAddressBook } from 'react-icons/fa';
import './CustomerForm.css';

interface CustomerFormProps {
  customer: Customer | null;
  onClose: () => void;
  onSuccess: () => void;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ customer, onClose, onSuccess }) => {
  const { createCustomer, updateCustomer } = useCustomerContext();
  const [loading, setLoading] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    email: '',
    notes: '',
    driveLink: '',
    githubLink: '',
    serverUrl: '',
    databaseName: '',
    status: CustomerStatus.Active
  });

  useEffect(() => {
    if (customer) {
      console.log('Loading customer for edit:', customer);
      console.log('Customer contacts:', customer.contacts);
      setFormData({
        customerName: customer.customerName,
        phone: customer.phone || '',
        email: customer.email || '',
        notes: customer.notes || '',
        driveLink: customer.driveLink || '',
        githubLink: customer.githubLink || '',
        serverUrl: customer.serverUrl || '',
        databaseName: customer.databaseName || '',
        status: customer.status
      });
      setContacts(customer.contacts || []);
    } else {
      // Clear form for new customer
      setFormData({
        customerName: '',
        phone: '',
        email: '',
        notes: '',
        driveLink: '',
        githubLink: '',
        serverUrl: '',
        databaseName: '',
        status: CustomerStatus.Active
      });
      setContacts([]);
    }
  }, [customer]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'status' ? parseInt(value) : value
    }));
  };

  const handleAddContact = () => {
    setContacts([...contacts, {
      name: '',
      phone: '',
      email: '',
      role: '',
      notes: ''
    }]);
  };

  const handleContactChange = (index: number, field: keyof Contact, value: string) => {
    const updatedContacts = [...contacts];
    updatedContacts[index] = {
      ...updatedContacts[index],
      [field]: value
    };
    setContacts(updatedContacts);
  };

  const handleRemoveContact = (index: number) => {
    setContacts(contacts.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.customerName.trim()) {
      alert('שם הלקוח הוא שדה חובה');
      return;
    }

    setLoading(true);
    try {
      // Filter out empty contacts but keep existing ones with data
      const validContacts = contacts.filter(c => c.name && c.name.trim() !== '');
      
      console.log('Submitting contacts:', validContacts);
      
      const customerData = {
        ...formData,
        phone: formData.phone || undefined,
        email: formData.email || undefined,
        notes: formData.notes || undefined,
        driveLink: formData.driveLink || undefined,
        githubLink: formData.githubLink || undefined,
        serverUrl: formData.serverUrl || undefined,
        databaseName: formData.databaseName || undefined,
        contacts: validContacts
      };

      if (customer) {
        await updateCustomer(customer.id, customerData as UpdateCustomer);
      } else {
        await createCustomer(customerData as CreateCustomer);
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save customer:', error);
      alert('שגיאה בשמירת הלקוח. אנא נסה שוב.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{customer ? 'עריכת לקוח' : 'לקוח חדש'}</h2>
          <button className="btn-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3><FaUser /> מידע בסיסי</h3>
            
            <div className="form-group">
              <label htmlFor="customerName">שם לקוח *</label>
              <input
                type="text"
                id="customerName"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phone">טלפון</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">אימייל</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="notes">הערות / תיאור</label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={4}
              />
            </div>
          </div>

          <div className="form-section">
            <h3><FaAddressBook /> אנשי קשר</h3>
            
            {contacts.map((contact, index) => (
              <div key={index} className="contact-item" style={{
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                padding: '15px',
                marginBottom: '15px',
                background: '#f9f9f9'
              }}>
                <div className="form-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>שם איש הקשר</label>
                    <input
                      type="text"
                      value={contact.name}
                      onChange={(e) => handleContactChange(index, 'name', e.target.value)}
                      placeholder="שם איש הקשר"
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>תפקיד</label>
                    <input
                      type="text"
                      value={contact.role || ''}
                      onChange={(e) => handleContactChange(index, 'role', e.target.value)}
                      placeholder="תפקיד"
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>טלפון</label>
                    <input
                      type="tel"
                      value={contact.phone || ''}
                      onChange={(e) => handleContactChange(index, 'phone', e.target.value)}
                      placeholder="טלפון"
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>אימייל</label>
                    <input
                      type="email"
                      value={contact.email || ''}
                      onChange={(e) => handleContactChange(index, 'email', e.target.value)}
                      placeholder="אימייל"
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>הערות</label>
                  <input
                    type="text"
                    value={contact.notes || ''}
                    onChange={(e) => handleContactChange(index, 'notes', e.target.value)}
                    placeholder="הערות"
                  />
                </div>
                
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleRemoveContact(index)}
                  style={{
                    marginTop: '10px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <FaTrash /> הסר איש קשר
                </button>
              </div>
            ))}
            
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleAddContact}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <FaPlus /> הוסף איש קשר
            </button>
          </div>

          <div className="form-section">
            <h3><FaLink /> קישורים טכניים</h3>
            
            <div className="form-group">
              <label htmlFor="driveLink">קישור לתיקיית Drive</label>
              <input
                type="url"
                id="driveLink"
                name="driveLink"
                value={formData.driveLink}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="githubLink">מאגר GitHub</label>
              <input
                type="url"
                id="githubLink"
                name="githubLink"
                value={formData.githubLink}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="serverUrl">כתובת שרת/IP</label>
              <input
                type="text"
                id="serverUrl"
                name="serverUrl"
                value={formData.serverUrl}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="databaseName">שם בסיס נתונים</label>
              <input
                type="text"
                id="databaseName"
                name="databaseName"
                value={formData.databaseName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-section">
            <h3><FaCog /> סטטוס</h3>
            
            <div className="form-group">
              <label htmlFor="status">סטטוס לקוח</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value={CustomerStatus.Active}>פעיל</option>
                <option value={CustomerStatus.Inactive}>לא פעיל</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              ביטול
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <FaSave />
              {loading ? 'שומר...' : (customer ? 'עדכן' : 'צור')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerForm;