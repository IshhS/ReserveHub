"use client";

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

// Define the interface for a scrap request, matching your Mongoose model
// from C:\Users\ISHITA SINGH\OneDrive\Desktop\reservehub\models\ScrapRequest.js
interface ScrapRequest {
  _id: string; // Mongoose _id
  userId: string;
  dealerId?: string; // Optional, as it might not be set initially
  userName: string;
  dealerName?: string; // Optional, as it might not be set initially
  fullName: string;
  phoneNumber: string;
  itemType: string;
  quantity: number;
  unit: string;
  description?: string;
  pickupLocation: string;
  imageUrl?: string;
  status: 'pending' | 'approved' | 'rejected' | 'accepted' | 'completed' | 'claimed'; // Matches the model's enum
  dealerStatus?: 'pending' | 'accepted' | 'rejected'; // NEW: Add dealerStatus to interface
  stage: 'admin' | 'scrapDealer' | 'customer' | 'closed'; // Add stage
  approvedByAdmin: boolean;
  approvedByScrapDealer?: boolean; // Optional, as it might not be set initially
  rejectionReason?: string;
  requestedAt: string; // Date string
}

interface ScrapRequestsModalProps {
  onClose: () => void;
  dealerUsername: string; // This will be used to match dealerName in the database
}

export default function ScrapRequestsModal({ onClose, dealerUsername }: ScrapRequestsModalProps) {
  const [requests, setRequests] = useState<ScrapRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null); // To track which request is being acted upon
  const [activeTab, setActiveTab] = useState<'pending' | 'accepted' | 'rejected'>('pending'); // NEW: State for active tab

  useEffect(() => {
    fetchScrapRequests();
  }, [dealerUsername, activeTab]); // Re-fetch if dealerUsername or activeTab changes

  const fetchScrapRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      let apiUrl = `/api/scrap-requests?dealerName=${dealerUsername}`;
  
      // Adjust API URL based on activeTab
      if (activeTab === 'pending') {
        // Ensured correct parameters for pending
        apiUrl += '&status=approved&_id=users._id&dealerStatus=pending'; 
      } else if (activeTab === 'accepted') {
        // FIX: Corrected API URL to use the general route with dealerStatus=accepted
        apiUrl += '&_id=users._id&status=approved&dealerStatus=accepted'; 
      } else if (activeTab === 'rejected') {
        // Added status=approved for consistency with pending tab
        apiUrl += '&status=rejected&dealerStatus=rejected'; 
      }

      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (jsonParseError) {
          errorMessage = `Failed to fetch scrap requests: ${response.statusText || 'Server responded with non-JSON error.'}`;
        }
        throw new Error(errorMessage);
      }
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch scrap requests from API.');
      }
      
      setRequests(data.requests || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch scrap requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (requestId: string, action: 'accept' | 'reject') => {
    setActionLoading(requestId);
    try {
      let reason = '';
      if (action === 'reject') {
        reason = prompt('Please provide a reason for rejection (optional):') || '';
      }

      const response = await fetch(`/api/scrap-requests/${requestId}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action, dealerUsername, rejectionReason: reason }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to ${action} request.`);
      }

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message || `Failed to ${action} request from API.`);
      }

      // On successful action, remove the request from the current list
      // and re-fetch to ensure the list is up-to-date for the current tab
      setRequests((prevRequests) =>
        prevRequests.filter((req) => req._id !== requestId)
      );
      // Optionally, you could call fetchScrapRequests() here to fully refresh,
      // but filtering locally is faster for a single item.
      // If the action changes the status to something not in the current tab, it will disappear.

    } catch (err) {
      alert(err instanceof Error ? err.message : `An error occurred while trying to ${action} the request.`);
    } finally {
      setActionLoading(null);
    }
  };

  // NEW: Helper function to get the appropriate message when no requests are found
  const getNoRequestsMessage = () => {
    switch (activeTab) {
      case 'pending':
        return 'No new scrap requests assigned to you at the moment.';
      case 'accepted':
        return 'You have not accepted any scrap requests yet.';
      case 'rejected':
        return 'You have not rejected any scrap requests yet.';
      default:
        return 'No scrap requests found.';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      <div className="glassmorphism p-8 rounded-xl w-full max-w-2xl text-white text-center relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={24} />
        </button>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">
          Scrap Requests for {dealerUsername}
        </h2>

        {/* NEW: Tabs for filtering requests */}
        <div className="flex justify-center space-x-4 mb-6">
          <button
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'pending' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
            onClick={() => setActiveTab('pending')}
          >
            Pending
          </button>
          <button
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'accepted' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
            onClick={() => setActiveTab('accepted')}
          >
            Accepted
          </button>
          <button
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'rejected' ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
            onClick={() => setActiveTab('rejected')}
          >
            Rejected
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="text-red-400 text-center py-4">{error}</div>
        ) : requests.length === 0 ? (
          <p className="text-gray-400 py-8">{getNoRequestsMessage()}</p> 
        ) : (
          <div className="space-y-4 text-left">
            {requests.map((request) => (
              <div key={request._id} className="glassmorphism-card p-4 rounded-lg border border-white/20">
                <h3 className="text-xl font-semibold text-white mb-1">Request from: {request.userName}</h3>
                <p className="text-gray-300">Full Name: <span className="font-medium">{request.fullName}</span></p>
                <p className="text-gray-300">Phone: <span className="font-medium">{request.phoneNumber}</span></p>
                <p className="text-gray-300">Item Type: <span className="font-medium">{request.itemType}</span></p>
                <p className="text-gray-300">Quantity: <span className="font-medium">{request.quantity} {request.unit}</span></p>
                {/* NEW: Display rejection reason if available and on rejected tab */}
                {activeTab === 'rejected' && request.rejectionReason && (
                  <p className="text-red-300">Rejection Reason: <span className="font-medium">{request.rejectionReason}</span></p>
                )}
                {request.description && <p className="text-gray-300">Description: <span className="font-medium">{request.description}</span></p>}
                <p className="text-gray-300">Pickup Location: <span className="font-medium">{request.pickupLocation}</span></p>
                <p className="text-gray-300">Requested At: <span className="font-medium">{new Date(request.requestedAt).toLocaleString()}</span></p>
                {request.imageUrl && (
                  <div className="mt-2">
                    <p className="text-gray-300 mb-1">Image:</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={request.imageUrl} alt="Scrap Item" className="max-w-full h-auto rounded-md" />
                  </div>
                )}
                {/* NEW: Only show action buttons on the 'pending' tab */}
                {activeTab === 'pending' && (
                  <div className="mt-4 flex justify-end space-x-3">
                    <button
                      onClick={() => handleAction(request._id, 'accept')}
                      disabled={actionLoading === request._id}
                      className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {actionLoading === request._id ? 'Accepting...' : 'Accept'}
                    </button>
                    <button
                      onClick={() => handleAction(request._id, 'reject')}
                      disabled={actionLoading === request._id}
                      className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {actionLoading === request._id ? 'Rejecting...' : 'Reject'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        <button
          className="mt-6 px-6 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition-colors"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
}