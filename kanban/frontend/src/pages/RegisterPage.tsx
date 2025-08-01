import { useState, ChangeEvent } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function RegisterPage() {
  // State to store user input and error messages
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const navigate = useNavigate();

    // Function to handle registration logic
  const handleRegister = async () => {
    if (!username || !password) {
      setError('Please fill in both fields');
      return;
    }
    try {
      // Send user credentials to the registration endpoint
      await axios.post('http://localhost:5001/api/auth/register', { username, password });
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Register</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      <input
        className="w-full p-2 border mb-2"
        placeholder="Username"
        value={username}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
      />
      <input
        className="w-full p-2 border mb-2"
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
      />
      <button onClick={handleRegister} className="bg-green-500 text-white px-4 py-2 w-full mb-4 rounded">
        Register
      </button>
      <p className="text-center text-gray-700">
        Already have an account?{' '}
        <button
          onClick={() => navigate('/login')}
          className="text-blue-600 underline"
        >
          Login here
        </button>
      </p>
    </div>
  );
}
