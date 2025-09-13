import React, { useState, useEffect } from 'react';
import { usePaystubs } from '../contexts/PaystubContext';

const PaystubForm = ({ paystub, onClose }) => {
  const { addPaystub, updatePaystub, getEmployees } = usePaystubs();
  const [formData, setFormData] = useState({
    employeeId: '',
    employeeName: '',
    payPeriod: '',
    grossPay: '',
    hourlyRate: '',
    hoursWorked: '',
    healthInsurance: 150,
    retirement: 250,
    payDate: '',
    attachment: null
  });
  const [isNewEmployee, setIsNewEmployee] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [employees, setEmployees] = useState(getEmployees());

  // Listen for employee creation events to refresh the employees list
  useEffect(() => {
    const handleEmployeeCreated = () => {
      setEmployees(getEmployees());
    };

    window.addEventListener('employeeCreated', handleEmployeeCreated);
    
    return () => {
      window.removeEventListener('employeeCreated', handleEmployeeCreated);
    };
  }, [getEmployees]);

  useEffect(() => {
    // Refresh employees list when form opens
    setEmployees(getEmployees());
    
    if (paystub) {
      setFormData({
        employeeId: paystub.employeeId,
        employeeName: paystub.employeeName,
        payPeriod: paystub.payPeriod,
        grossPay: paystub.grossPay,
        hourlyRate: paystub.hourlyRate,
        hoursWorked: paystub.hoursWorked,
        healthInsurance: paystub.deductions?.healthInsurance || 150,
        retirement: paystub.deductions?.retirement || 250,
        payDate: paystub.payDate,
        attachment: paystub.attachment || null
      });
      setIsNewEmployee(false); // Existing paystub, not a new employee
    } else {
      // Set default values for new paystub
      const today = new Date().toISOString().split('T')[0];
      setFormData(prev => ({
        ...prev,
        payDate: today,
        payPeriod: `${today} to ${today}`
      }));
      setIsNewEmployee(false); // Reset for new paystub
    }
  }, [paystub, getEmployees]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === 'employeeId') {
      if (value === 'new') {
        setIsNewEmployee(true);
        setFormData(prev => ({
          ...prev,
          employeeId: '',
          employeeName: ''
        }));
      } else {
        setIsNewEmployee(false);
        setFormData(prev => ({
          ...prev,
          employeeId: value,
          employeeName: employees[value] || ''
        }));
      }
    } else if (name === 'attachment' && files && files[0]) {
      setFormData(prev => ({
        ...prev,
        [name]: files[0]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.employeeId) newErrors.employeeId = 'Employee ID is required';
    if (!formData.employeeName) newErrors.employeeName = 'Employee name is required';
    if (!formData.payPeriod) newErrors.payPeriod = 'Pay period is required';
    if (!formData.grossPay || formData.grossPay <= 0) newErrors.grossPay = 'Gross pay must be greater than 0';
    if (!formData.hourlyRate || formData.hourlyRate <= 0) newErrors.hourlyRate = 'Hourly rate must be greater than 0';
    if (!formData.hoursWorked || formData.hoursWorked <= 0) newErrors.hoursWorked = 'Hours worked must be greater than 0';
    if (!formData.payDate) newErrors.payDate = 'Pay date is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const paystubData = {
        ...formData,
        grossPay: parseFloat(formData.grossPay),
        hourlyRate: parseFloat(formData.hourlyRate),
        hoursWorked: parseFloat(formData.hoursWorked),
        healthInsurance: parseFloat(formData.healthInsurance),
        retirement: parseFloat(formData.retirement)
      };

      if (paystub) {
        updatePaystub(paystub.id, paystubData);
      } else {
        addPaystub(paystubData);
      }
      
      onClose();
    } catch (error) {
      console.error('Error saving paystub:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div className="card" style={{ maxWidth: '600px', width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>{paystub ? 'Edit Paystub' : 'Add New Paystub'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="employeeId">Employee ID:</label>
            <select
              id="employeeId"
              name="employeeId"
              value={isNewEmployee ? "new" : formData.employeeId}
              onChange={handleChange}
              required
            >
              <option value="">Select Employee</option>
              {Object.entries(employees).map(([id, name]) => (
                <option key={id} value={id}>{name} ({id})</option>
              ))}
              <option value="new">Add New Employee</option>
            </select>
            {errors.employeeId && <div style={{ color: 'red', fontSize: '12px' }}>{errors.employeeId}</div>}
          </div>

          {isNewEmployee && (
            <div className="form-group">
              <label htmlFor="newEmployeeId">New Employee ID:</label>
              <input
                type="text"
                id="newEmployeeId"
                name="newEmployeeId"
                value={formData.employeeId}
                placeholder="e.g., emp004"
                onChange={(e) => {
                  setFormData(prev => ({ 
                    ...prev, 
                    employeeId: e.target.value
                  }));
                }}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="employeeName">Employee Name:</label>
            <input
              type="text"
              id="employeeName"
              name="employeeName"
              value={formData.employeeName}
              onChange={handleChange}
              required
              placeholder="Enter employee full name"
            />
            {errors.employeeName && <div style={{ color: 'red', fontSize: '12px' }}>{errors.employeeName}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="payPeriod">Pay Period:</label>
            <input
              type="text"
              id="payPeriod"
              name="payPeriod"
              value={formData.payPeriod}
              onChange={handleChange}
              required
              placeholder="e.g., 2024-01-01 to 2024-01-15"
            />
            {errors.payPeriod && <div style={{ color: 'red', fontSize: '12px' }}>{errors.payPeriod}</div>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label htmlFor="grossPay">Gross Pay ($):</label>
              <input
                type="number"
                id="grossPay"
                name="grossPay"
                value={formData.grossPay}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
              />
              {errors.grossPay && <div style={{ color: 'red', fontSize: '12px' }}>{errors.grossPay}</div>}
            </div>

            <div className="form-group">
              <label htmlFor="hourlyRate">Hourly Rate ($):</label>
              <input
                type="number"
                id="hourlyRate"
                name="hourlyRate"
                value={formData.hourlyRate}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
              />
              {errors.hourlyRate && <div style={{ color: 'red', fontSize: '12px' }}>{errors.hourlyRate}</div>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label htmlFor="hoursWorked">Hours Worked:</label>
              <input
                type="number"
                id="hoursWorked"
                name="hoursWorked"
                value={formData.hoursWorked}
                onChange={handleChange}
                required
                min="0"
                step="0.5"
              />
              {errors.hoursWorked && <div style={{ color: 'red', fontSize: '12px' }}>{errors.hoursWorked}</div>}
            </div>

            <div className="form-group">
              <label htmlFor="payDate">Pay Date:</label>
              <input
                type="date"
                id="payDate"
                name="payDate"
                value={formData.payDate}
                onChange={handleChange}
                required
              />
              {errors.payDate && <div style={{ color: 'red', fontSize: '12px' }}>{errors.payDate}</div>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label htmlFor="healthInsurance">Health Insurance ($):</label>
              <input
                type="number"
                id="healthInsurance"
                name="healthInsurance"
                value={formData.healthInsurance}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>

            <div className="form-group">
              <label htmlFor="retirement">Retirement ($):</label>
              <input
                type="number"
                id="retirement"
                name="retirement"
                value={formData.retirement}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>
          </div>

          {/* File Upload */}
          <div className="form-group">
            <label htmlFor="attachment">Attachment (PDF, Image):</label>
            <input
              type="file"
              id="attachment"
              name="attachment"
              accept=".pdf,.jpg,.jpeg,.png,.gif"
              onChange={handleChange}
            />
            {formData.attachment && (
              <div style={{ marginTop: '5px', fontSize: '12px', color: '#666' }}>
                Selected: {formData.attachment.name}
              </div>
            )}
            {paystub?.attachment && !formData.attachment && (
              <div style={{ marginTop: '5px', fontSize: '12px', color: '#666' }}>
                Current file: {paystub.attachment}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button
              type="submit"
              className="btn btn-success"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : (paystub ? 'Update Paystub' : 'Add Paystub')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaystubForm;
