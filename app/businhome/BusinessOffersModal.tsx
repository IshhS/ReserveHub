"use client";

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

// Define the interface for an Offer, matching your Mongoose model
// from C:\Users\ISHITA SINGH\OneDrive\Desktop\reservehub\models\offer.js
interface Offer {
  _id: string;
  fullName: string;
  phoneNumber: string;
  itemType: string;
  quantity: number;
  unit: string;
  description: string;
  pickupLocation: string;
  businessId: string; // Reference to the Business (User model)
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected'; // Admin status
  businessStatus: 'pending' | 'accepted' | 'rejected'; // Business's own status for the offer
  rejectionReason?: string;
}

interface BusinessOffersModalProps {
  onClose: () => void;
  username: string; // Business's username
}

export default function BusinessOffersModal({ onClose, username }: BusinessOffersModalProps) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null); // FIX: New state to track loading for actions
  const [activeTab, setActiveTab] = useState<'pending' | 'accepted' | 'rejected'>('pending');

  useEffect(() => {
    fetchBusinessOffers();
  }, [username, activeTab]);

  const fetchBusinessOffers = async () => {
    setLoading(true);
    setError(null);

    if (!username) {
      setError('Business username is not available. Please ensure you are logged in.');
      setLoading(false);
      return;
    }

    try {
      let apiUrl = `/api/businessOffers?username=${username}`;
      
      // Filter by businessStatus
      apiUrl += `&businessStatus=${activeTab}`;

      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (jsonParseError) {
          errorMessage = `Failed to parse error response: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch business offers from API.');
      }
      
      setOffers(data.offers || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch business offers.');
    } finally {
      setLoading(false);
    }
  };

  // FIX: New handleAction function
  const handleAction = async (offerId: string, action: 'accept' | 'reject') => {
    if (!username) {
      alert('Error: Business username is missing. Please ensure you are logged in.');
      return;
    }

    setActionLoading(offerId); // Set loading state for this specific offer
    try {
      let reason = '';
      if (action === 'reject') {
        reason = prompt('Please provide a reason for rejection (optional):') || '';
      }

      const response = await fetch(`/api/businessOffers/${offerId}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action, username, rejectionReason: reason }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to ${action} offer.`);
      }

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message || `Failed to ${action} offer from API.`);
      }

      // Refresh the offers list after a successful action
      fetchBusinessOffers();

    } catch (err) {
      alert(err instanceof Error ? err.message : `An error occurred while trying to ${action} the offer.`);
    } finally {
      setActionLoading(null); // Reset loading state
    }
  };

  const getNoOffersMessage = () => {
    switch (activeTab) {
      case 'pending':
        return 'You have no pending offers.';
      case 'accepted':
        return 'You have no accepted offers.';
      case 'rejected':
        return 'You have no rejected offers.';
      default:
        return 'No offers found.';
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
          Your Business Offers
        </h2>

        {/* Tabs for filtering offers */}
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
        ) : offers.length === 0 ? (
          <p className="text-gray-400 py-8">{getNoOffersMessage()}</p> 
        ) : (
          <div className="space-y-4 text-left">
            {offers.map((offer) => (
              <div key={offer._id} className="glassmorphism-card p-4 rounded-lg border border-white/20">
                <h3 className="text-xl font-semibold mb-2">{offer.itemType} - {offer.quantity} {offer.unit}</h3>
                <p className="text-gray-300 mb-1"><strong>Description:</strong> {offer.description}</p>
                <p className="text-gray-300 mb-1"><strong>Pickup Location:</strong> {offer.pickupLocation}</p>
                <p className="text-gray-300 mb-1"><strong>Submitted At:</strong> {new Date(offer.createdAt).toLocaleString()}</p>
                {/* FIX: Completed the className string and added offer.status display */}
                <p className="text-gray-300 mb-1">
                  <strong>Admin Status:</strong>{' '}
                  <span className={`capitalize ${
                    offer.status === 'approved' ? 'text-green-400' :
                    offer.status === 'rejected' ? 'text-red-400' :
                    'text-yellow-400' // Assuming 'pending' or other status
                  }`}>
                    {offer.status}
                  </span>
                </p>
                {/* FIX: Added display for businessStatus */}
                <p className="text-gray-300 mb-1">
                  <strong>Your Status:</strong>{' '}
                  <span className={`capitalize ${
                    offer.businessStatus === 'accepted' ? 'text-green-400' :
                    offer.businessStatus === 'rejected' ? 'text-red-400' :
                    'text-yellow-400' // Assuming 'pending' or other status
                  }`}>
                    {offer.businessStatus}
                  </span>
                </p>
                {offer.rejectionReason && (
                  <p className="text-red-400 text-sm mt-1">
                    <strong>Rejection Reason:</strong> {offer.rejectionReason}
                  </p>
                )}

                {/* FIX: Add Accept/Decline buttons for pending offers */}
                {activeTab === 'pending' && offer.businessStatus === 'pending' && (
                  <div className="mt-4 flex justify-end space-x-2">
                    <button
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={() => handleAction(offer._id, 'accept')}
                      disabled={actionLoading === offer._id}
                    >
                      {actionLoading === offer._id ? 'Accepting...' : 'Accept'}
                    </button>
                    <button
                      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={() => handleAction(offer._id, 'reject')}
                      disabled={actionLoading === offer._id}
                    >
                      {actionLoading === offer._id ? 'Declining...' : 'Decline'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}