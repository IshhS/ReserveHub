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
              <label htmlFor="fullName" className="block text-sm text-white/85 mb-1">
                Full Name
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                required
                placeholder="Enter your full name"
                className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Phone Number */}
            <div className="text-left">
              <label htmlFor="phoneNumber" className="block text-sm text-white/85 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                required
                pattern="[0-9]{10}" // Basic 10-digit pattern
                placeholder="Enter 10-digit phone number"
                className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Type of Scrap Item */}
            <div className="text-left">
              <label htmlFor="itemType" className="block text-sm text-white/85 mb-1">
                Type of Scrap Item
              </label>
              <select
                id="itemType"
                name="itemType"
                value={formData.itemType}
                onChange={handleInputChange}
                required
                className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none appearance-none"
                style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
              >
                <option value="">-- Select Item Type --</option>
                {/* Ensure selectedBusiness.productsCollected is populated from your /api/businesses endpoint */}
                {selectedBusiness.productsCollected && selectedBusiness.productsCollected.length > 0 ? (
                  selectedBusiness.productsCollected.map(product => (
                    <option key={product} value={product}>{product}</option>
                  ))
                ) : (
                  // Fallback options if no specific products are collected by the business
                  <>
                    <option value="Metal">Metal</option>
                    <option value="Plastic">Plastic</option>
                    <option value="Paper">Paper</option>
                    <option value="Glass">Glass</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Textile">Textile</option>
                    <option value="Wood">Wood</option>
                  </>
                )}
              </select>
            </div>

            {/* Quantity and Unit */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-left">
                <label htmlFor="quantity" className="block text-sm text-white/85 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  id="quantity"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  required
                  min="1"
                  placeholder="1"
                  className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="text-left">
                <label htmlFor="unit" className="block text-sm text-white/85 mb-1">
                  Unit
                </label>
                <select
                  id="unit"
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  required
                  className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none appearance-none"
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
                >
                  <option value="">-- Select Unit --</option>
                  <option value="kg">kg</option>
                  <option value="piece">piece</option>
                  <option value="liter">liter</option>
                  {/* Add more units as needed */}
                </select>
              </div>
            </div>

            {/* Description */}
            <div className="text-left">
              <label htmlFor="description" className="block text-sm text-white/85 mb-1">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows={4}
                placeholder="Provide a brief description of the scrap items"
                className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none resize-y focus:ring-2 focus:ring-blue-500"
              ></textarea>
            </div>

            {/* Pickup Location */}
            <div className="text-left">
              <label htmlFor="pickupLocation" className="block text-sm text-white/85 mb-1">
                Pickup Location
              </label>
              <input
                type="text"
                id="pickupLocation"
                name="pickupLocation"
                value={formData.pickupLocation}
                onChange={handleInputChange}
                required
                placeholder="Enter pickup location"
                className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {formError && (
              <div className="p-3 bg-red-800/20 text-red-400 rounded-md text-sm">
                {formError}
              </div>
            )}

            {formSuccess && (
              <div className="p-3 bg-green-800/20 text-green-400 rounded-md text-sm">
                Your offer has been successfully submitted!
              </div>
            )}

            <div className="flex justify-between mt-6">
              <button
                type="button"
                onClick={goBackToBusinessList}
                className="px-4 py-2 bg-white/20 text-white rounded-md hover:bg-white/30 transition-colors"
              >
                Back to List
              </button>
              <button
                type="submit"
                disabled={formSubmitting}
                className={`px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors ${
                  formSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {formSubmitting ? 'Submitting...' : 'Submit Offer'}
              </button>
            </div>
          </form>
        ) : (
          // Business list
          <div>
            {/* Removed introductory text */}
            
            {businesses.length === 0 ? (
              <p className="text-center py-4 text-white/50">No businesses found</p>
            ) : (
              <ul className="divide-y divide-white/20">
                {businesses.map((business) => (
                  <li key={business.id} className="py-3">
                    {/* Business card container */}
                    <div className="bg-white/10 p-4 rounded-lg flex items-center justify-between">
                      <div className="text-left">
                        {/* Business's Username in bold */}
                        <div className="text-lg font-bold text-white">{business.username}</div>
                        {/* Service Area (Location) */}
                        <div className="text-sm text-white/80 mt-1">
                          {business.serviceArea}
                        </div>
                        {/* Added Contact Person */}
                        {business.contactPerson && <div className="text-sm text-white/80 mt-1">Contact: {business.contactPerson}</div>}
                        {/* Added Phone Number */}
                        {business.phoneNumber && <div className="text-sm text-white/80 mt-1">Phone: {business.phoneNumber}</div>}
                        {/* Added Products Collected (Type) */}
                        {business.productsCollected && business.productsCollected.length > 0 && (
                          <div className="text-sm text-white/80 mt-1">Collects: {business.productsCollected.join(', ')}</div>
                        )}
                      </div>
                      {/* Select Dealer Button */}
                      <button
                        onClick={() => handleBusinessSelect(business)}
                        className="px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors font-semibold"
                      >
                        Select Dealer
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}