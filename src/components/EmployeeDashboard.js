import React, { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePaystubs } from '../contexts/PaystubContext';
import PaystubList from './PaystubList';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const { getPaystubsByEmployee } = usePaystubs();
  const [sortBy, setSortBy] = useState('payDate');
  const [sortOrder, setSortOrder] = useState('desc');

  const paystubs = useMemo(() => {
    const employeePaystubs = getPaystubsByEmployee(user.id);
    
    // Sort paystubs
    return employeePaystubs.sort((a, b) => {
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
  }, [user.id, getPaystubsByEmployee, sortBy, sortOrder]);

  const totalEarnings = useMemo(() => {
    return paystubs.reduce((sum, paystub) => sum + paystub.netPay, 0);
  }, [paystubs]);

  const currentYearEarnings = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return paystubs
      .filter(paystub => paystub.payDate && new Date(paystub.payDate).getFullYear() === currentYear)
      .reduce((sum, paystub) => sum + paystub.netPay, 0);
  }, [paystubs]);

  const latestPaystub = paystubs.length > 0 ? paystubs[0] : null;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Employee Dashboard</h2>
        <p>Welcome, {user.name}! View your paystubs and earnings information.</p>
      </div>

      {/* Statistics Cards */}
      <div className="dashboard">
        <div className="card stats-card">
          <h3>{paystubs.length}</h3>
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
      </div>

      {/* Latest Paystub Summary */}
      {latestPaystub && (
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
              {latestPaystub.hoursWorked}
            </div>
            <div>
              <strong>Hourly Rate:</strong><br />
              {formatCurrency(latestPaystub.hourlyRate)}
            </div>
          </div>
        </div>
      )}

      {/* Paystub List Controls */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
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
        </div>
      </div>

      {/* Paystub List */}
      {paystubs.length > 0 ? (
        <PaystubList 
          paystubs={paystubs} 
          isAdmin={false}
        />
      ) : (
        <div className="card">
          <h3>No Paystubs Found</h3>
          <p>You don't have any paystubs yet. Contact your administrator if you believe this is an error.</p>
        </div>
      )}

      {/* Yearly Summary */}
      {paystubs.length > 0 && (
        <div className="card">
          <h3>Yearly Summary</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginTop: '15px' }}>
            {Object.entries(
              paystubs.reduce((yearly, paystub) => {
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
    </div>
  );
};

export default EmployeeDashboard;
