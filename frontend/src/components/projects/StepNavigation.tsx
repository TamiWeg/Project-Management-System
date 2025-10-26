import React from 'react';
import './StepNavigation.css';

export enum ProjectStep {
  AllProjects = 'all-projects',
  Payments = 'payments',
  MonthlyCharges = 'monthly-charges',
  Expenses = 'expenses'
}

interface StepNavigationProps {
  currentStep: ProjectStep;
  onStepChange: (step: ProjectStep) => void;
}

const StepNavigation: React.FC<StepNavigationProps> = ({
  currentStep,
  onStepChange
}) => {
  const steps = [
    {
      key: ProjectStep.AllProjects,
      label: 'כל הפרויקטים',
      description: 'רשימת כל הפרויקטים במערכת'
    },
    {
      key: ProjectStep.Payments,
      label: 'תשלומים',
      description: 'ניהול מקדמות וחלוקת תשלומים'
    },
    {
      key: ProjectStep.MonthlyCharges,
      label: 'חיובים חודשיים',
      description: 'הגדרת סוגי חיובים חודשיים ללקוחות'
    },
    {
      key: ProjectStep.Expenses,
      label: 'הוצאות',
      description: 'רישום הוצאות כלליות ונתונים היסטוריים'
    }
  ];

  const getStepNumber = (stepKey: ProjectStep): number => {
    return steps.findIndex(s => s.key === stepKey) + 1;
  };

  const currentStepNumber = getStepNumber(currentStep);

  return (
    <div className="step-navigation">
      <div className="steps-container">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isActive = step.key === currentStep;
          const isCompleted = stepNumber < currentStepNumber;

          return (
            <div key={step.key} className="step-item">
              <div 
                className={`step-circle ${
                  isActive ? 'active' : ''
                } ${
                  isCompleted ? 'completed' : ''
                }`}
                onClick={() => onStepChange(step.key)}
                title={step.description}
              >
                <span className="step-number">{stepNumber}</span>
              </div>
              <div className="step-label">
                <span 
                  className="step-title"
                  onClick={() => onStepChange(step.key)}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`step-connector ${isCompleted ? 'completed' : ''}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepNavigation;