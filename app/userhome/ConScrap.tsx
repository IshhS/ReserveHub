"use client";

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
// Removed ScrapDealerFormModal import as its functionality is now integrated here

interface ScrapDealer {
  id: string; // This should be the MongoDB _id of the dealer's User document
  name: string; // Corresponds to 'username' from DB
  contactEmail: string; // Corresponds to 'email' from DB
  phoneNumber: string;
  serviceArea: string; // Corresponds to 'location' from DB
  productsCollected: string[]; 
  // Removed contactPerson and description as they are not in your dealer's DB entry
}

interface ConScrapProps {
  onClose: () => void;
  username: string; // The username of the user making the request
}

export default function ConScrap({ onClose, username }: ConScrapProps) {
  const [scrapDealers, setScrapDealers] = useState<ScrapDealer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDealer, setSelectedDealer] = useState<ScrapDealer | null>(null);

  // Form state for submitting a scrap request
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    itemType: '',
    quantity: '',
    unit: '',
    description: '',
    pickupLocation: '',
    image: null as File | null, // For image upload
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const fetchScrapDealers = async () => {
      try {
        setLoading(true);
        setError(null); // Clear previous errors
        const response = await fetch('/api/submit-scrap-request'); 
        
        if (!response.ok) {
          // Attempt to parse JSON error, but fallback to text if it fails
          let errorData;
          try {
            errorData = await response.json();
          } catch (jsonError) {
            errorData = { message: await response.text() }; // Get raw text if not JSON
          }
          throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        const allScrapDealers: ScrapDealer[] = data.dealers || []; 

        setScrapDealers(allScrapDealers); 
      } catch (err: any) {
        console.error("Failed to fetch scrap dealers:", err);
        setError(err.message || "Failed to load scrap dealers. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchScrapDealers();
  }, []); // Empty dependency array means this runs once on mount

  const handleSelectDealer = (dealer: ScrapDealer) => {
    setSelectedDealer(dealer);
    // Reset form data when a dealer is selected
    setFormData({
      fullName: '',
      phoneNumber: '',
      itemType: '',
      quantity: '',
      unit: '',
      description: '',
      pickupLocation: '',
      image: null,
    });
    setFormError(null);
    setFormSuccess(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({
        ...formData,
        image: e.target.files[0],
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError(null);
    setFormSuccess(false);

    if (!selectedDealer) {
      setFormError("No dealer selected.");
      setFormSubmitting(false);
      return;
    }

    const data = new FormData();
    data.append('userName', username); // User making the request
    data.append('dealerId', selectedDealer.id); // Dealer receiving the request
    data.append('dealerName', selectedDealer.name);
    data.append('fullName', formData.fullName);
    data.append('phoneNumber', formData.phoneNumber);
    data.append('itemType', formData.itemType);
    data.append('quantity', formData.quantity);
    data.append('unit', formData.unit);
    data.append('description', formData.description);
    data.append('pickupLocation', formData.pickupLocation);
    if (formData.image) {
      data.append('image', formData.image);
    }

    try {
      const response = await fetch('/api/submit-scrap-request', { // Use the existing scrap request API
        method: 'POST',
        body: data,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to submit scrap request');
      }

      setFormSuccess(true);
      // Reset form fields after successful submission
      setFormData({
        fullName: '',
        phoneNumber: '',
        itemType: '',
        quantity: '',
        unit: '',
        description: '',
        pickupLocation: '',
        image: null,
      });
      
      setTimeout(() => {
        setFormSuccess(false);
        onClose(); // Close modal after successful submission
      }, 3000);
      
    } catch (err: any) {
      setFormError(err.message || 'An unknown error occurred');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleModalContentClick = (event: React.MouseEvent) => {
    event.stopPropagation();
  };

  const goBackToDealerList = () => {
    setSelectedDealer(null);
    setFormError(null);
    setFormSuccess(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      <div className="glassmorphism p-8 rounded-xl w-full max-w-md text-white text-center relative max-h-[90vh] overflow-y-auto" onClick={handleModalContentClick}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">
          {selectedDealer ? `Request Scrap Pickup from ${selectedDealer.name}` : 'Registered Scrap Dealers'}
        </h2>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="text-red-400 text-center py-4">{error}</div>
        ) : selectedDealer ? (
          // --- Render the Scrap Request Form ---
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <p className="text-white/80 mb-4">
              You are requesting a scrap pickup from <span className="font-semibold text-blue-400">{selectedDealer.name}</span>.
              Please provide details about your scrap items.
            </p>

            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className="block text-sm text-white/85 mb-1">
                Your Full Name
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
            <div>
              <label htmlFor="phoneNumber" className="block text-sm text-white/85 mb-1">
                Your Phone Number
              </label>
              <input
                type="tel" // Use type="tel" for phone numbers
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                required
                placeholder="e.g., +1234567890"
                className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Item Type */}
            <div>
              <label htmlFor="itemType" className="block text-sm text-white/85 mb-1">
                Type of Scrap
              </label>
              <select
                id="itemType"
                name="itemType"
                value={formData.itemType}
                onChange={handleInputChange}
                required
                className="w-full p-3 rounded-lg bg-black/70 text-white text-base outline-none border-none appearance-none"
                style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
              >
                <option value="">-- Select Scrap Type --</option>
                {/* Populate with common scrap types or from dealer's productsCollected */}
                {selectedDealer.productsCollected.map(product => (
                  <option key={product} value={product}>{product}</option>
                ))}
                {/* Add more generic options if productsCollected is not exhaustive */}
                <option value="Plastic">Plastic</option>
                <option value="Paper">Paper</option>
                <option value="Metal">Metal</option>
                <option value="Glass">Glass</option>
                <option value="E-Waste">E-Waste</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Quantity and Unit */}
            <div className="grid grid-cols-2 gap-4">
              <div>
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
                  placeholder="e.g., 10"
                  className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="unit" className="block text-sm text-white/85 mb-1">
                  Unit
                </label>
                <select
                  id="unit"
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  required
                  className="w-full p-3 rounded-lg bg-black/70 text-white text-base outline-none border-none appearance-none"
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
                >
                  <option value="">-- Select Unit --</option>
                  <option value="kg">kg</option>
                  <option value="piece">piece</option>
                  <option value="bundle">bundle</option>
                  <option value="sack">sack</option>
                  <option value="other">other</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm text-white/85 mb-1">
                Description (Optional)
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                placeholder="Any additional details about the scrap items"
                className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none resize-y focus:ring-2 focus:ring-blue-500"
              ></textarea>
            </div>

            {/* Pickup Location */}
            <div>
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
                placeholder="Your address for pickup"
                className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Image Upload */}
            <div>
              <label htmlFor="image" className="block text-sm text-white/85 mb-1">
                Upload Image (Optional)
              </label>
              <input
                type="file"
                id="image"
                name="image"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600"
              />
            </div>

            {formError && (
              <div className="p-3 bg-red-800/20 text-red-400 rounded-md text-sm">
                {formError}
              </div>
            )}

            {formSuccess && (
              <div className="p-3 bg-green-800/20 text-green-400 rounded-md text-sm">
                Your scrap request has been sent to {selectedDealer.name}!
              </div>
            )}

            <div className="flex justify-between mt-6">
              <button
                type="button"
                onClick={goBackToDealerList}
                className="px-4 py-2 bg-gray-600 text-white rounded-full font-semibold hover:bg-gray-700 transition-colors"
              >
                &larr; Back to List
              </button>
              <button
                type="submit"
                disabled={formSubmitting}
                className={`px-6 py-3 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 transition-colors ${
                  formSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {formSubmitting ? 'Sending Request...' : 'Send Scrap Request'}
              </button>
            </div>
          </form>
        ) : (
          // --- Render the list of Scrap Dealers ---
          <>
            {scrapDealers.length === 0 ? (
              <p className="text-white/70">No registered scrap dealers found.</p>
            ) : (
              <div className="space-y-4">
                {scrapDealers.map((dealer) => (
                  <div key={dealer.id} className="glassmorphism p-4 rounded-lg flex flex-col md:flex-row justify-between items-center text-left">
                    <div>
                      <h3 className="text-xl font-semibold">{dealer.name}</h3>
                      <p className="text-gray-300">{dealer.serviceArea}</p>
                      {/* You can add more details here if needed, like contactPerson, etc. */}
                    </div>
                    <button
                      onClick={() => handleSelectDealer(dealer)}
                      className="mt-3 md:mt-0 px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-full text-white font-semibold transition-colors duration-300"
                    >
                      Select Dealer
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}