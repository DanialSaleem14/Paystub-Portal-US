import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    userId: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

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
      await login(formData.userId, formData.password);
    } catch (err) {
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
            <h2>Paystub Portal Login</h2>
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
              <p><strong>Existing Employees:</strong></p>
              <p>ID: emp001, Password: emp123 (John Doe)</p>
              <p>ID: emp002, Password: emp123 (Jane Smith)</p>
              <p>ID: emp003, Password: emp123 (Mike Johnson)</p>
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
