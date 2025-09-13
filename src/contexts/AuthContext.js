import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing user in localStorage
    const savedUser = localStorage.getItem('paystub_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const signUp = async (email, password, userData) => {
    try {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newUser = {
        id: Date.now().toString(),
        email,
        name: userData.name,
        role: userData.role || 'admin',
        employeeId: userData.employeeId || null
      };

      setUser(newUser);
      localStorage.setItem('paystub_user', JSON.stringify(newUser));
      
      return { success: true, user: newUser };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email, password) => {
    try {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // For demo purposes, accept any email/password
      const newUser = {
        id: Date.now().toString(),
        email,
        name: email.split('@')[0],
        role: email.includes('admin') ? 'admin' : 'employee',
        employeeId: email.includes('admin') ? null : email.split('@')[0]
      };

      setUser(newUser);
      localStorage.setItem('paystub_user', JSON.stringify(newUser));
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setUser(null);
      localStorage.removeItem('paystub_user');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const createEmployee = async (employeeData) => {
    try {
      // Get existing employees
      const existingEmployees = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
      
      // Add new employee
      const newEmployee = {
        id: Date.now().toString(),
        email: employeeData.email,
        name: employeeData.name,
        role: 'employee',
        employee_id: employeeData.employeeId,
        password: employeeData.password,
        createdAt: new Date().toISOString()
      };

      existingEmployees.push(newEmployee);
      localStorage.setItem('employee_credentials', JSON.stringify(existingEmployees));

      return { success: true, userId: newEmployee.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const updateEmployee = async (userId, updateData) => {
    try {
      const existingEmployees = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
      const updatedEmployees = existingEmployees.map(emp => 
        emp.id === userId ? { ...emp, ...updateData } : emp
      );
      localStorage.setItem('employee_credentials', JSON.stringify(updatedEmployees));
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteEmployee = async (userId) => {
    try {
      const existingEmployees = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
      const filteredEmployees = existingEmployees.filter(emp => emp.id !== userId);
      localStorage.setItem('employee_credentials', JSON.stringify(filteredEmployees));
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getAllEmployees = async () => {
    try {
      const existingEmployees = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
      return existingEmployees;
    } catch (error) {
      return [];
    }
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getAllEmployees
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};