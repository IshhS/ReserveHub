"use client";

import { useState, useEffect } from 'react';
import UserActionModal from '../components/UserActionModal';

// Define the User interface
interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  status: 'pending' | 'verified' | 'deactivated';
  createdAt: string;
  // NEW: Add a field for uploaded files
  uploadedFiles?: { filename: string; url: string }[]; // Assuming an array of objects with filename and url
  // Add any other user properties you might have, e.g., 'lastLogin', 'profilePicture'
}

export default function UserAuthentications() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [modalAction, setModalAction] = useState<'verify' | 'deactivate' | 'reactivate' | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'verified' | 'deactivated'>('pending');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch real-time data from your database
      const response = await fetch('/api/admin/users');
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setUsers(data);
    } catch (err: any) {
      console.error("Failed to fetch users:", err);
      setError(err.message || "Failed to load user data.");
    } finally {
      setLoading(false);
    }
  };

  // Function to open modal with specific action
  const openActionModal = (user: User, action: 'verify' | 'deactivate' | 'reactivate') => {
    setSelectedUser(user);
    setModalAction(action);
    setModalOpen(true);
  };

  // Function to update user status via API
  const handleUpdateUserStatus = async (userId: string, newStatus: 'verified' | 'deactivated') => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      // Update the local state to reflect the change
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user.id === userId ? { ...user, status: newStatus } : user
        )
      );
      
      // Close modal after successful update
      setModalOpen(false);
      setSelectedUser(null);
      setModalAction(null);
    } catch (err: any) {
      console.error(`Failed to update user ${userId} status to ${newStatus}:`, err);
      alert(`Failed to update user status: ${err.message}`);
    }
  };

  // Filter users based on active tab
  const filteredUsers = users.filter(user => user.status === activeTab);

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto mt-10 mb-10 p-8">
      <h2 className="text-4xl font-bold text-white text-center mb-8 drop-shadow-lg">User Authentications</h2>

      {/* Tab Navigation */}
      <div className="bg-gray-700 bg-opacity-50 rounded-lg flex mb-6 w-fit mx-auto">
        <button 
          className={`px-6 py-3 rounded-lg ${activeTab === 'pending' ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
          onClick={() => setActiveTab('pending')}
        >
          Pending
        </button>
        <button 
          className={`px-6 py-3 rounded-lg ${activeTab === 'verified' ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
          onClick={() => setActiveTab('verified')}
        >
          Verified
        </button>
        <button 
          className={`px-6 py-3 rounded-lg ${activeTab === 'deactivated' ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
          onClick={() => setActiveTab('deactivated')}
        >
          Deactivated
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="ml-4 text-white">Loading user data...</p>
        </div>
      ) : error ? (
        <div className="text-red-400 text-center py-4">{error}</div>
      ) : (
        <div className="glassmorphism p-6 rounded-lg">
          <h3 className="text-2xl font-semibold mb-4">
            {activeTab === 'pending' ? 'Pending Users' : 
             activeTab === 'verified' ? 'Verified Users' : 
             'Deactivated Users'}
          </h3>

          {filteredUsers.length === 0 ? (
            <p className="text-gray-300 text-center py-8">No {activeTab} users found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-white">
                <thead>
                  <tr className="bg-gray-800 bg-opacity-50">
                    <th className="py-3 px-4 text-left">USERNAME</th>
                    <th className="py-3 px-4 text-left">EMAIL</th>
                    <th className="py-3 px-4 text-left">ROLE</th>
                    <th className="py-3 px-4 text-left">REGISTRATION DATE</th>
                    <th className="py-3 px-4 text-left">STATUS</th>
                    <th className="py-3 px-4 text-left">ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id} className="border-t border-gray-700">
                      <td className="py-3 px-4">{user.username}</td>
                      <td className="py-3 px-4">{user.email}</td>
                      <td className="py-3 px-4">{user.role}</td>
                      <td className="py-3 px-4">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.status === 'verified' ? 'bg-green-500 bg-opacity-25 text-green-400' :
                          user.status === 'pending' ? 'bg-yellow-500 bg-opacity-25 text-yellow-400' :
                          'bg-red-500 bg-opacity-25 text-red-400'
                        }`}>
                          {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          {user.status === 'pending' && (
                            <button
                              onClick={() => openActionModal(user, 'verify')}
                              className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-white text-sm"
                            >
                              Verify
                            </button>
                          )}
                          {user.status !== 'deactivated' && (
                            <button
                              onClick={() => openActionModal(user, 'deactivate')}
                              className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white text-sm"
                            >
                              Deactivate
                            </button>
                          )}
                          {user.status === 'deactivated' && (
                            <button
                              onClick={() => openActionModal(user, 'reactivate')}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-white text-sm"
                            >
                              Reactivate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal */}
      {selectedUser && modalAction && (
        <UserActionModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onConfirm={() => {
            if (modalAction === 'verify' || modalAction === 'reactivate') {
              handleUpdateUserStatus(selectedUser.id, 'verified');
            } else if (modalAction === 'deactivate') {
              handleUpdateUserStatus(selectedUser.id, 'deactivated');
            }
          }}
          action={modalAction}
          user={selectedUser} // CHANGED: Pass the entire selectedUser object
        />
      )}
    </div>
  );
}