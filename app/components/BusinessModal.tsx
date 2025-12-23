"use client";

import { useState, useEffect } from 'react';

interface BusinessModalProps {
  onClose: () => void;
  username: string; // Add username to props
}

interface Business {
  _id: string;
  username: string; // Assuming username is the business name
  description?: string;
  serviceArea?: string;
  contactPerson?: string; // Added contactPerson
  phoneNumber?: string;    // Added phoneNumber
  productsCollected?: string[]; // Added productsCollected (assuming this is "type")
}

export default function BusinessModal({ onClose, username }: BusinessModalProps) {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBusinesses = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/businesses'); // Assuming this endpoint exists
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setBusinesses(data.businesses);
      } catch (err: any) {
        console.error("Failed to fetch businesses:", err);
        setError("Failed to load businesses. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchBusinesses();
  }, []);

  // Prevent clicks inside the modal content from closing the modal
  const handleModalContentClick = (event: React.MouseEvent) => {
    event.stopPropagation();
  };

  return (
    // Overlay backdrop
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      {/* Modal content container */}
      <div className="glassmorphism p-8 rounded-xl w-full max-w-lg text-white text-center relative max-h-[90vh] overflow-y-auto" onClick={handleModalContentClick}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">Registered Businesses</h2>

        {loading && <p>Loading businesses...</p>}
        {error && <p className="text-red-400">{error}</p>}
        {!loading && !error && businesses.length === 0 && (
          <p>No businesses found.</p>
        )}

        {!loading && !error && businesses.length > 0 && (
          <div className="text-left">
            {businesses.map((business) => (
              <div key={business._id} className="bg-white/10 p-4 rounded-lg mb-4">
                <h3 className="text-xl font-semibold mb-2">{business.username}</h3>
                {business.contactPerson && <p className="text-sm text-white/80 mb-1">Contact Person: {business.contactPerson}</p>}
                {business.phoneNumber && <p className="text-sm text-white/80 mb-1">Phone: {business.phoneNumber}</p>}
                {business.productsCollected && business.productsCollected.length > 0 && (
                  <p className="text-sm text-white/80 mb-1">Collects: {business.productsCollected.join(', ')}</p>
                )}
                {business.description && <p className="text-sm text-white/80 mb-1">{business.description}</p>}
                {business.serviceArea && <p className="text-xs text-white/60">Service Area: {business.serviceArea}</p>}
                {/* You can add more business details here */}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}