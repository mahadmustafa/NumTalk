import React, { useState, useEffect } from 'react';
import type { Calculation, User } from './types';
import { calculationsAPI, authAPI, setAuthToken, removeAuthToken, getCurrentUser } from './api';
import LoginForm from './components/LoginForm.tsx';
import RegisterForm from './components/RegisterForm.tsx';
import CalculationTree from './components/CalculationTree';
import CreateCalculation from './components/CreateCalculation.tsx';
import './App.css';

const App: React.FC = () => {
  const [calculations, setCalculations] = useState<Calculation[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);
    loadCalculations();
  }, []);

  const loadCalculations = async () => {
    try {
      setLoading(true);
      const data = await calculationsAPI.getAll();
      setCalculations(data);
    } catch (error) {
      console.error('Failed to load calculations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (username: string, password: string) => {
    try {
      const response = await authAPI.login(username, password);
      setAuthToken(response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setCurrentUser(response.user);
      setShowLogin(false);
      loadCalculations();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Login failed');
    }
  };

  const handleRegister = async (username: string, password: string) => {
    try {
      const response = await authAPI.register(username, password);
      setAuthToken(response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setCurrentUser(response.user);
      setShowRegister(false);
      loadCalculations();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Registration failed');
    }
  };

  const handleLogout = () => {
    removeAuthToken();
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  const handleCalculationCreated = () => {
    loadCalculations();
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>NumTalk</h1>
        <div className="auth-section">
          {currentUser ? (
            <div className="user-info">
              <span>Welcome, {currentUser.username}</span>
              <button onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <div className="auth-buttons">
              <button onClick={() => setShowLogin(true)}>Login</button>
              <button onClick={() => setShowRegister(true)}>Register</button>
            </div>
          )}
        </div>
      </header>

      <main className="app-main">
        {currentUser && (
          <CreateCalculation onCalculationCreated={handleCalculationCreated} />
        )}

        <div className="calculations-section">
          <h2>Calculation Tree</h2>
          {loading ? (
            <div>Loading...</div>
          ) : (
            <CalculationTree 
              calculations={calculations} 
              onCalculationCreated={handleCalculationCreated}
              currentUser={currentUser}
            />
          )}
        </div>
      </main>

      {showLogin && (
        <LoginForm
          onLogin={handleLogin}
          onClose={() => setShowLogin(false)}
          onSwitchToRegister={() => {
            setShowLogin(false);
            setShowRegister(true);
          }}
        />
      )}

      {showRegister && (
        <RegisterForm
          onRegister={handleRegister}
          onClose={() => setShowRegister(false)}
          onSwitchToLogin={() => {
            setShowRegister(false);
            setShowLogin(true);
          }}
        />
      )}
    </div>
  );
};

export default App;