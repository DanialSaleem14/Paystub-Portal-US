import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [allEmployees, setAllEmployees] = useState([]);
  const [showSignup, setShowSignup] = useState(false);
  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  // Load all employees for debugging
  useEffect(() => {
    const defaultEmployees = [
      { id: 'emp001', name: 'John Doe', email: 'john.doe@company.com' },
      { id: 'emp002', name: 'Jane Smith', email: 'jane.smith@company.com' },
      { id: 'emp003', name: 'Mike Johnson', email: 'mike.johnson@company.com' }
    ];
    setAllEmployees(defaultEmployees);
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
      console.log('Attempting login with:', formData.email);
      const result = await signIn(formData.email, formData.password);
      
      if (!result.success) {
        setError(result.error || 'Invalid email or password');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await signUp(formData.email, formData.password, {
        name: formData.name || 'Admin',
        role: 'admin'
      });
      
      if (result.success) {
        setError('Account created successfully! Please check your email to verify your account.');
        setShowSignup(false);
      } else {
        setError(result.error || 'Signup failed');
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError('Signup failed. Please try again.');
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
                <label htmlFor="email">Email:</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter your email"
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
              <button
                type="button"
                onClick={() => setShowSignup(true)}
                className="btn"
                style={{ marginLeft: '10px', backgroundColor: '#28a745', color: 'white' }}
              >
                Create Admin Account
              </button>
            </form>

            {showSignup && (
              <div style={{ marginTop: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '5px', backgroundColor: '#f9f9f9' }}>
                <h3 style={{ marginBottom: '15px', color: '#007bff' }}>Create Admin Account</h3>
                <form onSubmit={handleSignup}>
                  <div className="form-group">
                    <label htmlFor="signupName">Full Name:</label>
                    <input
                      type="text"
                      id="signupName"
                      name="name"
                      value={formData.name || ''}
                      onChange={handleChange}
                      required
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="signupEmail">Email:</label>
                    <input
                      type="email"
                      id="signupEmail"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="Enter your email"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="signupPassword">Password:</label>
                    <input
                      type="password"
                      id="signupPassword"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength="6"
                      placeholder="Enter your password (min 6 characters)"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn"
                    disabled={loading}
                    style={{ backgroundColor: '#007bff', color: 'white' }}
                  >
                    {loading ? 'Creating Account...' : 'Create Admin Account'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSignup(false)}
                    className="btn"
                    style={{ marginLeft: '10px' }}
                  >
                    Back to Login
                  </button>
                </form>
              </div>
            )}

            <div style={{ marginTop: '30px', fontSize: '14px', color: '#666' }}>
              <h4>Getting Started:</h4>
              <p><strong>Step 1:</strong> Create an admin account using the "Create Admin Account" button above</p>
              <p><strong>Step 2:</strong> Login with your admin credentials</p>
              <p><strong>Step 3:</strong> Create employees and manage paystubs</p>
              <p style={{ marginTop: '10px', fontStyle: 'italic' }}>
                <strong>Note:</strong> This is a secure online system. All data is stored in the cloud database.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
