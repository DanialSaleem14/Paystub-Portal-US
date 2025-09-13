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

  // Sample data - in a real app, this would come from an API
  const adminCredentials = { id: 'admin', password: 'admin123', role: 'admin', name: 'Admin' };
  const defaultEmployeeCredentials = [
    { id: 'emp001', password: 'emp123', role: 'employee', name: 'John Doe', email: 'john.doe@company.com' },
    { id: 'emp002', password: 'emp123', role: 'employee', name: 'Jane Smith', email: 'jane.smith@company.com' },
    { id: 'emp003', password: 'emp123', role: 'employee', name: 'Mike Johnson', email: 'mike.johnson@company.com' }
  ];

  useEffect(() => {
    // Check if user is logged in from localStorage
    const savedUser = localStorage.getItem('paystub_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = (userId, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Check admin credentials
        if (userId === adminCredentials.id && password === adminCredentials.password) {
          const userData = { ...adminCredentials };
          setUser(userData);
          localStorage.setItem('paystub_user', JSON.stringify(userData));
          resolve(userData);
          return;
        }

        // Get employee credentials from localStorage (including newly created ones)
        const storedEmployeeCredentials = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
        const allEmployeeCredentials = [...defaultEmployeeCredentials, ...storedEmployeeCredentials];

        // Debug logging (remove in production)
        console.log('Login attempt:', { userId, password });
        console.log('Available employees:', allEmployeeCredentials.map(emp => ({ id: emp.id, name: emp.name })));

        // Check employee credentials
        const employee = allEmployeeCredentials.find(
          emp => emp.id === userId && emp.password === password
        );
        if (employee) {
          const userData = { 
            id: employee.id, 
            password: employee.password, 
            role: employee.role, 
            name: employee.name,
            email: employee.email 
          };
          setUser(userData);
          localStorage.setItem('paystub_user', JSON.stringify(userData));
          resolve(userData);
          return;
        }

        reject(new Error('Invalid credentials'));
      }, 500); // Simulate API delay
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('paystub_user');
  };

  const value = {
    user,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
