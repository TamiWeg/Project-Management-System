import React, { useState, useEffect } from 'react';
import { useProjectContext } from '../../contexts/ProjectContext';
import { useEmployeeContext } from '../../contexts/EmployeeContext';
import type { Project, WorkTeamMember } from '../../services/projectService';
import { PaymentType } from '../../services/employeeService';
import projectService from '../../services/projectService';
import { FaTimes, FaSave, FaPlus, FaTrash, FaMoneyBillWave, FaClock } from 'react-icons/fa';
import './WorkTeamModal.css';

interface WorkTeamModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
}

const WorkTeamModal: React.FC<WorkTeamModalProps> = ({ project, isOpen, onClose }) => {
  const { updateProject } = useProjectContext();
  const { employees } = useEmployeeContext();
  
  const [loading, setLoading] = useState(false);
  const [workTeam, setWorkTeam] = useState<WorkTeamMember[]>([]);
  const [totalHours, setTotalHours] = useState(0);
  const [totalCost, setTotalCost] = useState(0);

  useEffect(() => {
    if (project && isOpen) {
      setWorkTeam(project.workTeam || []);
    }
  }, [project, isOpen]);

  useEffect(() => {
    calculateTotals();
  }, [workTeam, employees]);

  const calculateTotals = () => {
    let hours = 0;
    let cost = 0;

    workTeam.forEach(member => {
      hours += member.hours;
      
      const employee = employees.find(e => e.id === member.employeeId);
      if (employee && employee.currentSalary) {
        const hourlyRate = employee.currentSalary.paymentType === PaymentType.Hourly 
          ? employee.currentSalary.amount 
          : employee.currentSalary.amount / 160;
        cost += member.hours * hourlyRate;
      }
    });

    setTotalHours(hours);
    setTotalCost(cost);
  };

  const handleAddMember = () => {
    setWorkTeam([...workTeam, {
      employeeId: 0,
      hours: 0,
      notes: ''
    }]);
  };

  const handleMemberChange = (index: number, field: keyof WorkTeamMember, value: any) => {
    const updatedTeam = [...workTeam];
    updatedTeam[index] = {
      ...updatedTeam[index],
      [field]: field === 'employeeId' || field === 'hours' ? Number(value) : value
    };
    setWorkTeam(updatedTeam);
  };

  const handleRemoveMember = (index: number) => {
    setWorkTeam(workTeam.filter((_, i) => i !== index));
  };

  const getEmployeeHourlyRate = (employeeId: number): number => {
    const employee = employees.find(e => e.id === employeeId);
    if (!employee || !employee.currentSalary) return 0;
    
    return employee.currentSalary.paymentType === PaymentType.Hourly 
      ? employee.currentSalary.amount 
      : employee.currentSalary.amount / 160;
  };

  const getMemberCost = (member: WorkTeamMember): number => {
    return member.hours * getEmployeeHourlyRate(member.employeeId);
  };

  const validateTeam = (): boolean => {
    for (const member of workTeam) {
      if (!member.employeeId || member.employeeId === 0) {
        alert('יש לבחור עובד עבור כל חבר צוות');
        return false;
      }
      if (member.hours < 0) {
        alert('מספר השעות חייב להיות חיובי');
        return false;
      }
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateTeam()) {
      return;
    }

    setLoading(true);
    try {
      await projectService.updateWorkTeam(project.id, workTeam);
      onClose();
    } catch (error) {
      console.error('Error updating work team:', error);
      alert('שגיאה בעדכון צוות העבודה');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="work-team-modal">
        <div className="modal-header">
          <h2>ניהול צוות עבודה - {project.projectName}</h2>
          <button className="btn-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          <div className="team-header">
            <button className="btn btn-secondary" onClick={handleAddMember}>
              <FaPlus /> הוסף חבר צוות
            </button>
            <div className="team-summary">
              <div className="summary-item">
                <FaClock />
                <span>סה"כ שעות: {totalHours}</span>
              </div>
              <div className="summary-item">
                <FaMoneyBillWave />
                <span>עלות כוללת: ₪{totalCost.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {workTeam.length > 0 ? (
            <div className="team-table">
              <table>
                <thead>
                  <tr>
                    <th>עובד</th>
                    <th>שעות עבודה</th>
                    <th>שכר לשעה</th>
                    <th>עלות</th>
                    <th>הערות</th>
                    <th>פעולות</th>
                  </tr>
                </thead>
                <tbody>
                  {workTeam.map((member, index) => {
                    const employee = employees.find(e => e.id === member.employeeId);
                    const hourlyRate = getEmployeeHourlyRate(member.employeeId);
                    const memberCost = getMemberCost(member);
                    
                    return (
                      <tr key={index}>
                        <td>
                          <select
                            value={member.employeeId}
                            onChange={(e) => handleMemberChange(index, 'employeeId', e.target.value)}
                            className="employee-select"
                          >
                            <option value={0}>בחר עובד</option>
                            {employees.map(emp => (
                              <option key={emp.id} value={emp.id}>
                                {emp.employeeName} - {emp.position || 'ללא תפקיד'}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input
                            type="number"
                            value={member.hours}
                            onChange={(e) => handleMemberChange(index, 'hours', e.target.value)}
                            className="hours-input"
                            min="0"
                            step="0.5"
                          />
                        </td>
                        <td className="hourly-rate">
                          {employee ? `₪${hourlyRate.toFixed(2)}` : '-'}
                        </td>
                        <td className="member-cost">
                          {employee ? `₪${memberCost.toFixed(2)}` : '-'}
                        </td>
                        <td>
                          <input
                            type="text"
                            value={member.notes || ''}
                            onChange={(e) => handleMemberChange(index, 'notes', e.target.value)}
                            className="notes-input"
                            placeholder="הערות..."
                          />
                        </td>
                        <td>
                          <button
                            className="btn-icon btn-delete"
                            onClick={() => handleRemoveMember(index)}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="no-team">
              <p>לא הוגדרו חברי צוות עדיין</p>
              <p>לחץ על "הוסף חבר צוות" כדי להתחיל</p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            ביטול
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleSave}
            disabled={loading}
          >
            <FaSave />
            {loading ? 'שומר...' : 'שמור שינויים'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkTeamModal;