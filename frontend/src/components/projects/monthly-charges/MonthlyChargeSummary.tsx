import React from 'react';
import { FaChartLine, FaMoneyBillWave, FaCalculator, FaChartPie } from 'react-icons/fa';
import monthlyChargeService from '../../../services/monthlyChargeService';
import type { MonthlyChargeSummary } from '../../../services/monthlyChargeService';
import './MonthlyCharges.css';

interface MonthlyChargeSummaryProps {
  summary: MonthlyChargeSummary;
}

const MonthlyChargeSummaryComponent: React.FC<MonthlyChargeSummaryProps> = ({ summary }) => {
  const getProfitClass = (percentage: number) => {
    if (percentage >= 50) return 'profit-high';
    if (percentage >= 20) return 'profit-medium';
    return 'profit-low';
  };

  return (
    <div className="charges-summary">
      <h3>סיכום חיובים חודשיים</h3>
      
      <div className="summary-cards">
        <div className="summary-card income">
          <div className="card-icon">
            <FaMoneyBillWave />
          </div>
          <div className="card-content">
            <div className="card-label">הכנסה חודשית</div>
            <div className="card-value">
              {monthlyChargeService.formatCurrency(summary.totalMonthlyIncome)}
            </div>
            <div className="card-detail">
              {summary.activeChargesCount} חיובים פעילים
            </div>
          </div>
        </div>

        <div className="summary-card costs">
          <div className="card-icon">
            <FaCalculator />
          </div>
          <div className="card-content">
            <div className="card-label">עלויות חודשיות</div>
            <div className="card-value">
              {monthlyChargeService.formatCurrency(summary.totalMonthlyCosts)}
            </div>
            <div className="card-detail">
              {summary.futureChargesCount > 0 && `${summary.futureChargesCount} חיובים עתידיים`}
            </div>
          </div>
        </div>

        <div className={`summary-card profit ${getProfitClass(summary.profitPercentage)}`}>
          <div className="card-icon">
            <FaChartLine />
          </div>
          <div className="card-content">
            <div className="card-label">רווח חודשי נטו</div>
            <div className="card-value">
              {monthlyChargeService.formatCurrency(summary.netMonthlyProfit)}
            </div>
            <div className="card-detail">
              {summary.profitPercentage.toFixed(1)}% רווחיות
            </div>
          </div>
        </div>

        <div className="summary-card overview">
          <div className="card-icon">
            <FaChartPie />
          </div>
          <div className="card-content">
            <div className="card-label">סה"כ חיובים</div>
            <div className="card-value">{summary.totalChargesCount}</div>
            <div className="card-detail">
              {summary.inactiveChargesCount > 0 && `${summary.inactiveChargesCount} לא פעילים`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyChargeSummaryComponent;