import React, { useState, useEffect } from 'react';
import type { Project, WorkTeamMember } from '../../services/projectService';
import { ProjectStatus } from '../../services/projectService';
import projectService from '../../services/projectService';
import { useEmployeeContext } from '../../contexts/EmployeeContext';
import { PaymentType } from '../../services/employeeService';
import PaymentSettingsForm from './PaymentSettingsForm';
import PaymentTable from './PaymentTable';
import type { Payment } from './PaymentTable';
import MonthlyChargesScreen from './monthly-charges/MonthlyChargesScreen';
import { FaArrowRight, FaEdit, FaSave, FaTimes, FaPlus, FaTrash, FaClock, FaMoneyBillWave } from 'react-icons/fa';
import './ProjectDetails.css';

interface ProjectDetailsProps {
  project: Project;
  onBack: () => void;
  onEdit: (project: Project) => void;
}

const ProjectDetails: React.FC<ProjectDetailsProps> = ({ project, onBack, onEdit }) => {
  const { employees } = useEmployeeContext();

  // Work team state
  const [workTeam, setWorkTeam] = useState<WorkTeamMember[]>([]);
  const [editingWorkTeam, setEditingWorkTeam] = useState(false);
  const [totalHours, setTotalHours] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [savingWorkTeam, setSavingWorkTeam] = useState(false);

  // Payments state
  const [showPaymentSettings, setShowPaymentSettings] = useState(false);
  const [payments, setPayments] = useState<Payment[]>([]);

  // Monthly charges state
  const [activeSection, setActiveSection] = useState<'details' | 'payments' | 'monthly'>('details');

  useEffect(() => {
    if (project) {
      setWorkTeam(project.workTeam || []);
    }
  }, [project]);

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

  const getStatusLabel = (status: ProjectStatus): string => {
    const statusLabels: Record<ProjectStatus, string> = {
      [ProjectStatus.InitialMeeting]: 'פגישה ראשונית',
      [ProjectStatus.Specification]: 'אפיון',
      [ProjectStatus.Quote]: 'הצעת מחיר',
      [ProjectStatus.ClientApproval]: 'אישור לקוח',
      [ProjectStatus.Development]: 'פיתוח',
      [ProjectStatus.Delivery]: 'מסירה',
      [ProjectStatus.Completed]: 'הושלם',
      [ProjectStatus.Cancelled]: 'בוטל'
    };
    return statusLabels[status] || 'לא ידוע';
  };

  const getStatusClass = (status: ProjectStatus): string => {
    const statusClasses: Record<ProjectStatus, string> = {
      [ProjectStatus.InitialMeeting]: 'status-initial',
      [ProjectStatus.Specification]: 'status-spec',
      [ProjectStatus.Quote]: 'status-quote',
      [ProjectStatus.ClientApproval]: 'status-approval',
      [ProjectStatus.Development]: 'status-development',
      [ProjectStatus.Delivery]: 'status-delivery',
      [ProjectStatus.Completed]: 'status-completed',
      [ProjectStatus.Cancelled]: 'status-cancelled'
    };
    return statusClasses[status] || '';
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL');
  };

  const formatCurrency = (amount?: number): string => {
    if (!amount) return '-';
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS'
    }).format(amount);
  };

  // Work team functions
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

  const handleSaveWorkTeam = async () => {
    if (!validateTeam()) {
      return;
    }

    setSavingWorkTeam(true);
    try {
      await projectService.updateWorkTeam(project.id, workTeam);
      setEditingWorkTeam(false);
      alert('צוות העבודה עודכן בהצלחה');
    } catch (error) {
      console.error('Error updating work team:', error);
      alert('שגיאה בעדכון צוות העבודה');
    } finally {
      setSavingWorkTeam(false);
    }
  };

  const handleCancelWorkTeam = () => {
    setWorkTeam(project.workTeam || []);
    setEditingWorkTeam(false);
  };

  const showWorkTeam = project.status >= ProjectStatus.Development && project.status !== ProjectStatus.Cancelled;

  return (
    <div className="project-details-container">
      <div className="project-details-header">
        <h1>{project.projectName}</h1>

        <button className="btn btn-secondary back-btn" onClick={onBack}>
          <FaArrowRight style={{ transform: 'rotate(180deg)' }} />
          חזור לרשימת הפרויקטים
        </button>
      </div>

      <div className="section-tabs">
        <button
          className={`tab-btn ${activeSection === 'details' ? 'active' : ''}`}
          onClick={() => setActiveSection('details')}
        >
          פרטי הפרויקט וצוות עבודה
        </button>
        <button
          className={`tab-btn ${activeSection === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveSection('payments')}
        >
          תשלומים
        </button>
        <button
          className={`tab-btn ${activeSection === 'monthly' ? 'active' : ''}`}
          onClick={() => setActiveSection('monthly')}
        >
          חיובים חודשיים
        </button>
      </div>

      {activeSection === 'details' && (
        <div className="project-sections">
          {/* Project Details Section */}
          <div className="details-section">
            <h2>פרטי הפרויקט</h2>
            <div className="details-grid">
              <div className="detail-item">
                <label>לקוח:</label>
                <span>{project.customerName || '-'}</span>
              </div>
              <div className="detail-item">
                <label>סטטוס:</label>
                <span className={`status-badge ${getStatusClass(project.status)}`}>
                  {getStatusLabel(project.status)}
                </span>
              </div>
              <div className="detail-item">
                <label>תאריך יצירה:</label>
                <span>{formatDate(project.creationDate)}</span>
              </div>
              <div className="detail-item">
                <label>תאריך משוער לסיום:</label>
                <span>{project.estimatedEndDate ? formatDate(project.estimatedEndDate) : '-'}</span>
              </div>
              {project.status === ProjectStatus.Quote && (
                <div className="detail-item">
                  <label>סכום הצעת מחיר:</label>
                  <span>{formatCurrency(project.quoteAmount)}</span>
                </div>
              )}
              {project.status === ProjectStatus.Completed && (
                <div className="detail-item">
                  <label>סכום סגירה:</label>
                  <span>{formatCurrency(project.closingAmount)}</span>
                </div>
              )}
              <div className="detail-item">
                <label>סה"כ שעות:</label>
                <span>{project.totalHours || 0} שעות</span>
              </div>
              <div className="detail-item">
                <label>עלות משוערת:</label>
                <span>{formatCurrency(project.estimatedCost)}</span>
              </div>
              <div className="detail-item">
                <label>רווחיות משוערת:</label>
                <span className={project.estimatedProfitability && project.estimatedProfitability > 0 ? 'positive' : 'negative'}>
                  {formatCurrency(project.estimatedProfitability)}
                </span>
              </div>
            </div>
            {project.description && (
              <div className="description-section">
                <label>תיאור:</label>
                <p>{project.description}</p>
              </div>
            )}
          </div>

          {/* Work Team Section */}
          {showWorkTeam && (
            <div className="work-team-section">
              <div className="section-header">
                <h2>צוות עבודה</h2>
                {!editingWorkTeam && (
                  <button
                    className="btn btn-secondary"
                    onClick={() => setEditingWorkTeam(true)}
                  >
                    <FaEdit /> ערוך צוות
                  </button>
                )}
              </div>

              {editingWorkTeam && (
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
              )}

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
                        {editingWorkTeam && <th>פעולות</th>}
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
                              {editingWorkTeam ? (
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
                              ) : (
                                employee?.employeeName || '-'
                              )}
                            </td>
                            <td>
                              {editingWorkTeam ? (
                                <input
                                  type="number"
                                  value={member.hours}
                                  onChange={(e) => handleMemberChange(index, 'hours', e.target.value)}
                                  className="hours-input"
                                  min="0"
                                  step="0.5"
                                />
                              ) : (
                                `${member.hours} שעות`
                              )}
                            </td>
                            <td className="hourly-rate">
                              {employee ? `₪${hourlyRate.toFixed(2)}` : '-'}
                            </td>
                            <td className="member-cost">
                              {employee ? `₪${memberCost.toFixed(2)}` : '-'}
                            </td>
                            <td>
                              {editingWorkTeam ? (
                                <input
                                  type="text"
                                  value={member.notes || ''}
                                  onChange={(e) => handleMemberChange(index, 'notes', e.target.value)}
                                  className="notes-input"
                                  placeholder="הערות..."
                                />
                              ) : (
                                member.notes || '-'
                              )}
                            </td>
                            {editingWorkTeam && (
                              <td>
                                <button
                                  className="btn-icon btn-delete"
                                  onClick={() => handleRemoveMember(index)}
                                >
                                  <FaTrash />
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="no-team">
                  <p>לא הוגדרו חברי צוות עדיין</p>
                  {editingWorkTeam && <p>לחץ על "הוסף חבר צוות" כדי להתחיל</p>}
                </div>
              )}

              {editingWorkTeam && (
                <div className="team-actions">
                  <button className="btn btn-secondary" onClick={handleCancelWorkTeam}>
                    ביטול
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handleSaveWorkTeam}
                    disabled={savingWorkTeam}
                  >
                    <FaSave />
                    {savingWorkTeam ? 'שומר...' : 'שמור שינויים'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeSection === 'payments' && (
        <div className="payments-section">
          <div className="payment-header">
            <h2>ניהול תשלומים</h2>
            {!showPaymentSettings && (
              <button
                className="btn btn-primary"
                onClick={() => setShowPaymentSettings(true)}
              >
                הגדרת תשלומים
              </button>
            )}
          </div>

          {showPaymentSettings ? (
            <PaymentSettingsForm
              project={project}
              onComplete={() => {
                setShowPaymentSettings(false);
                setPayments([]);
              }}
              onCancel={() => setShowPaymentSettings(false)}
            />
          ) : (
            <PaymentTable
              projectId={project.id}
              project={project}
              onPaymentsChange={setPayments}
            />
          )}
        </div>
      )}

      {activeSection === 'monthly' && (
        <div className="monthly-charges-section">
          <MonthlyChargesScreen
            project={project}
            onBack={() => setActiveSection('details')}
            embedded={true}
          />
        </div>
      )}
    </div>
  );
};

export default ProjectDetails;