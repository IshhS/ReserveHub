"use client";

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

// Define the Business interface
interface Business {
  id: string;
  username: string; // Changed from 'name' to 'username' to match database
  contactPerson: string;
  contactEmail: string;
  phoneNumber: string;
  serviceArea: string;
  productsCollected: string[];
  description?: string;
}

interface ConBusinessProps {
  onClose: () => void;
  username: string;
}

export default function ConBusiness({ onClose, username }: ConBusinessProps) {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  
  // Form state updated to match the image fields
  const [formData, setFormData] = useState({
    fullName: '', // Renamed from itemName
    phoneNumber: '', // New field
    itemType: '',    // New field
    quantity: '',
    unit: '',        // New field
    description: '',
    pickupLocation: '', // New field
    businessId: ''
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBusinesses = async () => {
      try {
        const response = await fetch('/api/businesses');
        if (!response.ok) {
          let errorMessage = `HTTP error! status: ${response.status}`;
          try {
            // Attempt to parse as JSON, but be prepared for it to fail
            const errorData = await response.json();
            errorMessage = errorData.message || errorMessage;
          } catch (jsonParseError) {
            // If it's not JSON, use the status text or a generic message
            errorMessage = `Failed to fetch businesses: ${response.statusText || 'Server responded with non-JSON error.'}`;
          }
          throw new Error(errorMessage);
        }
        const data = await response.json();
        setBusinesses(data.businesses || []); // Access the 'businesses' array from the data object
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchBusinesses();
  }, []);

  const handleBusinessSelect = (business: Business) => {
    setSelectedBusiness(business);
    setFormData({
      ...formData,
      businessId: business.id
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError(null);

    try {
      const response = await fetch('/api/offers', { // You'll need to create this API endpoint
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to submit offer';
        try {
          // Attempt to parse as JSON, but be prepared for it to fail
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (jsonParseError) {
          // If it's not JSON, use the status text or a generic message
          errorMessage = `Failed to submit offer: ${response.statusText || 'Server responded with non-JSON error.'}`;
        }
        throw new Error(errorMessage);
      }

      setFormSuccess(true);
      // Reset form after successful submission
      setFormData({
        fullName: '',
        phoneNumber: '',
        itemType: '',
        quantity: '',
        unit: '',
        description: '',
        pickupLocation: '',
        businessId: selectedBusiness?.id || ''
      });
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setFormSuccess(false);
      }, 3000);
      
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setFormSubmitting(false);
    }
  };

  const goBackToBusinessList = () => {
    setSelectedBusiness(null);
    setFormError(null);
    setFormSuccess(false);
  };

  return (
    // Overlay backdrop
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      {/* Modal content container - Added max-height and overflow-y-auto for scrolling */}
      <div className="glassmorphism p-8 rounded-xl w-full max-w-md text-white text-center relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">
          {selectedBusiness ? `Request for ${selectedBusiness.username}` : `Welcome, ${username}`}
        </h2>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="text-red-400 text-center py-4">{error}</div>
        ) : selectedBusiness ? (
          // Offer submission form
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="text-left">
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400"
                placeholder="Your Full Name"
                required
              />
            </div>

            {/* Phone Number */}
            <div className="text-left">
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-300 mb-1">Phone Number</label>
              <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400"
                placeholder="Your Phone Number"
                required
              />
            </div>

            {/* Item Type */}
            <div className="text-left">
              <label htmlFor="itemType" className="block text-sm font-medium text-gray-300 mb-1">Item Type</label>
              <input
                type="text"
                id="itemType"
                name="itemType"
                value={formData.itemType}
                onChange={handleInputChange}
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400"
                placeholder="e.g., Scrap Metal, Plastic Bottles"
                required
              />
            </div>

            {/* Quantity and Unit */}
            <div className="flex space-x-4">
              <div className="flex-1 text-left">
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-300 mb-1">Quantity</label>
                <input
                  type="number"
                  id="quantity"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  className="w-full p-3 rounded-lg bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400"
                  placeholder="e.g., 100"
                  required
                />
              </div>
              <div className="flex-1 text-left">
                <label htmlFor="unit" className="block text-sm font-medium text-gray-300 mb-1">Unit</label>
                <input
                  type="text"
                  id="unit"
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  className="w-full p-3 rounded-lg bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400"
                  placeholder="e.g., kg, pieces"
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div className="text-left">
              <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-1">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400"
                placeholder="Provide a brief description of the items."
                required
              ></textarea>
            </div>

            {/* Pickup Location */}
            <div className="text-left">
              <label htmlFor="pickupLocation" className="block text-sm font-medium text-gray-300 mb-1">Pickup Location</label>
              <input
                type="text"
                id="pickupLocation"
                name="pickupLocation"
                value={formData.pickupLocation}
                onChange={handleInputChange}
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400"
                placeholder="Your pickup address"
                required
              />
            </div>

            {formError && <p className="text-red-400 text-sm mt-2">{formError}</p>}
            {formSuccess && <p className="text-green-400 text-sm mt-2">Offer submitted successfully!</p>}

            <div className="flex justify-between items-center mt-6">
              <button
                type="button"
                onClick={goBackToBusinessList}
                className="px-5 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg font-semibold transition-colors text-white"
              >
                Back
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors text-white"
                disabled={formSubmitting}
              >
                {formSubmitting ? 'Submitting...' : 'Submit Offer'}
              </button>
            </div>
          </form>
        ) : (
          // Business list
          <div className="space-y-4">
            <p className="text-gray-300 mb-4">Select a business to send an offer:</p>
            {businesses.length === 0 ? (
              <p className="text-gray-400">No businesses found.</p>
            ) : (
              <ul className="space-y-3">
                {businesses.map((business) => (
                  <li
                    key={business.id}
                    className="glassmorphism-card p-4 rounded-lg text-left cursor-pointer hover:bg-white/20 transition-colors duration-200"
                    onClick={() => handleBusinessSelect(business)}
                  >
                    <h3 className="text-xl font-semibold text-white">{business.username}</h3>
                    <p className="text-gray-300 text-sm">{business.description || 'No description provided.'}</p>
                    <p className="text-gray-400 text-xs mt-1">Service Area: {business.serviceArea}</p>
                  </li>
                ))}
              </ul>
            )}
            <button
              onClick={onClose}
              className="mt-6 px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors text-white"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}