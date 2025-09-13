import React, { createContext, useContext, useState, useEffect } from 'react';

const PaystubContext = createContext();

export const usePaystubs = () => {
  const context = useContext(PaystubContext);
  if (!context) {
    throw new Error('usePaystubs must be used within a PaystubProvider');
  }
  return context;
};

export const PaystubProvider = ({ children }) => {
  const [paystubs, setPaystubs] = useState([]);

  // Sample paystub data
  const samplePaystubs = [
    {
      id: '1',
      employeeId: 'emp001',
      employeeName: 'John Doe',
      payPeriod: '2024-01-01 to 2024-01-15',
      grossPay: 5000.00,
      deductions: {
        federalTax: 750.00,
        stateTax: 200.00,
        socialSecurity: 310.00,
        medicare: 72.50,
        healthInsurance: 150.00,
        retirement: 250.00
      },
      netPay: 3267.50,
      payDate: '2024-01-20',
      hoursWorked: 80,
      hourlyRate: 62.50,
      attachment: 'sample_paystub_1.pdf'
    },
    {
      id: '2',
      employeeId: 'emp002',
      employeeName: 'Jane Smith',
      payPeriod: '2024-01-01 to 2024-01-15',
      grossPay: 4500.00,
      deductions: {
        federalTax: 675.00,
        stateTax: 180.00,
        socialSecurity: 279.00,
        medicare: 65.25,
        healthInsurance: 150.00,
        retirement: 225.00
      },
      netPay: 2925.75,
      payDate: '2024-01-20',
      hoursWorked: 80,
      hourlyRate: 56.25,
      attachment: 'sample_paystub_2.pdf'
    },
    {
      id: '3',
      employeeId: 'emp001',
      employeeName: 'John Doe',
      payPeriod: '2024-01-16 to 2024-01-31',
      grossPay: 5000.00,
      deductions: {
        federalTax: 750.00,
        stateTax: 200.00,
        socialSecurity: 310.00,
        medicare: 72.50,
        healthInsurance: 150.00,
        retirement: 250.00
      },
      netPay: 3267.50,
      payDate: '2024-02-05',
      hoursWorked: 80,
      hourlyRate: 62.50,
      attachment: 'sample_paystub_3.pdf'
    }
  ];

  useEffect(() => {
    // Load paystubs from localStorage or use sample data
    const savedPaystubs = localStorage.getItem('paystubs');
    if (savedPaystubs) {
      setPaystubs(JSON.parse(savedPaystubs));
    } else {
      setPaystubs(samplePaystubs);
      localStorage.setItem('paystubs', JSON.stringify(samplePaystubs));
    }
  }, []);

  const addPaystub = (paystubData) => {
    const newPaystub = {
      ...paystubData,
      id: Date.now().toString(),
      deductions: {
        federalTax: (paystubData.grossPay || 0) * 0.15,
        stateTax: (paystubData.grossPay || 0) * 0.04,
        socialSecurity: (paystubData.grossPay || 0) * 0.062,
        medicare: (paystubData.grossPay || 0) * 0.0145,
        healthInsurance: paystubData.healthInsurance || 150.00,
        retirement: paystubData.retirement || 250.00
      },
      attachment: paystubData.attachment ? paystubData.attachment.name : null,
      attachmentData: paystubData.attachment ? URL.createObjectURL(paystubData.attachment) : null
    };

    // Calculate net pay
    const totalDeductions = Object.values(newPaystub.deductions).reduce((sum, val) => sum + val, 0);
    newPaystub.netPay = (newPaystub.grossPay || 0) - totalDeductions;

    const updatedPaystubs = [...paystubs, newPaystub];
    setPaystubs(updatedPaystubs);
    localStorage.setItem('paystubs', JSON.stringify(updatedPaystubs));
    return newPaystub;
  };

  const updatePaystub = (id, paystubData) => {
    const updatedPaystubs = paystubs.map(paystub => {
      if (paystub.id === id) {
        const updated = { ...paystub, ...paystubData };
        
        // Handle file attachment
        if (paystubData.attachment) {
          updated.attachment = paystubData.attachment.name;
          updated.attachmentData = URL.createObjectURL(paystubData.attachment);
        }
        
        // Recalculate deductions if gross pay changed
        if (paystubData.grossPay) {
          updated.deductions = {
            federalTax: (paystubData.grossPay || 0) * 0.15,
            stateTax: (paystubData.grossPay || 0) * 0.04,
            socialSecurity: (paystubData.grossPay || 0) * 0.062,
            medicare: (paystubData.grossPay || 0) * 0.0145,
            healthInsurance: paystubData.healthInsurance || (updated.deductions?.healthInsurance || 150.00),
            retirement: paystubData.retirement || (updated.deductions?.retirement || 250.00)
          };
          const totalDeductions = Object.values(updated.deductions).reduce((sum, val) => sum + val, 0);
          updated.netPay = (paystubData.grossPay || 0) - totalDeductions;
        }
        return updated;
      }
      return paystub;
    });
    setPaystubs(updatedPaystubs);
    localStorage.setItem('paystubs', JSON.stringify(updatedPaystubs));
  };

  const deletePaystub = (id) => {
    const updatedPaystubs = paystubs.filter(paystub => paystub.id !== id);
    setPaystubs(updatedPaystubs);
    localStorage.setItem('paystubs', JSON.stringify(updatedPaystubs));
  };

  const getPaystubsByEmployee = (employeeId) => {
    return paystubs.filter(paystub => paystub.employeeId === employeeId);
  };

  const getEmployees = () => {
    const employees = {};
    
    // Add employees from paystubs
    paystubs.forEach(paystub => {
      if (!employees[paystub.employeeId]) {
        employees[paystub.employeeId] = paystub.employeeName;
      }
    });
    
    // Add employees from created credentials (who don't have paystubs yet)
    const createdEmployees = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
    createdEmployees.forEach(emp => {
      if (!employees[emp.id]) {
        employees[emp.id] = emp.name;
      }
    });
    
    return employees;
  };

  const downloadAttachment = (paystub) => {
    if (paystub.attachmentData) {
      // Create a temporary link element to download the file
      const link = document.createElement('a');
      link.href = paystub.attachmentData;
      link.download = paystub.attachment;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (paystub.attachment) {
      // For sample data without actual file data
      alert(`Downloading ${paystub.attachment}\n\nNote: This is sample data. In a real application, this would download the actual file.`);
    }
  };

  const updateEmployeeNameInPaystubs = (employeeId, newName) => {
    const updatedPaystubs = paystubs.map(paystub => {
      if (paystub.employeeId === employeeId) {
        return {
          ...paystub,
          employeeName: newName
        };
      }
      return paystub;
    });
    
    setPaystubs(updatedPaystubs);
    localStorage.setItem('paystubs', JSON.stringify(updatedPaystubs));
  };

  const value = {
    paystubs,
    addPaystub,
    updatePaystub,
    deletePaystub,
    getPaystubsByEmployee,
    getEmployees,
    downloadAttachment,
    updateEmployeeNameInPaystubs
  };

  return (
    <PaystubContext.Provider value={value}>
      {children}
    </PaystubContext.Provider>
  );
};
