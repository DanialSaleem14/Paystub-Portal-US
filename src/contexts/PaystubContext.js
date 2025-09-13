import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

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
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const loadPaystubs = () => {
    try {
      let savedPaystubs = JSON.parse(localStorage.getItem('paystubs') || '[]');
      
      // Add sample data if none exists
      if (savedPaystubs.length === 0) {
        const samplePaystubs = [
          {
            id: '1',
            employeeId: 'emp001',
            employeeName: 'John Doe',
            employeeEmail: 'john.doe@company.com',
            payPeriod: 'January 1-15, 2024',
            payDate: '2024-01-15',
            hoursWorked: 80,
            hourlyRate: 25.00,
            grossPay: 2000.00,
            deductions: {
              federalTax: 200.00,
              stateTax: 80.00,
              socialSecurity: 124.00,
              medicare: 29.00,
              healthInsurance: 150.00,
              retirement: 100.00
            },
            netPay: 1317.00,
            attachment: null,
            created_at: new Date().toISOString()
          },
          {
            id: '2',
            employeeId: 'emp002',
            employeeName: 'Jane Smith',
            employeeEmail: 'jane.smith@company.com',
            payPeriod: 'January 1-15, 2024',
            payDate: '2024-01-15',
            hoursWorked: 80,
            hourlyRate: 30.00,
            grossPay: 2400.00,
            deductions: {
              federalTax: 240.00,
              stateTax: 96.00,
              socialSecurity: 148.80,
              medicare: 34.80,
              healthInsurance: 150.00,
              retirement: 120.00
            },
            netPay: 1610.40,
            attachment: null,
            created_at: new Date().toISOString()
          }
        ];
        savedPaystubs = samplePaystubs;
        localStorage.setItem('paystubs', JSON.stringify(samplePaystubs));
      }
      
      // Filter by user role
      if (user?.role === 'employee') {
        const employeePaystubs = savedPaystubs.filter(paystub => 
          paystub.employeeId === user.employeeId
        );
        setPaystubs(employeePaystubs);
      } else {
        setPaystubs(savedPaystubs);
      }
    } catch (error) {
      console.error('Error loading paystubs:', error);
      setPaystubs([]);
    }
  };

  // Load paystubs from localStorage
  useEffect(() => {
    loadPaystubs();
  }, [user]);

  const addPaystub = async (paystubData) => {
    try {
      setLoading(true);
      
      const newPaystub = {
        id: Date.now().toString(),
        ...paystubData,
        deductions: paystubData.deductions || {},
        created_at: new Date().toISOString()
      };

      // Handle file attachment
      if (paystubData.attachment && paystubData.attachmentData) {
        newPaystub.attachment = paystubData.attachment.name;
        newPaystub.attachmentData = URL.createObjectURL(paystubData.attachmentData);
      }

      const updatedPaystubs = [newPaystub, ...paystubs];
      setPaystubs(updatedPaystubs);
      localStorage.setItem('paystubs', JSON.stringify(updatedPaystubs));
      
      return { success: true, paystub: newPaystub };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const updatePaystub = async (id, updateData) => {
    try {
      setLoading(true);
      
      const updatedPaystubs = paystubs.map(paystub => {
        if (paystub.id === id) {
          const updated = { ...paystub, ...updateData };
          
          // Handle file attachment
          if (updateData.attachment && updateData.attachmentData) {
            updated.attachment = updateData.attachment.name;
            updated.attachmentData = URL.createObjectURL(updateData.attachmentData);
          }
          
          return updated;
        }
        return paystub;
      });

      setPaystubs(updatedPaystubs);
      localStorage.setItem('paystubs', JSON.stringify(updatedPaystubs));
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const deletePaystub = async (id) => {
    try {
      setLoading(true);
      
      const updatedPaystubs = paystubs.filter(paystub => paystub.id !== id);
      setPaystubs(updatedPaystubs);
      localStorage.setItem('paystubs', JSON.stringify(updatedPaystubs));
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const getPaystubsByEmployee = (employeeId) => {
    return paystubs.filter(paystub => paystub.employeeId === employeeId);
  };

  const getEmployees = () => {
    try {
      // Get employees from paystubs
      const employeesFromPaystubs = paystubs.map(p => ({ 
        id: p.employeeId || p.employee_id, 
        name: p.employeeName || p.employee_name,
        email: p.employeeEmail || 'N/A',
        isCreated: false
      }));
      
      // Get employees from localStorage
      const createdEmployees = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
      
      // Convert created employees to proper format
      const createdEmployeesFormatted = createdEmployees.map(emp => ({
        id: emp.employee_id || emp.id,
        name: emp.name,
        email: emp.email,
        isCreated: true
      }));
      
      // Combine and return unique employees
      const allEmployees = [...createdEmployeesFormatted];
      employeesFromPaystubs.forEach(emp => {
        if (!allEmployees.find(e => e.id === emp.id)) {
          allEmployees.push(emp);
        }
      });
      
      return allEmployees;
    } catch (error) {
      console.error('Error getting employees:', error);
      return [];
    }
  };

  const downloadAttachment = async (paystub) => {
    try {
      if (paystub.attachmentData) {
        const link = document.createElement('a');
        link.href = paystub.attachmentData;
        link.download = paystub.attachment || 'attachment';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (paystub.attachment) {
        // Fallback for old data
        alert('File not available for download');
      }
    } catch (error) {
      console.error('Download error:', error);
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
    loading,
    addPaystub,
    updatePaystub,
    deletePaystub,
    getPaystubsByEmployee,
    getEmployees,
    downloadAttachment,
    updateEmployeeNameInPaystubs,
    loadPaystubs
  };

  return (
    <PaystubContext.Provider value={value}>
      {children}
    </PaystubContext.Provider>
  );
};