import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// LoginPage component receives setToken function as a prop
export default function LoginPage({ setToken }: { setToken: any }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

    // Function to handle login button click
  const handleLogin = async () => {
    try {
        const res = await axios.post('http://localhost:5001/api/auth/login', { username, password });

        // Save token to local storage and update state
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      // Redirect to home page after successful login
      navigate('/');
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        // Axios error with response data
        alert('Login failed: ' + (error.response?.data?.message || error.message));
      } else if (error instanceof Error) {
        // Generic JS error
        alert('Login failed: ' + error.message);
      } else {
        alert('Login failed: Unknown error');
      }
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Login</h2>
      <input className="w-full p-2 border mb-2" placeholder="Username" onChange={(e) => setUsername(e.target.value)} />
      <input className="w-full p-2 border mb-2" placeholder="Password" type="password" onChange={(e) => setPassword(e.target.value)} />
      <button onClick={handleLogin} className="bg-blue-500 text-white px-4 py-2">Login</button>
    </div>
  );
}
