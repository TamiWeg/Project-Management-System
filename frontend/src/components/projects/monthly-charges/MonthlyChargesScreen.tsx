import React, { useState, useEffect } from 'react';
import type { Project } from '../../../services/projectService';
import MonthlyChargesTable from './MonthlyChargesTable';
import MonthlyChargeSummary from './MonthlyChargeSummary';
import MonthlyChargeForm from './MonthlyChargeForm';
import monthlyChargeService from '../../../services/monthlyChargeService';
import type { MonthlyCharge, MonthlyChargeSummary as Summary } from '../../../services/monthlyChargeService';
import { FaArrowRight, FaPlus } from 'react-icons/fa';
import './MonthlyCharges.css';

interface MonthlyChargesScreenProps {
  project: Project;
  onBack: () => void;
  embedded?: boolean;
}

const MonthlyChargesScreen: React.FC<MonthlyChargesScreenProps> = ({ project, onBack, embedded = false }) => {
  const [charges, setCharges] = useState<MonthlyCharge[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingCharge, setEditingCharge] = useState<MonthlyCharge | null>(null);

  useEffect(() => {
    fetchData();
  }, [project.id]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [chargesData, summaryData] = await Promise.all([
        monthlyChargeService.getByProjectId(project.id),
        monthlyChargeService.getProjectSummary(project.id)
      ]);
      setCharges(chargesData);
      setSummary(summaryData);
    } catch (err) {
      setError('שגיאה בטעינת נתוני חיובים חודשיים');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCharge = () => {
    setEditingCharge(null);
    setShowForm(true);
  };

  const handleEditCharge = (charge: MonthlyCharge) => {
    setEditingCharge(charge);
    setShowForm(true);
  };

  const handleDeleteCharge = async (id: number) => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק חיוב זה?')) {
      try {
        await monthlyChargeService.delete(id);
        await fetchData();
      } catch (err) {
        setError('שגיאה במחיקת החיוב');
        console.error(err);
      }
    }
  };

  const handleDeactivateCharge = async (id: number) => {
    if (window.confirm('האם אתה בטוח שברצונך להפסיק חיוב זה?')) {
      try {
        await monthlyChargeService.deactivate(id);
        await fetchData();
      } catch (err) {
        setError('שגיאה בהפסקת החיוב');
        console.error(err);
      }
    }
  };

  const handleFormSubmit = async () => {
    setShowForm(false);
    setEditingCharge(null);
    await fetchData();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingCharge(null);
  };

  if (loading) {
    return <div className="loading">טוען נתוני חיובים...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="monthly-charges-section">
      {!embedded && (
        <div className="payment-header">
          <button
            className="btn btn-secondary back-btn"
            onClick={onBack}
          >
            <FaArrowRight style={{ transform: 'rotate(180deg)' }} />
            חזור לרשימת הפרויקטים
          </button>

          <div className="project-details">
            <h2>{project.projectName}</h2>
            <p>לקוח: {project.customerName || 'ללא לקוח'}</p>
            <p>סטטוס: {project.statusDisplay}</p>
          </div>
        </div>
      )}

      <div className="payment-header">
        <h2>ניהול חיובים חודשיים</h2>
        {!showForm && (
          <button
            className="btn btn-primary"
            onClick={handleAddCharge}
          >
            הגדרת חיובים
          </button>
        )}
      </div>

      {showForm ? (
        <MonthlyChargeForm
          projectId={project.id}
          charge={editingCharge}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      ) : (
        <>
          <MonthlyChargesTable
            charges={charges}
            onEdit={handleEditCharge}
            onDelete={handleDeleteCharge}
            onDeactivate={handleDeactivateCharge}
          />
          {summary && <MonthlyChargeSummary summary={summary} />}
        </>
      )}
    </div>
  );
};

export default MonthlyChargesScreen;