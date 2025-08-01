import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BoardPage from './pages/BoardPage';

function App() {
  // State for storing authentication token (from localStorage)
  const [token, setToken] = useState(localStorage.getItem('token'));
  const navigate = useNavigate();

  useEffect(() => {
    // If no token is found, redirect the user to the registration page
    if (!token) navigate('/register'); 
  }, [token]);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage setToken={setToken} />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={token ? <BoardPage token={token} /> : <Navigate to="/register" />} />
      {/* Catch-all route: redirect any unknown path to /register */}
      <Route path="*" element={<Navigate to="/register" />} />
    </Routes>
  );
}

export default App;
