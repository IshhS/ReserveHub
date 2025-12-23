"use client";

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface NGO {
  id: string;
  username: string;
  contactPerson: string;
  contactEmail: string;
  phoneNumber: string;
  serviceArea: string;
  productsCollected: string[]; // What the NGO collects/needs
  description?: string;
}

interface ConNGOProps {
  onClose: () => void;
  username: string; // User's username
}

export default function ConNGO({ onClose, username }: ConNGOProps) {
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNgo, setSelectedNgo] = useState<NGO | null>(null);
  
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    itemType: '',
    quantity: '',
    unit: '',
    description: '',
    pickupLocation: '',
    ngoId: '' // Changed from businessId to ngoId
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNgos = async () => {
      try {
        const response = await fetch('/api/ngos'); // Fetch from the new NGO API endpoint
        if (!response.ok) {
          let errorMessage = `HTTP error! status: ${response.status}`;
          try {
            const errorData = await response.json();
            errorMessage = errorData.message || errorMessage;
          } catch (jsonParseError) {
            errorMessage = `Failed to fetch NGOs: ${response.statusText || 'Server responded with non-JSON error.'}`;
          }
          throw new Error(errorMessage);
        }
        const data = await response.json();
        setNgos(data.ngos || []); // Access the 'ngos' array from the data object
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchNgos();
  }, []);

  const handleNgoSelect = (ngo: NGO) => {
    setSelectedNgo(ngo);
    setFormData({
      ...formData,
      ngoId: ngo.id // Set ngoId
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
      const response = await fetch('/api/ngoOffers', { // Submit to the new NGO offers API endpoint
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to submit offer to NGO';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (jsonParseError) {
          errorMessage = `Failed to submit offer to NGO: ${response.statusText || 'Server responded with non-JSON error.'}`;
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
        ngoId: selectedNgo?.id || ''
      });
      
      setTimeout(() => {
        setFormSuccess(false);
      }, 3000);
      
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setFormSubmitting(false);
    }
  };

  const goBackToNgoList = () => {
    setSelectedNgo(null);
    setFormError(null);
    setFormSuccess(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      <div className="glassmorphism p-8 rounded-xl w-full max-w-md text-white text-center relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">
          {selectedNgo ? `Offer to ${selectedNgo.username}` : `Welcome, ${username}`}
        </h2>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="text-red-400 text-center py-4">{error}</div>
        ) : selectedNgo ? (
          // Offer submission form for NGO
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="text-left">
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
            <div className="text-left">
              <label htmlFor="phoneNumber" className="block text-sm text-white/85 mb-1">
                Your Phone Number
              </label>
              <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                required
                pattern="[0-9]{10}"
                placeholder="Enter 10-digit phone number"
                className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Type of Item to Offer */}
            <div className="text-left">
              <label htmlFor="itemType" className="block text-sm text-white/85 mb-1">
                Type of Item You're Offering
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
                <option value="">-- Select Item Type --</option>
                {selectedNgo.productsCollected && selectedNgo.productsCollected.length > 0 ? (
                  selectedNgo.productsCollected.map(product => (
                    <option key={product} value={product}>{product}</option>
                  ))
                ) : (
                  // Fallback options if NGO hasn't specified collected products
                  <>
                    <option value="Clothes">Clothes</option>
                    <option value="Food">Food</option>
                    <option value="Books">Books</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Toys">Toys</option>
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
                  className="w-full p-3 rounded-lg bg-black/70 text-white text-base outline-none border-none appearance-none"
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
                >
                  <option value="">-- Select Unit --</option>
                  <option value="kg">kg</option>
                  <option value="piece">piece</option>
                  <option value="box">box</option>
                  <option value="bag">bag</option>
                  <option value="liter">liter</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div className="text-left">
              <label htmlFor="description" className="block text-sm text-white/85 mb-1">
                Description of Items
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows={4}
                placeholder="Provide a brief description of the items you are offering"
                className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none resize-y focus:ring-2 focus:ring-blue-500"
              ></textarea>
            </div>

            {/* Pickup Location */}
            <div className="text-left">
              <label htmlFor="pickupLocation" className="block text-sm text-white/85 mb-1">
                Your Location for Pickup
              </label>
              <input
                type="text"
                id="pickupLocation"
                name="pickupLocation"
                value={formData.pickupLocation}
                onChange={handleInputChange}
                required
                placeholder="Enter your pickup location"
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
                Your offer has been successfully submitted to the NGO!
              </div>
            )}

            <div className="flex justify-between mt-6">
              <button
                type="button"
                onClick={goBackToNgoList}
                className="px-4 py-2 bg-white/20 text-white rounded-md hover:bg-white/30 transition-colors"
              >
                Back to NGO List
              </button>
              <button
                type="submit"
                disabled={formSubmitting}
                className={`px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors ${
                  formSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {formSubmitting ? 'Submitting...' : 'Submit Offer to NGO'}
              </button>
            </div>
          </form>
        ) : (
          // NGO list
          <div>
            {ngos.length === 0 ? (
              <p className="text-center py-4 text-white/50">No NGOs found</p>
            ) : (
              <ul className="divide-y divide-white/20">
                {ngos.map((ngo) => (
                  <li key={ngo.id} className="py-3">
                    <div className="bg-white/10 p-4 rounded-lg flex items-center justify-between">
                      <div className="text-left">
                        <div className="text-lg font-bold text-white">{ngo.username}</div>
                        <div className="text-sm text-white/80 mt-1">
                          {ngo.serviceArea}
                        </div>
                        {ngo.contactPerson && <div className="text-sm text-white/80 mt-1">Contact: {ngo.contactPerson}</div>}
                        {ngo.phoneNumber && <div className="text-sm text-white/80 mt-1">Phone: {ngo.phoneNumber}</div>}
                        {ngo.productsCollected && ngo.productsCollected.length > 0 && (
                          <div className="text-sm text-white/80 mt-1">Needs: {ngo.productsCollected.join(', ')}</div>
                        )}
                      </div>
                      <button
                        onClick={() => handleNgoSelect(ngo)}
                        className="px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors font-semibold"
                      >
                        Offer Items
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