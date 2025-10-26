import React from 'react';
import './TabNavigation.css';

export enum ProjectStep {
  AllProjects = 'all-projects',
  Payments = 'payments',
  MonthlyCharges = 'monthly-charges',
  Expenses = 'expenses'
}

interface TabNavigationProps {
  currentStep: ProjectStep;
  onStepChange: (step: ProjectStep) => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({
  currentStep,
  onStepChange
}) => {
  const tabs = [
    {
      key: ProjectStep.Expenses,
      label: 'הוצאות'
    },
    {
      key: ProjectStep.MonthlyCharges,
      label: 'חיובים חודשיים'
    },
    {
      key: ProjectStep.Payments,
      label: 'תשלומים'
    },
    {
      key: ProjectStep.AllProjects,
      label: 'כל הפרויקטים'
    }
  ];

  return (
    <div className="tab-navigation">
      <div className="tabs-container">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`tab-item ${currentStep === tab.key ? 'active' : ''}`}
            onClick={() => onStepChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TabNavigation;