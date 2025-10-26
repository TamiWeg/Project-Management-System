import React, { useState, useEffect } from 'react';
import { useProjectContext } from '../../contexts/ProjectContext';
import { useCustomerContext } from '../../contexts/CustomerContext';
import { useEmployeeContext } from '../../contexts/EmployeeContext';
import type { Project, CreateProject, UpdateProject, WorkTeamMember } from '../../services/projectService';
import { ProjectStatus } from '../../services/projectService';
import { PaymentType } from '../../services/employeeService';
import { FaTimes, FaSave, FaPlus, FaTrash, FaUsers, FaMoneyBillWave, FaChartLine } from 'react-icons/fa';
import './ProjectForm.css';

interface ProjectFormProps {
  project: Project | null;
  onClose: () => void;
  onSuccess: () => void;
}

const ProjectForm: React.FC<ProjectFormProps> = ({ project, onClose, onSuccess }) => {
  const { createProject, updateProject } = useProjectContext();
  const { customers } = useCustomerContext();
  const { employees, fetchEmployees } = useEmployeeContext();
  
  const [loading, setLoading] = useState(false);
  const [workTeam, setWorkTeam] = useState<WorkTeamMember[]>([]);
  const [estimatedCost, setEstimatedCost] = useState(0);
  const [estimatedProfitability, setEstimatedProfitability] = useState(0);
  
  const [formData, setFormData] = useState({
    projectName: '',
    customerId: undefined as number | undefined,
    creationDate: new Date().toISOString().split('T')[0],
    description: '',
    status: ProjectStatus.InitialMeeting,
    closingAmount: undefined as number | undefined,
    closingDate: '',
    closingComments: '',
    quoteAmount: undefined as number | undefined
  });

  useEffect(() => {
    // Fetch employees when component mounts
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    if (project) {
      setFormData({
        projectName: project.projectName,
        customerId: project.customerId,
        creationDate: project.creationDate ? project.creationDate.split('T')[0] : '',
        description: project.description || '',
        status: project.status,
        closingAmount: project.closingAmount,
        closingDate: project.closingDate ? project.closingDate.split('T')[0] : '',
        closingComments: project.closingComments || '',
        quoteAmount: project.quoteAmount
      });
      setWorkTeam(project.workTeam || []);
    }
  }, [project]);

  useEffect(() => {
    calculateProjectCost();
  }, [workTeam, formData.closingAmount]);

  const calculateProjectCost = () => {
    let totalCost = 0;
    
    workTeam.forEach(member => {
      const employee = employees.find(e => e.id === member.employeeId);
      if (employee && employee.currentSalary) {
        const hourlyRate = employee.currentSalary.paymentType === PaymentType.Hourly 
          ? employee.currentSalary.amount 
          : employee.currentSalary.amount / 160;
        totalCost += member.hours * hourlyRate;
      }
    });

    setEstimatedCost(totalCost);
    
    if (formData.closingAmount) {
      setEstimatedProfitability(formData.closingAmount - totalCost);
    } else {
      setEstimatedProfitability(-totalCost);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'status' || name === 'customerId' || name === 'closingAmount' || name === 'quoteAmount'
        ? (value ? parseInt(value) : undefined)
        : value
    }));
  };

  const handleAddTeamMember = () => {
    setWorkTeam([...workTeam, {
      employeeId: 0,
      hours: 0,
      notes: ''
    }]);
  };

  const handleTeamMemberChange = (index: number, field: keyof WorkTeamMember, value: any) => {
    const updatedTeam = [...workTeam];
    updatedTeam[index] = {
      ...updatedTeam[index],
      [field]: field === 'employeeId' || field === 'hours' ? Number(value) : value
    };
    setWorkTeam(updatedTeam);
  };

  const handleRemoveTeamMember = (index: number) => {
    setWorkTeam(workTeam.filter((_, i) => i !== index));
  };

  const showWorkTeam = () => {
    return formData.status >= ProjectStatus.Development && formData.status !== ProjectStatus.Cancelled;
  };

  const showQuoteDetails = () => {
    return formData.status === ProjectStatus.Quote;
  };

  const showClosingDetails = () => {
    return formData.status === ProjectStatus.Completed;
  };

  const validateForm = (): boolean => {
    if (!formData.projectName.trim()) {
      alert('שם הפרויקט הוא שדה חובה');
      return false;
    }

    if (formData.status === ProjectStatus.Completed && !formData.closingAmount) {
      alert('יש להזין סכום סגירה עבור פרויקט שהושלם');
      return false;
    }

    if (showWorkTeam()) {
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
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const projectData = {
        ...formData,
        creationDate: formData.creationDate ? `${formData.creationDate}T00:00:00` : new Date().toISOString(),
        closingDate: formData.closingDate ? `${formData.closingDate}T00:00:00` : undefined,
        workTeam: showWorkTeam() ? workTeam : undefined
      };

      if (project) {
        await updateProject(project.id, projectData as UpdateProject);
      } else {
        await createProject(projectData as CreateProject);
      }
      onSuccess();
    } catch (error) {
      console.error('Error saving project:', error);
      alert('שגיאה בשמירת הפרויקט');
    } finally {
      setLoading(false);
    }
  };

  const getStatusOptions = () => {
    return [
      { value: ProjectStatus.InitialMeeting, label: 'פגישה ראשונית' },
      { value: ProjectStatus.Specification, label: 'אפיון' },
      { value: ProjectStatus.Quote, label: 'הצעת מחיר' },
      { value: ProjectStatus.ClientApproval, label: 'אישור לקוח' },
      { value: ProjectStatus.Development, label: 'פיתוח' },
      { value: ProjectStatus.Delivery, label: 'מסירה' },
      { value: ProjectStatus.Completed, label: 'הושלם' },
      { value: ProjectStatus.Cancelled, label: 'בוטל' }
    ];
  };

  return (
    <div className="modal-overlay">
      <div className="project-form-modal">
        <div className="modal-header">
          <h2>{project ? 'עריכת פרויקט' : 'פרויקט חדש'}</h2>
          <button className="btn-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="project-form">
          <div className="form-section">
            <h3>פרטי פרויקט</h3>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="projectName">
                  שם הפרויקט <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="projectName"
                  name="projectName"
                  value={formData.projectName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="customerId">לקוח</label>
                <select
                  id="customerId"
                  name="customerId"
                  value={formData.customerId || ''}
                  onChange={handleChange}
                >
                  <option value="">בחר לקוח</option>
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>
                      {customer.customerName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="creationDate">תאריך יצירה</label>
                <input
                  type="date"
                  id="creationDate"
                  name="creationDate"
                  value={formData.creationDate}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="status">סטטוס</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  {getStatusOptions().map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="description">תיאור / הערות</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                />
              </div>
            </div>
          </div>

          {showQuoteDetails() && (
            <div className="form-section">
              <h3>פרטי הצעת מחיר</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="quoteAmount">
                    סכום הצעת מחיר
                  </label>
                  <input
                    type="number"
                    id="quoteAmount"
                    name="quoteAmount"
                    value={formData.quoteAmount || ''}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="הזן סכום הצעת מחיר"
                  />
                </div>
              </div>
            </div>
          )}

          {showWorkTeam() && (
            <div className="form-section">
              <div className="section-header">
                <h3><FaUsers /> צוות עבודה</h3>
                <button type="button" className="btn btn-secondary" onClick={handleAddTeamMember}>
                  <FaPlus /> הוסף חבר צוות
                </button>
              </div>
              
              {workTeam.length > 0 ? (
                <div className="work-team-list">
                  {workTeam.map((member, index) => (
                    <div key={index} className="team-member-row">
                      <select
                        value={member.employeeId}
                        onChange={(e) => handleTeamMemberChange(index, 'employeeId', e.target.value)}
                        className="team-select"
                      >
                        <option value={0}>בחר עובד</option>
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.id}>
                            {emp.employeeName} - {emp.position || 'ללא תפקיד'}
                          </option>
                        ))}
                      </select>
                      
                      <input
                        type="number"
                        placeholder="שעות"
                        value={member.hours}
                        onChange={(e) => handleTeamMemberChange(index, 'hours', e.target.value)}
                        className="hours-input"
                        min="0"
                        step="0.5"
                      />
                      
                      <input
                        type="text"
                        placeholder="הערות"
                        value={member.notes}
                        onChange={(e) => handleTeamMemberChange(index, 'notes', e.target.value)}
                        className="notes-input"
                      />
                      
                      <button
                        type="button"
                        className="btn-icon btn-delete"
                        onClick={() => handleRemoveTeamMember(index)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-team">לא הוגדרו חברי צוות עדיין</p>
              )}
            </div>
          )}

          {showClosingDetails() && (
            <div className="form-section">
              <h3>פרטי סגירה</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="closingAmount">
                    סכום סגירה <span className="required">*</span>
                  </label>
                  <input
                    type="number"
                    id="closingAmount"
                    name="closingAmount"
                    value={formData.closingAmount || ''}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="closingDate">תאריך סגירה</label>
                  <input
                    type="date"
                    id="closingDate"
                    name="closingDate"
                    value={formData.closingDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="closingComments">הערות סגירה</label>
                  <textarea
                    id="closingComments"
                    name="closingComments"
                    value={formData.closingComments}
                    onChange={handleChange}
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="form-section calculations">
            <h3><FaChartLine /> נתונים בזמן אמת</h3>
            <div className="calculation-grid">
              <div className="calculation-item">
                <span className="calc-label">סה"כ שעות עבודה:</span>
                <span className="calc-value">{workTeam.reduce((sum, m) => sum + m.hours, 0)} שעות</span>
              </div>
              <div className="calculation-item">
                <span className="calc-label"><FaMoneyBillWave /> עלות משוערת:</span>
                <span className="calc-value cost">₪{estimatedCost.toFixed(2)}</span>
              </div>
              <div className="calculation-item">
                <span className="calc-label">רווחיות משוערת:</span>
                <span className={`calc-value ${estimatedProfitability >= 0 ? 'profit' : 'loss'}`}>
                  ₪{estimatedProfitability.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              ביטול
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <FaSave />
              {loading ? 'שומר...' : 'שמור'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;