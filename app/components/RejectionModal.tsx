"use client";

import React, { useState, useEffect } from 'react';

interface RejectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}

export default function RejectionModal({ isOpen, onClose, onSubmit }: RejectionModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    if (reason.trim().length < 10) {
      setError('Rejection reason must be at least 10 characters long.');
      return;
    }
    onSubmit(reason);
    setReason('');
    setError(null);
  };

  // Add useEffect to handle Escape key press
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]); // Re-run effect if isOpen or onClose changes

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      <div className="glassmorphism p-8 rounded-xl w-full max-w-md text-white text-center relative" onClick={(e) => e.stopPropagation()}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
        <h2 className="text-2xl font-bold mb-4">Provide Rejection Reason</h2>
        <textarea
          className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500 mb-4"
          rows={4}
          placeholder="Enter reason for rejection (min 10 characters)"
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (e.target.value.trim().length >= 10) {
              setError(null);
            }
          }}
        ></textarea>
        {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
        <div className="flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white font-semibold transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-red-500 hover:bg-red-600 rounded-lg text-white font-semibold transition"
          >
            Submit Rejection
          </button>
        </div>
      </div>
    </div>
  );
}