"use client"; // This component uses client-side features like useState

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getRedirectPath } from '../../utils/roleRedirect'; // Import the utility function

interface LoginModalProps {
  onClose: () => void;
  onOpenSignup: () => void;
  onOpenForgot: () => void;
}

export default function LoginModal({ onClose, onOpenSignup, onOpenForgot }: LoginModalProps) {
  const [username, setUsername] = useState(''); // State for username
  // const [email, setEmail] = useState(''); // State for email // REMOVED
  const [password, setPassword] = useState(''); // State for password
  const [selectedRole, setSelectedRole] = useState(''); // State for selected role
  const [error, setError] = useState(''); // State for error messages
  const router = useRouter();

  const handleRoleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedRole(event.target.value);
  };

  const handleModalContentClick = (event: React.MouseEvent) => {
    event.stopPropagation();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); // Clear previous errors

    if (!username || !password || !selectedRole) {
      setError('Please fill in all fields and select a role.');
      return;
    }

    try {
      const response = await fetch('/api/login', { // Assuming you have a /api/login endpoint
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password, role: selectedRole }), // Only send username, password, role
      });

      const responseData = await response.json();

      if (response.ok) {
        // Store user data (e.g., token, username, role) in localStorage or context
        localStorage.setItem('user', JSON.stringify(responseData.user));
        onClose(); // Close the modal

        // Redirect based on role
        const redirectPath = getRedirectPath(responseData.user.role);
        router.push(redirectPath);

      } else {
        setError(responseData.message || 'Login failed.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
    }
  };

  return (
    // Overlay backdrop - Added backdrop-blur-md and adjusted opacity
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      {/* Modal content container */}
      <div className="glassmorphism p-8 rounded-lg shadow-lg w-full max-w-md text-center relative" onClick={handleModalContentClick}>
        <button className="absolute top-3 right-3 text-white text-xl" onClick={onClose}>&times;</button>
        <h2 className="text-2xl font-bold text-white mb-6">Login to ReserveHub</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <form onSubmit={handleSubmit}>
          {/* Role Selection */}
          <label htmlFor="role" className="block text-left mb-1 text-sm text-white/85">Select Role</label>
          <select
            id="role"
            name="role"
            required
            value={selectedRole}
            onChange={handleRoleChange}
            // Updated className for better visibility and consistency with SignupModal
            className="w-full p-3 mb-4 rounded-lg bg-gray-200 text-gray-800 text-base outline-none appearance-none"
            style={{ WebkitAppearance: 'none', MozAppearance: 'none' }} // For consistent appearance across browsers
          >
            <option value="">Select your role</option>
            <option value="Customer">Customer</option>
            <option value="Dealer">Dealer</option>
            <option value="Business">Business</option>
            <option value="NGO">NGO</option>
            <option value="Admin">Admin</option>
          </select>

          {/* Username */}
          <label htmlFor="username" className="block text-left mb-1 text-sm text-white/85">Username</label>
          <input
            type="text"
            id="username"
            name="username"
            placeholder="Enter Username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none"
          />

          {/* Email */}
          {/* <label htmlFor="email" className="block text-left mb-1 text-sm text-white/85">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none"
          /> */} {/* REMOVED */}

          {/* Password */}
          <label htmlFor="password" className="block text-left mb-1 text-sm text-white/85">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="Enter Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 mb-6 rounded-lg bg-white/15 text-white text-base outline-none"
          />

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300"
          >
            Login
          </button>

          <div className="mt-4 text-sm text-white/85">
            Don't have an account?{' '}
            <button type="button" onClick={onOpenSignup} className="text-blue-400 hover:underline">
              Sign Up
            </button>
          </div>
          <div className="mt-2 text-sm text-white/85">
            <button type="button" onClick={onOpenForgot} className="text-blue-400 hover:underline">
              Forgot Password?
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}