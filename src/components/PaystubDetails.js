import React from 'react';
import { usePaystubs } from '../contexts/PaystubContext';

const PaystubDetails = ({ paystub, onClose }) => {
  const { downloadAttachment } = usePaystubs();
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const totalDeductions = paystub.deductions ? Object.values(paystub.deductions).reduce((sum, val) => sum + val, 0) : 0;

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
      <div className="card" style={{ maxWidth: '800px', width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Paystub Details</h2>
          <button 
            onClick={onClose} 
            style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}
          >
            ×
          </button>
        </div>

        {/* Employee Information */}
        <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
          <h3 style={{ marginBottom: '10px', color: '#007bff' }}>Employee Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
            <div><strong>Name:</strong> {paystub.employeeName}</div>
            <div><strong>Employee ID:</strong> {paystub.employeeId}</div>
            <div><strong>Pay Period:</strong> {paystub.payPeriod}</div>
            <div><strong>Pay Date:</strong> {paystub.payDate ? new Date(paystub.payDate).toLocaleDateString() : 'N/A'}</div>
          </div>
        </div>

        {/* Earnings */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '10px', color: '#28a745' }}>Earnings</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #eee' }}>
                <span>Hours Worked:</span>
                <span>{paystub.hoursWorked}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #eee' }}>
                <span>Hourly Rate:</span>
                <span>{formatCurrency(paystub.hourlyRate)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontWeight: 'bold', fontSize: '16px', borderTop: '2px solid #28a745' }}>
                <span>Gross Pay:</span>
                <span style={{ color: '#28a745' }}>{formatCurrency(paystub.grossPay)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Deductions */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '10px', color: '#dc3545' }}>Deductions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #eee' }}>
                <span>Federal Tax:</span>
                <span>{formatCurrency(paystub.deductions?.federalTax || 0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #eee' }}>
                <span>State Tax:</span>
                <span>{formatCurrency(paystub.deductions?.stateTax || 0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #eee' }}>
                <span>Social Security:</span>
                <span>{formatCurrency(paystub.deductions?.socialSecurity || 0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #eee' }}>
                <span>Medicare:</span>
                <span>{formatCurrency(paystub.deductions?.medicare || 0)}</span>
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #eee' }}>
                <span>Health Insurance:</span>
                <span>{formatCurrency(paystub.deductions?.healthInsurance || 0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #eee' }}>
                <span>Retirement:</span>
                <span>{formatCurrency(paystub.deductions?.retirement || 0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontWeight: 'bold', fontSize: '16px', borderTop: '2px solid #dc3545' }}>
                <span>Total Deductions:</span>
                <span style={{ color: '#dc3545' }}>{formatCurrency(totalDeductions)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Net Pay */}
        <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#e8f5e8', borderRadius: '5px', marginBottom: '20px' }}>
          <h3 style={{ color: '#28a745', marginBottom: '10px' }}>Net Pay</h3>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#28a745' }}>
            {formatCurrency(paystub.netPay)}
          </div>
        </div>

        {/* Attachment */}
        {paystub.attachment && (
          <div style={{ textAlign: 'center', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '5px', marginBottom: '20px' }}>
            <h3 style={{ color: '#1976d2', marginBottom: '10px' }}>Attachment</h3>
            <div style={{ fontSize: '16px', color: '#1976d2', marginBottom: '10px' }}>
              📎 {paystub.attachment}
            </div>
            <button 
              className="btn" 
              onClick={() => downloadAttachment(paystub)}
              style={{ backgroundColor: '#1976d2', color: 'white' }}
            >
              📥 Download Attachment
            </button>
          </div>
        )}

        <div style={{ textAlign: 'center' }}>
          <button onClick={onClose} className="btn">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaystubDetails;
