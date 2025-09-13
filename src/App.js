import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { PaystubProvider } from './contexts/PaystubContext';
import Login from './components/Login';
import MainDashboard from './components/MainDashboard';
import Header from './components/Header';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h2>Loading...</h2>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <MainDashboard />
        </ProtectedRoute>
      } />
      <Route path="/unauthorized" element={
        <div className="container">
          <div className="card">
            <h2>Unauthorized Access</h2>
            <p>You don't have permission to access this page.</p>
          </div>
        </div>
      } />
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <PaystubProvider>
        <Router>
          <div className="App">
            <Header />
            <AppRoutes />
          </div>
        </Router>
      </PaystubProvider>
    </AuthProvider>
  );
}

export default App;
