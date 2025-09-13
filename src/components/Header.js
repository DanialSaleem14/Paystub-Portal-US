import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="header">
      <div className="container">
        <h1>SOL MAN ENERGY CONSULTANTS - Paystub Portal</h1>
        {user && (
          <div style={{ textAlign: 'center' }}>
            <p>Welcome, {user.name} ({user.role})</p>
            <button onClick={handleLogout} className="btn" style={{ marginTop: '10px' }}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
