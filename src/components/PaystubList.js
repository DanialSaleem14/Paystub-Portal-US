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

  const handlePrint = (paystub) => {
    const totalDeductions = paystub.deductions ? Object.values(paystub.deductions).reduce((sum, val) => sum + val, 0) : 0;
    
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
            <button 
              onClick={() => handlePrint(paystub)} 
              className="btn"
              style={{ backgroundColor: '#28a745', color: 'white' }}
            >
              🖨️ Print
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
