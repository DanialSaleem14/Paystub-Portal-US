import React, { useState, useEffect } from 'react';
import { usePaystubs } from '../contexts/PaystubContext';
import { useAuth } from '../contexts/AuthContext';

const EmployeeManagement = () => {
  const { getEmployees, updateEmployeeNameInPaystubs } = usePaystubs();
  const { user } = useAuth();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [employeeForm, setEmployeeForm] = useState({
    employeeId: '',
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [allEmployees, setAllEmployees] = useState([]);
  const [editingEmployee, setEditingEmployee] = useState(null);

  const employees = getEmployees();

  // Load all employees (from paystubs + created employees)
  useEffect(() => {
    loadAllEmployees();
  }, []);

  const loadAllEmployees = () => {
    // Get employees from paystubs
    const paystubEmployees = getEmployees();
    
    // Get created employees from localStorage
    const createdEmployees = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
    
    // Combine and deduplicate
    const allEmployeeData = [];
    
    // Add employees from paystubs
    Object.entries(paystubEmployees).forEach(([id, name]) => {
      const createdEmp = createdEmployees.find(emp => emp.id === id);
      allEmployeeData.push({
        id,
        name,
        email: createdEmp?.email || 'N/A',
        role: 'employee',
        isCreated: !!createdEmp
      });
    });
    
    // Add created employees not in paystubs yet
    createdEmployees.forEach(emp => {
      if (!paystubEmployees[emp.id]) {
        allEmployeeData.push({
          id: emp.id,
          name: emp.name,
          email: emp.email,
          role: 'employee',
          isCreated: true
        });
      }
    });
    
    setAllEmployees(allEmployeeData);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEmployeeForm(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Clear success message
    if (successMessage) {
      setSuccessMessage('');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!employeeForm.employeeId.trim()) {
      newErrors.employeeId = 'Employee ID is required';
    } else if (!editingEmployee && employees[employeeForm.employeeId]) {
      newErrors.employeeId = 'Employee ID already exists';
    }
    
    if (!employeeForm.name.trim()) {
      newErrors.name = 'Employee name is required';
    }
    
    if (!employeeForm.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(employeeForm.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Password validation for create mode or when password is provided in edit mode
    if (!editingEmployee && !employeeForm.password) {
      newErrors.password = 'Password is required';
    } else if (employeeForm.password && employeeForm.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (employeeForm.password && employeeForm.password !== employeeForm.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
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
      // Get existing employee credentials from localStorage
      const existingCredentials = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
      
      // Check if email already exists
      if (existingCredentials.find(emp => emp.email === employeeForm.email)) {
        setErrors({ email: 'Email already exists' });
        setIsSubmitting(false);
        return;
      }
      
      // Add new employee credentials
      const newEmployee = {
        id: employeeForm.employeeId,
        name: employeeForm.name,
        email: employeeForm.email,
        password: employeeForm.password,
        role: 'employee',
        createdAt: new Date().toISOString()
      };
      
      const updatedCredentials = [...existingCredentials, newEmployee];
      localStorage.setItem('employee_credentials', JSON.stringify(updatedCredentials));
      
      // Debug logging
      console.log('Employee created:', newEmployee);
      console.log('All stored credentials:', JSON.parse(localStorage.getItem('employee_credentials') || '[]'));
      
      setSuccessMessage(`Employee created successfully! Login credentials: ID: ${employeeForm.employeeId}, Password: ${employeeForm.password}`);
      
      // Reset form
      setEmployeeForm({
        employeeId: '',
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
      });
      
      setShowCreateForm(false);
      
      // Reload employees list
      loadAllEmployees();
      
      // Force a re-render of the parent component to update paystub form dropdown
      window.dispatchEvent(new Event('employeeCreated'));
      
    } catch (error) {
      console.error('Error creating employee:', error);
      setErrors({ general: 'Failed to create employee. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setShowCreateForm(false);
    setEditingEmployee(null);
    setEmployeeForm({
      employeeId: '',
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
    setErrors({});
    setSuccessMessage('');
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setEmployeeForm({
      employeeId: employee.id,
      name: employee.name,
      email: employee.email,
      password: '',
      confirmPassword: ''
    });
    setShowCreateForm(true);
  };

  const handleDelete = (employeeId) => {
    if (window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
      try {
        const existingCredentials = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
        const updatedCredentials = existingCredentials.filter(emp => emp.id !== employeeId);
        localStorage.setItem('employee_credentials', JSON.stringify(updatedCredentials));
        
        setSuccessMessage('Employee deleted successfully!');
        loadAllEmployees();
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (error) {
        console.error('Error deleting employee:', error);
        setErrors({ general: 'Failed to delete employee. Please try again.' });
      }
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const existingCredentials = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
      
      // Update the employee
      const updatedCredentials = existingCredentials.map(emp => {
        if (emp.id === editingEmployee.id) {
          return {
            ...emp,
            name: employeeForm.name,
            email: employeeForm.email,
            ...(employeeForm.password && { password: employeeForm.password })
          };
        }
        return emp;
      });
      
      localStorage.setItem('employee_credentials', JSON.stringify(updatedCredentials));
      
      // Update employee name in all existing paystubs
      if (employeeForm.name !== editingEmployee.name) {
        updateEmployeeNameInPaystubs(editingEmployee.id, employeeForm.name);
      }
      
      setSuccessMessage('Employee updated successfully!');
      handleClose();
      loadAllEmployees();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
      
    } catch (error) {
      console.error('Error updating employee:', error);
      setErrors({ general: 'Failed to update employee. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Employee Management</h2>
        <p>Create new employee accounts with login credentials.</p>
      </div>

      {successMessage && (
        <div className="alert alert-success">
          {successMessage}
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <h3>Employee Accounts</h3>
          <button 
            onClick={() => setShowCreateForm(true)} 
            className="btn btn-success"
          >
            Create New Employee
          </button>
        </div>
      </div>

      {/* Existing Employees List */}
      <div className="card">
        <h3>All Employees ({allEmployees.length})</h3>
        {allEmployees.length === 0 ? (
          <p>No employees found. Create your first employee account.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '15px', marginTop: '15px' }}>
            {allEmployees.map((employee) => (
              <div key={employee.id} style={{ padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px', border: '1px solid #ddd' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ marginBottom: '8px', color: '#007bff' }}>{employee.name}</h4>
                    <p style={{ margin: '5px 0', fontSize: '14px' }}><strong>ID:</strong> {employee.id}</p>
                    <p style={{ margin: '5px 0', fontSize: '14px' }}><strong>Email:</strong> {employee.email}</p>
                    <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}>Role: Employee</p>
                    <p style={{ margin: '5px 0', fontSize: '12px', color: employee.isCreated ? '#28a745' : '#ffc107' }}>
                      {employee.isCreated ? '✅ Account Created' : '📄 Paystub Only'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '5px', flexDirection: 'column' }}>
                    {employee.isCreated && (
                      <>
                        <button
                          onClick={() => handleEdit(employee)}
                          className="btn"
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDelete(employee.id)}
                          className="btn btn-danger"
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                        >
                          🗑️ Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Employee Modal */}
      {showCreateForm && (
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
          <div className="card" style={{ maxWidth: '500px', width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3>{editingEmployee ? 'Edit Employee' : 'Create New Employee'}</h3>
              <button onClick={handleClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
            </div>

            {errors.general && (
              <div className="alert alert-error" style={{ marginBottom: '20px' }}>
                {errors.general}
              </div>
            )}

            <form onSubmit={editingEmployee ? handleUpdate : handleSubmit}>
              <div className="form-group">
                <label htmlFor="employeeId">Employee ID:</label>
                <input
                  type="text"
                  id="employeeId"
                  name="employeeId"
                  value={employeeForm.employeeId}
                  onChange={handleChange}
                  placeholder="e.g., emp004"
                  required
                  disabled={editingEmployee ? true : false}
                />
                {errors.employeeId && <div style={{ color: 'red', fontSize: '12px' }}>{errors.employeeId}</div>}
                {editingEmployee && <div style={{ color: '#666', fontSize: '12px' }}>Employee ID cannot be changed</div>}
              </div>

              <div className="form-group">
                <label htmlFor="name">Full Name:</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={employeeForm.name}
                  onChange={handleChange}
                  placeholder="Enter employee full name"
                  required
                />
                {errors.name && <div style={{ color: 'red', fontSize: '12px' }}>{errors.name}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="email">Email:</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={employeeForm.email}
                  onChange={handleChange}
                  placeholder="employee@company.com"
                  required
                />
                {errors.email && <div style={{ color: 'red', fontSize: '12px' }}>{errors.email}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="password">Password:</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={employeeForm.password}
                  onChange={handleChange}
                  placeholder={editingEmployee ? "Leave blank to keep current password" : "Minimum 6 characters"}
                  required={!editingEmployee}
                />
                {errors.password && <div style={{ color: 'red', fontSize: '12px' }}>{errors.password}</div>}
                {editingEmployee && <div style={{ color: '#666', fontSize: '12px' }}>Leave blank to keep current password</div>}
              </div>

              {employeeForm.password && (
                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password:</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={employeeForm.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm password"
                    required={!!employeeForm.password}
                  />
                  {errors.confirmPassword && <div style={{ color: 'red', fontSize: '12px' }}>{errors.confirmPassword}</div>}
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (editingEmployee ? 'Updating...' : 'Creating...') : (editingEmployee ? 'Update Employee' : 'Create Employee')}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={handleClose}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;
