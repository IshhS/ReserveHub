"use client"; // This component uses client-side features like useState

import { useState } from 'react';

interface ForgotModalProps {
  onClose: () => void;
}

export default function ForgotModal({ onClose }: ForgotModalProps) {
  const [showSecurityForm, setShowSecurityForm] = useState(true);
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Prevent clicks inside the modal content from closing the modal
  const handleModalContentClick = (event: React.MouseEvent) => {
    event.stopPropagation();
  };

  const handleSecuritySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real application, you would send the security question and answer
    // to your backend for validation before proceeding.
    // For this example, we'll just move to the reset form.
    setShowSecurityForm(false);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword === confirmPassword && newPassword !== "") {
      // In a real application, you would send the new password to your backend.
      setShowSuccessMessage(true);
      setTimeout(() => {
        onClose(); // Close the modal after a short delay
        // Optionally, you could also trigger opening the login modal again here
      }, 2000);
    } else {
      alert("Passwords do not match.");
    }
  };

  return (
    // Overlay backdrop
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      {/* Forgot Password Box / Modal content container */}
      <div className="glassmorphism p-8 rounded-xl w-full max-w-md text-white text-center relative" onClick={handleModalContentClick}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">Forgot Password</h2>

        {showSecurityForm ? (
          // Security Question Form
          <form onSubmit={handleSecuritySubmit}>
            <label htmlFor="question" className="block text-left mb-1 text-sm text-white/85">Choose a security question:</label>
            <select
              id="question"
              required
              value={securityQuestion}
              onChange={(e) => setSecurityQuestion(e.target.value)}
              className="w-full p-3 mb-4 rounded-lg bg-gray-200 text-gray-800 text-base outline-none appearance-none"
              style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
            >
              <option value="">Select one</option>
              <option value="color">What is your favorite color?</option>
              <option value="cartoon">Who is your favorite cartoon character?</option>
            </select>

            <label htmlFor="answer" className="block text-left mb-1 text-sm text-white/85">Answer:</label>
            <input
              type="text"
              id="answer"
              required
              placeholder="Enter your answer"
              value={securityAnswer}
              onChange={(e) => setSecurityAnswer(e.target.value)}
              className="w-full p-3 mb-6 rounded-lg bg-white/15 text-white text-base outline-none placeholder:text-white/70"
            />

            <button type="submit" className="w-full py-3 rounded-lg bg-white text-black font-bold cursor-pointer transition-all duration-300 hover:bg-transparent hover:text-white hover:border hover:border-white">
              Submit
            </button>
          </form>
        ) : showSuccessMessage ? (
          // Success Message
          <div className="success-message text-green-400 text-lg font-semibold mt-4">
            Password updated successfully!
          </div>
        ) : (
          // Reset Password Form
          <form onSubmit={handleResetSubmit}>
            <label htmlFor="newPass" className="block text-left mb-1 text-sm text-white/85">New Password:</label>
            <input
              type="password"
              id="newPass"
              required
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none placeholder:text-white/70"
            />

            <label htmlFor="confirmPass" className="block text-left mb-1 text-sm text-white/85">Confirm Password:</label>
            <input
              type="password"
              id="confirmPass"
              required
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-3 mb-6 rounded-lg bg-white/15 text-white text-base outline-none placeholder:text-white/70"
            />

            <button type="submit" className="w-full py-3 rounded-lg bg-white text-black font-bold cursor-pointer transition-all duration-300 hover:bg-transparent hover:text-white hover:border hover:border-white">
              Reset Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}