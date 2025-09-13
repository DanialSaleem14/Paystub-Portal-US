import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    userId: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [allEmployees, setAllEmployees] = useState([]);
  const { login } = useAuth();

  // Load all employees for debugging
  useEffect(() => {
    const defaultEmployees = [
      { id: 'emp001', name: 'John Doe', email: 'john.doe@company.com' },
      { id: 'emp002', name: 'Jane Smith', email: 'jane.smith@company.com' },
      { id: 'emp003', name: 'Mike Johnson', email: 'mike.johnson@company.com' }
    ];
    
    const createdEmployees = JSON.parse(localStorage.getItem('employee_credentials') || '[]');
    const all = [...defaultEmployees, ...createdEmployees];
    setAllEmployees(all);
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('Attempting login with:', formData.userId, formData.password);
      await login(formData.userId, formData.password);
    } catch (err) {
      console.error('Login error:', err);
      setError('Invalid user ID or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="login-container">
        <div className="card">
          <div className="login-form">
            <h2>SOL MAN ENERGY CONSULTANTS - Login</h2>
            {error && (
              <div className="alert alert-error">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="userId">User ID:</label>
                <input
                  type="text"
                  id="userId"
                  name="userId"
                  value={formData.userId}
                  onChange={handleChange}
                  required
                  placeholder="Enter your User ID"
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">Password:</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="Enter your password"
                />
              </div>
              <button
                type="submit"
                className="btn"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
            <div style={{ marginTop: '30px', fontSize: '14px', color: '#666' }}>
              <h4>Demo Credentials:</h4>
              <p><strong>Admin:</strong> ID: admin, Password: admin123</p>
              <p><strong>Available Employees:</strong></p>
              {allEmployees.map((emp, index) => (
                <p key={index}>ID: {emp.id}, Password: {emp.password || 'emp123'} ({emp.name})</p>
              ))}
              <p style={{ marginTop: '10px', fontStyle: 'italic' }}>
                <strong>Note:</strong> Admin can create new employees with custom credentials
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
