"use client";

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

// Define the interface for an NGO Offer, matching your Mongoose model
// from C:\Users\ISHITA SINGH\OneDrive\Desktop\reservehub\models\ngoOffer.js
interface NgoOffer {
  _id: string; // Mongoose _id
  fullName: string;
  phoneNumber: string;
  itemType: string;
  quantity: number;
  unit: string;
  description: string;
  pickupLocation: string;
  ngoId: string; // Reference to the NGO (User model)
  createdAt: string; // Date string
  status: 'pending' | 'approved' | 'rejected'; // Overall status (from admin)
  ngoStatus: 'pending' | 'accepted' | 'rejected'; // NGO's specific status
  rejectionReason?: string;
}

interface NgoRequestsModalProps {
  onClose: () => void;
  username: string; // FIX: Changed from ngoId to username
}

export default function NgoRequestsModal({ onClose, username }: NgoRequestsModalProps) { // FIX: Changed ngoId to username
  const [offers, setOffers] = useState<NgoOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null); // To track which offer is being acted upon
  const [activeTab, setActiveTab] = useState<'pending' | 'accepted' | 'rejected'>('pending'); // State for active tab

  useEffect(() => {
    fetchNgoOffers();
  }, [username, activeTab]); // FIX: Re-fetch if username or activeTab changes

  const fetchNgoOffers = async () => {
    setLoading(true);
    setError(null);

    // FIX: Check for username instead of ngoId
    if (!username) {
      setError('NGO username is not available. Please ensure you are logged in as an NGO.');
      setLoading(false);
      return;
    }

    try {
      // FIX: Use username in the apiUrl construction
      let apiUrl = `/api/ngo-offers?username=${username}`; 
  
      // Adjust API URL based on activeTab
      if (activeTab === 'pending') {
        apiUrl += '&status=approved&ngoStatus=pending'; 
      } else if (activeTab === 'accepted') {
        apiUrl += '&status=approved&ngoStatus=accepted'; 
      } else if (activeTab === 'rejected') {
        apiUrl += '&status=approved&ngoStatus=rejected'; 
      }

      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (jsonParseError) {
          errorMessage = `Failed to fetch NGO offers: ${response.statusText || 'Server responded with non-JSON error.'}`;
        }
        throw new Error(errorMessage);
      }
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch NGO offers from API.');
      }
      
      setOffers(data.offers || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch NGO offers.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (offerId: string, action: 'accept' | 'reject') => {
    // FIX: Add a check for username before proceeding with the action
    if (!username) {
      alert('Error: NGO username is missing. Please ensure you are logged in.');
      setActionLoading(null); // Ensure loading state is reset
      return;
    }

    setActionLoading(offerId);
    try {
      let reason = '';
      if (action === 'reject') {
        reason = prompt('Please provide a reason for rejection (optional):') || '';
      }

      const response = await fetch(`/api/ngo-offers/${offerId}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // FIX: Pass username instead of ngoId in the body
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

      // On successful action, remove the offer from the current list
      // and re-fetch to ensure the list is up-to-date for the current tab
      setOffers((prevOffers) =>
        prevOffers.filter((offer) => offer._id !== offerId)
      );
      // Optionally, you could call fetchNgoOffers() here to fully refresh,
      // but filtering locally is faster for a single item.
      // If the action changes the status to something not in the current tab, it will disappear.

    } catch (err) {
      alert(err instanceof Error ? err.message : `An error occurred while trying to ${action} the offer.`);
    } finally {
      setActionLoading(null);
    }
  };

  // Helper function to get the appropriate message when no offers are found
  const getNoOffersMessage = () => {
    switch (activeTab) {
      case 'pending':
        return 'No new donation offers assigned to you at the moment.';
      case 'accepted':
        return 'You have not accepted any donation offers yet.';
      case 'rejected':
        return 'You have not rejected any donation offers yet.';
      default:
        return 'No donation offers found.';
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
          Donation Offers for NGO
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
                <p className="text-gray-300 mb-1"><strong>Offered by:</strong> {offer.fullName} ({offer.phoneNumber})</p>
                <p className="text-gray-300 mb-1"><strong>Pickup Location:</strong> {offer.pickupLocation}</p>
                <p className="text-gray-300 mb-1"><strong>Requested At:</strong> {new Date(offer.createdAt).toLocaleString()}</p>
                {offer.rejectionReason && (
                  <p className="text-red-300 mb-2"><strong>Rejection Reason:</strong> {offer.rejectionReason}</p>
                )}

                {activeTab === 'pending' && (
                  <div className="mt-4 flex justify-end space-x-3">
                    <button
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition disabled:opacity-50"
                      onClick={() => handleAction(offer._id, 'accept')}
                      disabled={actionLoading === offer._id}
                    >
                      {actionLoading === offer._id ? 'Accepting...' : 'Accept'}
                    </button>
                    <button
                      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition disabled:opacity-50"
                      onClick={() => handleAction(offer._id, 'reject')}
                      disabled={actionLoading === offer._id}
                    >
                      {actionLoading === offer._id ? 'Rejecting...' : 'Reject'}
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