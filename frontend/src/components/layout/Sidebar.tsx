import React from 'react'
import {
  FaUsers,
  FaChartLine,
  FaUserTie,
  FaProjectDiagram,
  FaTimes,
  FaMoneyBillWave,
  FaFileInvoiceDollar,
  FaChartBar
} from 'react-icons/fa'
import { useCustomerContext } from '../../contexts/CustomerContext'
import { useEmployeeContext } from '../../contexts/EmployeeContext'
import { useProjectContext } from '../../contexts/ProjectContext'
import './Sidebar.css'

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = true, onClose }) => {
  const { customers } = useCustomerContext()
  const { employees } = useEmployeeContext()
  const { projects } = useProjectContext()
  
  const currentHash = window.location.hash.slice(1)
  
  const menuItems = [
    {
      icon: <FaChartLine />,
      label: 'לוח בקרה',
      path: '#dashboard',
      badge: null
    },
    {
      icon: <FaUsers />,
      label: 'לקוחות',
      path: '#customers',
      badge: customers.length.toString(),
      active: currentHash === 'customers' || currentHash === ''
    },
    {
      icon: <FaUserTie />,
      label: 'עובדים',
      path: '#employees',
      badge: employees.length.toString(),
      active: currentHash === 'employees'
    },
    {
      icon: <FaProjectDiagram />,
      label: 'פרויקטים',
      path: '#projects',
      badge: projects.length.toString(),
      active: currentHash === 'projects'
    },
    {
      icon: <FaMoneyBillWave />,
      label: 'הוצאות',
      path: '#expenses',
      badge: null,
      active: currentHash === 'expenses'
    },
    {
      icon: <FaFileInvoiceDollar />,
      label: 'סוגי חיוב',
      path: '#billing-types',
      badge: null,
      active: currentHash === 'billing-types'
    },
    {
      icon: <FaChartBar />,
      label: 'דוחות',
      path: '#reports',
      badge: null,
      active: currentHash === 'reports'
    },
  ]

  const handleNavClick = () => {
    if (window.innerWidth <= 768 && onClose) {
      onClose();
    }
  };

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-header">
        <div className="logo-wrapper">
          <div className="logo">
            <span className="logo-icon">M</span>
            <span className="logo-text">Matritza</span>
          </div>
        </div>
        {onClose && (
          <button className="sidebar-close" onClick={onClose}>
            <FaTimes />
          </button>
        )}
      </div>

      <nav className="sidebar-nav">
        <ul className="nav-list">
          {menuItems.map((item, index) => (
            <li key={index} className={`nav-item ${item.active ? 'active' : ''}`}>
              <a href={item.path} className="nav-link" onClick={handleNavClick}>
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {item.badge && (
                  <span className="nav-badge primary">
                    {item.badge}
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="user-avatar">
            <span>א</span>
          </div>
          <div className="user-info">
            <div className="user-name">אדמין</div>
            <div className="user-role">מנהל מערכת</div>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar