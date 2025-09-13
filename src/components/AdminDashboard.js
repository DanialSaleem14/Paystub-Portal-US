import React, { useState } from 'react';
import { usePaystubs } from '../contexts/PaystubContext';
import PaystubForm from './PaystubForm';
import PaystubList from './PaystubList';

const AdminDashboard = () => {
  const { paystubs, getEmployees } = usePaystubs();
  const [showForm, setShowForm] = useState(false);
  const [editingPaystub, setEditingPaystub] = useState(null);
  const [filterEmployee, setFilterEmployee] = useState('');

  const employees = getEmployees();
  const totalEmployees = Object.keys(employees).length;
  const totalPaystubs = paystubs.length;
  const currentMonthPaystubs = paystubs.filter(paystub => 
    paystub.payDate && paystub.payDate.startsWith('2024-01') // This month's paystubs
  ).length;

  const handleAddPaystub = () => {
    setEditingPaystub(null);
    setShowForm(true);
  };

  const handleEditPaystub = (paystub) => {
    setEditingPaystub(paystub);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingPaystub(null);
  };

  const filteredPaystubs = filterEmployee 
    ? paystubs.filter(paystub => paystub.employeeId === filterEmployee)
    : paystubs;

  return (
    <div className="container">
      <div className="card">
        <h2>Admin Dashboard</h2>
        <p>Manage employee paystubs and view system statistics.</p>
      </div>

      {/* Statistics Cards */}
      <div className="dashboard">
        <div className="card stats-card">
          <h3>{totalEmployees}</h3>
          <p>Total Employees</p>
        </div>
        <div className="card stats-card">
          <h3>{totalPaystubs}</h3>
          <p>Total Paystubs</p>
        </div>
        <div className="card stats-card">
          <h3>{currentMonthPaystubs}</h3>
          <p>This Month's Paystubs</p>
        </div>
      </div>

      {/* Actions */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <button onClick={handleAddPaystub} className="btn btn-success">
            Add New Paystub
          </button>
          
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <label htmlFor="employeeFilter">Filter by Employee:</label>
            <select
              id="employeeFilter"
              value={filterEmployee}
              onChange={(e) => setFilterEmployee(e.target.value)}
              style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ddd' }}
            >
              <option value="">All Employees</option>
              {Object.entries(employees).map(([id, name]) => (
                <option key={id} value={id}>{name} ({id})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Paystub List */}
      <PaystubList 
        paystubs={filteredPaystubs} 
        onEdit={handleEditPaystub}
        isAdmin={true}
      />

      {/* Paystub Form Modal */}
      {showForm && (
        <PaystubForm
          paystub={editingPaystub}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
