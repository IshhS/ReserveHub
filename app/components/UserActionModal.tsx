"use client";

import { useEffect, useRef } from 'react';

// Re-define the User interface here or import it if it's in a shared file
interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  status: 'pending' | 'verified' | 'deactivated';
  createdAt: string;
  uploadedFiles?: { filename: string; url: string }[];
}

interface UserActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  action: 'verify' | 'deactivate' | 'reactivate';
  user: User; // CHANGED: Accept the full user object
}

export default function UserActionModal({ isOpen, onClose, onConfirm, action, user }: UserActionModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Close modal when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Close modal with escape key
  useEffect(() => {
    function handleEscKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
    }
    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actionText = {
    verify: {
      title: 'Verify User',
      description: `Review details for "${user.username}" before verification.`, // Updated description
      confirmButton: 'Confirm Verification',
      confirmColor: 'bg-green-600 hover:bg-green-700',
      icon: '🔍', // Changed icon for review
    },
    deactivate: {
      title: 'Deactivate User',
      description: `Are you sure you want to deactivate user "${user.username}"? They will no longer be able to access the platform.`,
      confirmButton: 'Deactivate',
      confirmColor: 'bg-red-600 hover:bg-red-700',
      icon: '⚠️',
    },
    reactivate: {
      title: 'Reactivate User',
      description: `Are you sure you want to reactivate user "${user.username}"? They will regain access to the platform.`,
      confirmButton: 'Reactivate',
      confirmColor: 'bg-blue-600 hover:bg-blue-700',
      icon: '↻',
    },
  };

  const currentAction = actionText[action];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div 
        ref={modalRef}
        className="glassmorphism p-6 rounded-xl max-w-lg w-full mx-4 shadow-xl" // Increased max-w-md to max-w-lg for more content
      >
        <div className="text-center mb-6">
          <div className="text-4xl mb-4">{currentAction.icon}</div>
          <h3 className="text-2xl font-bold text-white mb-2">{currentAction.title}</h3>
          <p className="text-gray-300">{currentAction.description}</p>
        </div>
        
        {/* NEW: Display additional user details for 'verify' action */}
        {action === 'verify' && (
          <div className="mb-6 text-left text-white">
            <h4 className="text-xl font-semibold mb-3">User Details:</h4>
            <p className="mb-1"><span className="font-medium text-gray-300">Username:</span> {user.username}</p>
            <p className="mb-1"><span className="font-medium text-gray-300">Email:</span> {user.email}</p>
            <p className="mb-1"><span className="font-medium text-gray-300">Role:</span> {user.role}</p>
            <p className="mb-1"><span className="font-medium text-gray-300">Registered:</span> {new Date(user.createdAt).toLocaleDateString()}</p>
            <p className="mb-1"><span className="font-medium text-gray-300">Current Status:</span> <span className={`font-bold ${
              user.status === 'verified' ? 'text-green-400' :
              user.status === 'pending' ? 'text-yellow-400' :
              'text-red-400'
            }`}>{user.status}</span></p>

            {user.uploadedFiles && user.uploadedFiles.length > 0 && (
              <div className="mt-4">
                <h5 className="text-lg font-semibold mb-2">Uploaded Files:</h5>
                <ul className="list-disc list-inside text-gray-300">
                  {user.uploadedFiles.map((file, index) => (
                    <li key={index} className="mb-1">
                      <a href={file.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                        {file.filename}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(!user.uploadedFiles || user.uploadedFiles.length === 0) && (
              <p className="mt-4 text-gray-400">No files uploaded by this user.</p>
            )}
          </div>
        )}
        
        <div className="flex justify-center space-x-4">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-600 hover:bg-gray-700 rounded-md text-white font-medium transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-5 py-2 ${currentAction.confirmColor} rounded-md text-white font-medium transition`}
          >
            {currentAction.confirmButton}
          </button>
        </div>
      </div>
    </div>
  );
}