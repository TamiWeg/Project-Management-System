import React from 'react'
import { 
  FaBars, 
  FaBell, 
  FaSearch, 
  FaUserCircle,
  FaMoon,
  FaSun,
  FaGlobe,
  FaCog,
  FaSignOutAlt
} from 'react-icons/fa'
import './Header.css'

interface HeaderProps {
  onMenuToggle: () => void
}

const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const [darkMode, setDarkMode] = React.useState(false)
  const [showNotifications, setShowNotifications] = React.useState(false)
  const [showProfile, setShowProfile] = React.useState(false)

  const notifications = [
    { id: 1, title: 'הזמנה חדשה', message: 'התקבלה הזמנה חדשה מלקוח #1234', time: 'לפני 5 דקות', unread: true },
    { id: 2, title: 'תשלום התקבל', message: 'תשלום בסך 5,000 ₪ התקבל', time: 'לפני שעה', unread: true },
    { id: 3, title: 'מלאי נמוך', message: 'המוצר "מקלדת מכנית" במלאי נמוך', time: 'לפני 2 שעות', unread: false },
  ]

  return (


    <header className="header">
      <div className="header-content">
        <div className="header-right">
          <button className="menu-toggle" onClick={onMenuToggle}>
            <FaBars />
          </button>
          
          <div className="search-wrapper">
            <FaSearch className="search-icon" />
            <input 
              type="text" 
              className="search-input" 
              placeholder="חיפוש לקוחות, הזמנות, מוצרים..."
            />
            <kbd className="search-shortcut">Ctrl+K</kbd>
          </div>
        </div>

        <div className="header-left">
          <button 
            className="header-btn"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <FaSun /> : <FaMoon />}
          </button>

          <button className="header-btn">
            <FaGlobe />
          </button>

          <div className="notification-wrapper">
            <button 
              className="header-btn notification-btn"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <FaBell />
              <span className="notification-badge">3</span>
            </button>
            
            {showNotifications && (
              <div className="dropdown notification-dropdown">
                <div className="dropdown-header">
                  <h3>התראות</h3>
                  <button className="text-btn">סמן הכל כנקרא</button>
                </div>
                <div className="notification-list">
                  {notifications.map(notification => (
                    <div 
                      key={notification.id} 
                      className={`notification-item ${notification.unread ? 'unread' : ''}`}
                    >
                      <div className="notification-content">
                        <div className="notification-title">{notification.title}</div>
                        <div className="notification-message">{notification.message}</div>
                        <div className="notification-time">{notification.time}</div>
                      </div>
                      {notification.unread && <span className="unread-indicator"></span>}
                    </div>
                  ))}
                </div>
                <div className="dropdown-footer">
                  <button className="text-btn">הצג את כל ההתראות</button>
                </div>
              </div>
            )}
          </div>

          <div className="profile-wrapper">
            <button 
              className="profile-btn"
              onClick={() => setShowProfile(!showProfile)}
            >
              <div className="profile-avatar">
                <span>א</span>
              </div>
              <div className="profile-info">
                <div className="profile-name">אדמין</div>
                <div className="profile-role">מנהל מערכת</div>
              </div>
            </button>
            
            {showProfile && (
              <div className="dropdown profile-dropdown">
                <div className="dropdown-item">
                  <FaUserCircle />
                  <span>הפרופיל שלי</span>
                </div>
                <div className="dropdown-item">
                  <FaCog />
                  <span>הגדרות</span>
                </div>
                <div className="dropdown-divider"></div>
                <div className="dropdown-item text-danger">
                  <FaSignOutAlt />
                  <span>יציאה</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header