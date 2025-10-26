import React, { useState } from 'react'
import { CustomerProvider } from './contexts/CustomerContext'
import { EmployeeProvider } from './contexts/EmployeeContext'
import { ProjectProvider } from './contexts/ProjectContext'
import { ExpenseProvider } from './contexts/ExpenseContext'
import { BillingTypeDefinitionProvider } from './contexts/BillingTypeDefinitionContext'
import { ReportProvider } from './contexts/ReportContext'
import CustomerList from './components/customers/CustomerList'
import EmployeeList from './components/employees/EmployeeList'
import ProjectList from './components/projects/ProjectList'
import ExpensesList from './components/expenses/ExpensesList'
import BillingTypeDefinitionList from './components/billing-types/BillingTypeDefinitionList'
import ReportList from './components/reports/ReportList'
import Reports from './pages/Reports'
import Sidebar from './components/layout/Sidebar'
import './App.css'

function App() {
  const [currentView, setCurrentView] = useState<'customers' | 'employees' | 'projects' | 'expenses' | 'billing-types' | 'reports'>('customers')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Simple routing based on URL hash or state
  React.useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1) // Remove the #
      if (hash === 'employees') {
        setCurrentView('employees')
      } else if (hash === 'projects') {
        setCurrentView('projects')
      } else if (hash === 'expenses') {
        setCurrentView('expenses')
      } else if (hash === 'billing-types') {
        setCurrentView('billing-types')
      } else if (hash === 'reports') {
        setCurrentView('reports')
      } else {
        setCurrentView('customers')
      }
    }

    handleHashChange() // Check initial hash
    window.addEventListener('hashchange', handleHashChange)

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [])

  const renderCurrentView = () => {
    switch (currentView) {
      case 'employees':
        return <EmployeeList />
      case 'projects':
        return <ProjectList />
      case 'expenses':
        return <ExpensesList />
      case 'billing-types':
        return <BillingTypeDefinitionList />
      case 'reports':
        return <Reports />
      default:
        return <CustomerList />
    }
  }

  return (
    <CustomerProvider>
      <EmployeeProvider>
        <ProjectProvider>
          <ExpenseProvider>
            <BillingTypeDefinitionProvider>
              <ReportProvider>
                <div className="app-container" dir="rtl">
                  <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            
            {sidebarOpen && (
              <div 
                className="sidebar-backdrop" 
                onClick={() => setSidebarOpen(false)}
              />
            )}
            
            <div className="main-content">
              <button 
                className="mobile-menu-toggle"
                onClick={() => setSidebarOpen(true)}
                aria-label="Toggle menu"
              >
                <span className="hamburger-line"></span>
                <span className="hamburger-line"></span>
                <span className="hamburger-line"></span>
              </button>
              
              <div className="content-wrapper">
                {renderCurrentView()}
                  </div>
                </div>
              </div>
              </ReportProvider>
            </BillingTypeDefinitionProvider>
          </ExpenseProvider>
        </ProjectProvider>
      </EmployeeProvider>
    </CustomerProvider>
  )
}

export default App