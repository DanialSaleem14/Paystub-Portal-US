import React, { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePaystubs } from '../contexts/PaystubContext';
import PaystubForm from './PaystubForm';
import PaystubList from './PaystubList';
import PaystubDetails from './PaystubDetails';
import EmployeeManagement from './EmployeeManagement';

const MainDashboard = () => {
  const { user } = useAuth();
  const { paystubs, getEmployees, getPaystubsByEmployee } = usePaystubs();
  const [showForm, setShowForm] = useState(false);
  const [editingPaystub, setEditingPaystub] = useState(null);
  const [selectedPaystub, setSelectedPaystub] = useState(null);
  const [filterEmployee, setFilterEmployee] = useState('');
  const [sortBy, setSortBy] = useState('payDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [activeTab, setActiveTab] = useState('paystubs'); // 'paystubs' or 'employees'

  const employees = getEmployees();
  const totalEmployees = Object.keys(employees).length;
  const totalPaystubs = paystubs.length;
  const currentMonthPaystubs = paystubs.filter(paystub => 
    paystub.payDate && paystub.payDate.startsWith('2024-01')
  ).length;

  // Get employee-specific paystubs if user is an employee
  const employeePaystubs = useMemo(() => {
    if (user.role === 'employee') {
      return getPaystubsByEmployee(user.id).sort((a, b) => {
        let aValue, bValue;
        
        switch (sortBy) {
          case 'payDate':
            aValue = new Date(a.payDate);
            bValue = new Date(b.payDate);
            break;
          case 'grossPay':
            aValue = a.grossPay;
            bValue = b.grossPay;
            break;
          case 'netPay':
            aValue = a.netPay;
            bValue = b.netPay;
            break;
          default:
            aValue = a[sortBy];
            bValue = b[sortBy];
        }
        
        if (sortOrder === 'asc') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    }
    return [];
  }, [user.id, user.role, getPaystubsByEmployee, sortBy, sortOrder]);

  const totalEarnings = useMemo(() => {
    if (user.role === 'employee') {
      return employeePaystubs.reduce((sum, paystub) => sum + paystub.netPay, 0);
    }
    return 0;
  }, [employeePaystubs, user.role]);

  const currentYearEarnings = useMemo(() => {
    if (user.role === 'employee') {
      const currentYear = new Date().getFullYear();
      return employeePaystubs
        .filter(paystub => paystub.payDate && new Date(paystub.payDate).getFullYear() === currentYear)
        .reduce((sum, paystub) => sum + paystub.netPay, 0);
    }
    return 0;
  }, [employeePaystubs, user.role]);

  const latestPaystub = user.role === 'employee' && employeePaystubs.length > 0 ? employeePaystubs[0] : null;

  const filteredPaystubs = filterEmployee 
    ? paystubs.filter(paystub => paystub.employeeId === filterEmployee)
    : paystubs;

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

  const handleViewPaystub = (paystub) => {
    setSelectedPaystub(paystub);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="card">
        <h2>{user.role === 'admin' ? 'Admin Dashboard' : 'Employee Dashboard'}</h2>
        <p>Welcome, {user.name}! {user.role === 'admin' ? 'Manage employee paystubs and view system statistics.' : 'View your paystubs and earnings information.'}</p>
        
        {/* Admin Navigation Tabs */}
        {user.role === 'admin' && (
          <div style={{ marginTop: '20px' }}>
            <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid #ddd' }}>
              <button
                className={`btn ${activeTab === 'paystubs' ? 'btn-success' : ''}`}
                onClick={() => setActiveTab('paystubs')}
                style={{ 
                  background: activeTab === 'paystubs' ? '#28a745' : 'transparent',
                  color: activeTab === 'paystubs' ? 'white' : '#007bff',
                  border: '1px solid #ddd',
                  borderRadius: '5px 5px 0 0'
                }}
              >
                Paystub Management
              </button>
              <button
                className={`btn ${activeTab === 'employees' ? 'btn-success' : ''}`}
                onClick={() => setActiveTab('employees')}
                style={{ 
                  background: activeTab === 'employees' ? '#28a745' : 'transparent',
                  color: activeTab === 'employees' ? 'white' : '#007bff',
                  border: '1px solid #ddd',
                  borderRadius: '5px 5px 0 0'
                }}
              >
                Employee Management
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Content based on user role and active tab */}
      {user.role === 'admin' && activeTab === 'employees' ? (
        <EmployeeManagement />
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="dashboard">
            {user.role === 'admin' ? (
              <>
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
              </>
            ) : (
              <>
                <div className="card stats-card">
                  <h3>{employeePaystubs.length}</h3>
                  <p>Total Paystubs</p>
                </div>
                <div className="card stats-card">
                  <h3>{formatCurrency(totalEarnings)}</h3>
                  <p>Total Earnings</p>
                </div>
                <div className="card stats-card">
                  <h3>{formatCurrency(currentYearEarnings)}</h3>
                  <p>{new Date().getFullYear()} Earnings</p>
                </div>
              </>
            )}
          </div>

      {/* Employee Latest Paystub Summary */}
      {user.role === 'employee' && latestPaystub && (
        <div className="card">
          <h3>Latest Paystub Summary</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginTop: '15px' }}>
            <div>
              <strong>Pay Period:</strong><br />
              {latestPaystub.payPeriod}
            </div>
            <div>
              <strong>Pay Date:</strong><br />
              {latestPaystub.payDate ? new Date(latestPaystub.payDate).toLocaleDateString() : 'N/A'}
            </div>
            <div>
              <strong>Gross Pay:</strong><br />
              {formatCurrency(latestPaystub.grossPay)}
            </div>
            <div>
              <strong>Net Pay:</strong><br />
              <span style={{ color: '#28a745', fontWeight: 'bold' }}>
                {formatCurrency(latestPaystub.netPay)}
              </span>
            </div>
            <div>
              <strong>Hours Worked:</strong><br />
              {latestPaystub.hoursWorked || 'N/A'}
            </div>
            <div>
              <strong>Hourly Rate:</strong><br />
              {formatCurrency(latestPaystub.hourlyRate || 0)}
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          {user.role === 'admin' ? (
            <>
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
            </>
          ) : (
            <>
              <h3>Your Paystubs</h3>
              
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <label htmlFor="sortBy">Sort by:</label>
                <select
                  id="sortBy"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ddd' }}
                >
                  <option value="payDate">Pay Date</option>
                  <option value="grossPay">Gross Pay</option>
                  <option value="netPay">Net Pay</option>
                  <option value="payPeriod">Pay Period</option>
                </select>
                
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ddd' }}
                >
                  <option value="desc">Newest First</option>
                  <option value="asc">Oldest First</option>
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Paystub List */}
      {user.role === 'admin' ? (
        <PaystubList 
          paystubs={filteredPaystubs} 
          onEdit={handleEditPaystub}
          onView={handleViewPaystub}
          isAdmin={true}
        />
      ) : (
        <>
          {employeePaystubs.length > 0 ? (
            <PaystubList 
              paystubs={employeePaystubs} 
              onView={handleViewPaystub}
              isAdmin={false}
            />
          ) : (
            <div className="card">
              <h3>No Paystubs Found</h3>
              <p>You don't have any paystubs yet. Contact your administrator if you believe this is an error.</p>
            </div>
          )}
        </>
      )}

      {/* Yearly Summary for Employees */}
      {user.role === 'employee' && employeePaystubs.length > 0 && (
        <div className="card">
          <h3>Yearly Summary</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginTop: '15px' }}>
            {Object.entries(
              employeePaystubs.reduce((yearly, paystub) => {
                if (!paystub.payDate) return yearly;
                const year = new Date(paystub.payDate).getFullYear();
                if (!yearly[year]) {
                  yearly[year] = { count: 0, grossPay: 0, netPay: 0 };
                }
                yearly[year].count += 1;
                yearly[year].grossPay += paystub.grossPay;
                yearly[year].netPay += paystub.netPay;
                return yearly;
              }, {})
            ).map(([year, data]) => (
              <div key={year} style={{ padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px', textAlign: 'center' }}>
                <h4>{year}</h4>
                <p><strong>{data.count}</strong> paystubs</p>
                <p><strong>{formatCurrency(data.grossPay)}</strong> gross</p>
                <p><strong style={{ color: '#28a745' }}>{formatCurrency(data.netPay)}</strong> net</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Paystub Form Modal */}
      {showForm && (
        <PaystubForm
          paystub={editingPaystub}
          onClose={handleFormClose}
        />
      )}

          {/* Paystub Details Modal */}
          {selectedPaystub && (
            <PaystubDetails 
              paystub={selectedPaystub} 
              onClose={() => setSelectedPaystub(null)} 
            />
          )}
        </>
      )}
    </div>
  );
};

export default MainDashboard;
