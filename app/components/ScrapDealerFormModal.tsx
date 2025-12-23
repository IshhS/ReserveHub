"use client";

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

// Define the Business interface to match what's returned by your API for dealers
interface Business {
  id: string; // This should be the MongoDB _id of the dealer's User document
  name: string; // Business name
  contactPerson: string;
  contactEmail: string;
  phoneNumber: string;
  serviceArea: string;
  productsCollected: string[]; // Used to identify scrap dealers
  description?: string;
}

interface ScrapDealerFormModalProps {
  onClose: () => void;
  // Removed username and selectedDealer as this modal will now only list dealers
}

export default function ScrapDealerFormModal({ onClose }: ScrapDealerFormModalProps) {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchScrapDealers = async () => {
      try {
        setLoading(true);
        setError(null); // Clear previous errors
        const response = await fetch('/api/businesses'); // Fetch from your existing API
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        const allBusinesses: Business[] = data.businesses || [];

        // Filter for businesses that are likely scrap dealers
        const filteredScrapDealers = allBusinesses.filter(business => 
          business.productsCollected && 
          business.productsCollected.some(product => 
            product.toLowerCase().includes('scrap') || product.toLowerCase().includes('metal') || product.toLowerCase().includes('waste')
          )
        );
        
        setBusinesses(filteredScrapDealers);
      } catch (err: any) {
        console.error("Failed to fetch scrap dealers:", err);
        setError(err.message || "Failed to load scrap dealers. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchScrapDealers();
  }, []); // Empty dependency array means this runs once on mount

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
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">Registered Scrap Dealers</h2>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="text-red-400 text-center py-4">{error}</div>
        ) : businesses.length === 0 ? (
          <p className="text-white/70">No registered scrap dealers found.</p>
        ) : (
          <div className="space-y-4 text-left">
            {businesses.map((dealer) => (
              <div key={dealer.id} className="glassmorphism p-4 rounded-lg flex flex-col md:flex-row justify-between items-center">
                <div>
                  <h3 className="text-xl font-semibold">{dealer.name}</h3>
                  <p className="text-gray-300">{dealer.serviceArea}</p>
                  {dealer.description && <p className="text-sm text-white/80 mt-1">{dealer.description}</p>}
                  {/* You can add more dealer details here */}
                </div>
                {/* Removed the "Send Scrap Request" button as this modal is now just for listing */}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}