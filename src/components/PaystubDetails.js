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

  const handlePrint = () => {
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    
    // Generate the print content
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Paystub - ${paystub.employeeName}</title>
        <style>
          @media print {
            @page { margin: 0.5in; }
            body { font-family: Arial, sans-serif; font-size: 12px; }
          }
          .paystub-container {
            max-width: 8.5in;
            margin: 0 auto;
            padding: 20px;
            border: 2px solid #333;
            font-family: Arial, sans-serif;
            background: white;
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #333;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          .company-name {
            font-size: 24px;
            font-weight: bold;
            color: #333;
            margin-bottom: 5px;
          }
          .paystub-title {
            font-size: 18px;
            color: #666;
            margin-bottom: 10px;
          }
          .pay-period {
            font-size: 14px;
            color: #333;
            font-weight: bold;
          }
          .employee-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 20px;
            padding: 15px;
            background-color: #f8f9fa;
            border: 1px solid #ddd;
          }
          .info-section h4 {
            margin: 0 0 10px 0;
            color: #333;
            border-bottom: 1px solid #ccc;
            padding-bottom: 5px;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 5px;
            padding: 2px 0;
          }
          .earnings-section, .deductions-section {
            margin-bottom: 20px;
          }
          .section-header {
            background-color: #333;
            color: white;
            padding: 8px 15px;
            margin: 0;
            font-weight: bold;
          }
          .section-content {
            border: 1px solid #ddd;
            border-top: none;
            padding: 15px;
          }
          .earnings-grid, .deductions-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
          }
          .net-pay {
            text-align: center;
            padding: 20px;
            background-color: #e8f5e8;
            border: 2px solid #28a745;
            border-radius: 5px;
            margin: 20px 0;
          }
          .net-pay-amount {
            font-size: 28px;
            font-weight: bold;
            color: #28a745;
            margin-top: 10px;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px solid #ddd;
            font-size: 10px;
            color: #666;
          }
          .no-print {
            display: none;
          }
        </style>
      </head>
      <body>
        <div class="paystub-container">
          <div class="header">
            <div class="company-name">SOL MAN ENERGY CONSULTANTS</div>
            <div class="paystub-title">PAYROLL STATEMENT</div>
            <div class="pay-period">Pay Period: ${paystub.payPeriod}</div>
            <div class="pay-period">Pay Date: ${paystub.payDate ? new Date(paystub.payDate).toLocaleDateString() : 'N/A'}</div>
          </div>

          <div class="employee-info">
            <div class="info-section">
              <h4>Employee Information</h4>
              <div class="info-row">
                <span><strong>Name:</strong></span>
                <span>${paystub.employeeName}</span>
              </div>
              <div class="info-row">
                <span><strong>Employee ID:</strong></span>
                <span>${paystub.employeeId}</span>
              </div>
            </div>
            <div class="info-section">
              <h4>Pay Period Details</h4>
              <div class="info-row">
                <span><strong>Pay Period:</strong></span>
                <span>${paystub.payPeriod}</span>
              </div>
              <div class="info-row">
                <span><strong>Pay Date:</strong></span>
                <span>${paystub.payDate ? new Date(paystub.payDate).toLocaleDateString() : 'N/A'}</span>
              </div>
            </div>
          </div>

          <div class="earnings-section">
            <h3 class="section-header">EARNINGS</h3>
            <div class="section-content">
              <div class="earnings-grid">
                <div>
                  <div class="info-row">
                    <span>Hours Worked:</span>
                    <span>${paystub.hoursWorked}</span>
                  </div>
                  <div class="info-row">
                    <span>Hourly Rate:</span>
                    <span>${formatCurrency(paystub.hourlyRate)}</span>
                  </div>
                </div>
                <div>
                  <div class="info-row" style="border-top: 2px solid #28a745; padding-top: 10px; font-weight: bold; font-size: 16px;">
                    <span>Gross Pay:</span>
                    <span style="color: #28a745;">${formatCurrency(paystub.grossPay)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="deductions-section">
            <h3 class="section-header">DEDUCTIONS</h3>
            <div class="section-content">
              <div class="deductions-grid">
                <div>
                  <div class="info-row">
                    <span>Federal Tax:</span>
                    <span>${formatCurrency(paystub.deductions?.federalTax || 0)}</span>
                  </div>
                  <div class="info-row">
                    <span>State Tax:</span>
                    <span>${formatCurrency(paystub.deductions?.stateTax || 0)}</span>
                  </div>
                  <div class="info-row">
                    <span>Social Security:</span>
                    <span>${formatCurrency(paystub.deductions?.socialSecurity || 0)}</span>
                  </div>
                  <div class="info-row">
                    <span>Medicare:</span>
                    <span>${formatCurrency(paystub.deductions?.medicare || 0)}</span>
                  </div>
                </div>
                <div>
                  <div class="info-row">
                    <span>Health Insurance:</span>
                    <span>${formatCurrency(paystub.deductions?.healthInsurance || 0)}</span>
                  </div>
                  <div class="info-row">
                    <span>Retirement:</span>
                    <span>${formatCurrency(paystub.deductions?.retirement || 0)}</span>
                  </div>
                  <div class="info-row" style="border-top: 2px solid #dc3545; padding-top: 10px; font-weight: bold; font-size: 16px;">
                    <span>Total Deductions:</span>
                    <span style="color: #dc3545;">${formatCurrency(totalDeductions)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="net-pay">
            <h3 style="margin: 0; color: #28a745;">NET PAY</h3>
            <div class="net-pay-amount">${formatCurrency(paystub.netPay)}</div>
          </div>

          <div class="footer">
            <p>This is a computer-generated paystub. No signature required.</p>
            <p>Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
            ${paystub.attachment ? `<p>Attachment: ${paystub.attachment}</p>` : ''}
          </div>
        </div>
      </body>
      </html>
    `;
    
    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // Wait for content to load, then print
    printWindow.onload = function() {
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    };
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
          <button 
            onClick={handlePrint} 
            className="btn"
            style={{ 
              backgroundColor: '#28a745', 
              color: 'white', 
              marginRight: '10px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            🖨️ Print Paystub
          </button>
          <button onClick={onClose} className="btn">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaystubDetails;
