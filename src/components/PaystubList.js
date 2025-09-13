import React, { useState } from 'react';
import { usePaystubs } from '../contexts/PaystubContext';
import PaystubDetails from './PaystubDetails';

const PaystubList = ({ paystubs, onEdit, onView, isAdmin = false }) => {
  const { deletePaystub, downloadAttachment } = usePaystubs();
  const [selectedPaystub, setSelectedPaystub] = useState(null);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this paystub?')) {
      deletePaystub(id);
    }
  };

  const handleView = (paystub) => {
    if (onView) {
      onView(paystub);
    } else {
      setSelectedPaystub(paystub);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (paystubs.length === 0) {
    return (
      <div className="card">
        <h3>No Paystubs Found</h3>
        <p>No paystubs match your current filter criteria.</p>
      </div>
    );
  }

  return (
    <div className="paystub-list">
      {paystubs.map(paystub => (
        <div key={paystub.id} className="paystub-item">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div>
              <h4>{paystub.employeeName}</h4>
              <p style={{ color: '#666', fontSize: '14px' }}>ID: {paystub.employeeId}</p>
              <p style={{ color: '#666', fontSize: '14px' }}>Pay Period: {paystub.payPeriod}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#28a745' }}>
                {formatCurrency(paystub.netPay)}
              </div>
              <div style={{ fontSize: '14px', color: '#666' }}>
                Gross: {formatCurrency(paystub.grossPay)}
              </div>
              <div style={{ fontSize: '14px', color: '#666' }}>
                Pay Date: {paystub.payDate ? new Date(paystub.payDate).toLocaleDateString() : 'N/A'}
              </div>
            </div>
          </div>

          <div className="paystub-details">
            <div>
              <strong>Hours Worked:</strong> {paystub.hoursWorked || 'N/A'}
            </div>
            <div>
              <strong>Hourly Rate:</strong> {formatCurrency(paystub.hourlyRate || 0)}
            </div>
            <div>
              <strong>Federal Tax:</strong> {formatCurrency(paystub.deductions?.federalTax || 0)}
            </div>
            <div>
              <strong>State Tax:</strong> {formatCurrency(paystub.deductions?.stateTax || 0)}
            </div>
            <div>
              <strong>Social Security:</strong> {formatCurrency(paystub.deductions?.socialSecurity || 0)}
            </div>
            <div>
              <strong>Medicare:</strong> {formatCurrency(paystub.deductions?.medicare || 0)}
            </div>
            <div>
              <strong>Health Insurance:</strong> {formatCurrency(paystub.deductions?.healthInsurance || 0)}
            </div>
            <div>
              <strong>Retirement:</strong> {formatCurrency(paystub.deductions?.retirement || 0)}
            </div>
          </div>

          {paystub.attachment && (
            <div style={{ marginTop: '10px', padding: '8px', backgroundColor: '#e3f2fd', borderRadius: '4px', fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>📎 {paystub.attachment}</span>
              <button 
                onClick={() => downloadAttachment(paystub)}
                className="btn"
                style={{ padding: '4px 8px', fontSize: '12px', backgroundColor: '#1976d2', color: 'white' }}
              >
                📥 Download
              </button>
            </div>
          )}

          <div className="actions">
            <button 
              onClick={() => handleView(paystub)} 
              className="btn"
            >
              View Details
            </button>
            {isAdmin && (
              <>
                <button 
                  onClick={() => onEdit(paystub)} 
                  className="btn"
                >
                  Edit
                </button>
                <button 
                  onClick={() => handleDelete(paystub.id)} 
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      ))}

      {/* Paystub Details Modal */}
      {selectedPaystub && (
        <PaystubDetails 
          paystub={selectedPaystub} 
          onClose={() => setSelectedPaystub(null)} 
        />
      )}
    </div>
  );
};

export default PaystubList;
