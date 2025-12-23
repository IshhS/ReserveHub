"use client";

import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';

interface ResaleFormProps {
  onClose: () => void;
  username: string;
  // userId: string | null; // REMOVED: userId is no longer passed as a prop
}

export default function ResaleForm({ onClose, username }: ResaleFormProps) { // REMOVED userId from destructuring
  const [formData, setFormData] = useState({
    itemName: '',
    description: '',
    price: '',
    category: '',
    condition: '',
    image: null as File | null,
    // userId and username are passed directly in handleSubmit, not kept in formData state // This comment is now partially incorrect, userId is not passed
    pickupLocation: '',
    brand: '', // Added brand
    color: '',
    weight: '',
    approxWeight: '',
    negotiable: false,
    electronicsType: '',
    model: '',
    year: '',
    clothingSize: '',
    dressType: '',
    clothingMaterial: '',
    suitcaseSize: '',
    suitcaseMaterial: '',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({
        ...prev,
        image: e.target.files![0],
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError(null);

    // if (!userId) { // REMOVED: userId check
    //   setFormError('User ID is missing. Please log in again.');
    //   setFormSubmitting(false);
    //   return;
    // }
    // if (!username) { // REMOVED: username check
    //   setFormError('User name is missing. Please log in again.');
    //   setFormSubmitting(false);
    //   return;
    // }

    const data = new FormData();
    // data.append('userId', userId); // REMOVED: userId is no longer appended
    data.append('username', username); // Pass username
    data.append('itemName', formData.itemName);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('category', formData.category);
    data.append('condition', formData.condition);
    data.append('pickupLocation', formData.pickupLocation);
    data.append('brand', formData.brand);
    data.append('color', formData.color);
    data.append('weight', formData.weight);
    data.append('approxWeight', formData.approxWeight);
    data.append('negotiable', String(formData.negotiable));

    if (formData.category === 'Electronics') {
      data.append('electronicsType', formData.electronicsType);
      data.append('model', formData.model);
      data.append('year', formData.year);
    } else if (formData.category === 'Clothing') {
      data.append('clothingSize', formData.clothingSize);
      data.append('dressType', formData.dressType);
      data.append('clothingMaterial', formData.clothingMaterial);
    } else if (formData.category === 'Suitcase') {
      data.append('suitcaseSize', formData.suitcaseSize);
      data.append('suitcaseMaterial', formData.suitcaseMaterial);
    }

    if (formData.image) {
      data.append('image', formData.image);
    }

    try {
      const response = await fetch('/api/submit-item', {
        method: 'POST',
        body: data,
      });

      if (!response.ok) {
        let errorMessage = 'Failed to submit resale listing';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (jsonParseError) {
          errorMessage = `Failed to submit resale listing: ${response.statusText || 'Server responded with non-JSON error.'}`;
        }
        throw new Error(errorMessage);
      }

      setFormSuccess(true);
      // Reset form after successful submission
      setFormData({
        itemName: '',
        description: '',
        price: '',
        category: '',
        condition: '',
        image: null,
        pickupLocation: '',
        brand: '',
        color: '',
        weight: '',
        approxWeight: '',
        negotiable: false,
        electronicsType: '',
        model: '',
        year: '',
        clothingSize: '',
        dressType: '',
        clothingMaterial: '',
        suitcaseSize: '',
        suitcaseMaterial: '',
      });
      
      setTimeout(() => {
        setFormSuccess(false);
        onClose(); // Close modal on success
      }, 3000);
      
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setFormSubmitting(false);
    }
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
          List Item for Resale
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Item Name */}
          <div className="text-left">
            <label htmlFor="itemName" className="block text-sm text-white/85 mb-1">
              Item Name
            </label>
            <input
              type="text"
              id="itemName"
              name="itemName"
              value={formData.itemName}
              onChange={handleInputChange}
              required
              placeholder="e.g., Vintage Leather Jacket"
              className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Item Description */}
          <div className="text-left">
            <label htmlFor="description" className="block text-sm text-white/85 mb-1">
              Item Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              // REMOVED: required
              rows={4}
              placeholder="Describe your item in detail..."
              className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none resize-y focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>

          {/* Price */}
          <div className="text-left">
            <label htmlFor="price" className="block text-sm text-white/85 mb-1">
              Price (₹)
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              required
              min="0"
              step="0.01"
              placeholder="e.g., 500.00"
              className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Negotiable */}
          <div className="text-left flex items-center">
            <input
              type="checkbox"
              id="negotiable"
              name="negotiable"
              checked={formData.negotiable}
              onChange={handleInputChange}
              className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="negotiable" className="text-sm text-white/85">
              Price is Negotiable
            </label>
          </div>

          {/* Category */}
          <div className="text-left">
            <label htmlFor="category" className="block text-sm text-white/85 mb-1">
              Category
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
              className="w-full p-3 rounded-lg bg-black/70 text-white text-base outline-none border-none appearance-none"
              style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
            >
              <option value="">-- Select Category --</option>
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
              <option value="Suitcase">Suitcase</option>
              <option value="Books">Books</option>
              <option value="Home Goods">Home Goods</option>
              <option value="Furniture">Furniture</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Conditional fields based on category */}
          {formData.category === 'Electronics' && (
            <>
              <div className="text-left">
                <label htmlFor="electronicsType" className="block text-sm text-white/85 mb-1">
                  Electronics Type
                </label>
                <input
                  type="text"
                  id="electronicsType"
                  name="electronicsType"
                  value={formData.electronicsType}
                  onChange={handleInputChange}
                  placeholder="e.g., Smartphone, Laptop"
                  className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="text-left">
                <label htmlFor="model" className="block text-sm text-white/85 mb-1">
                  Model
                </label>
                <input
                  type="text"
                  id="model"
                  name="model"
                  value={formData.model}
                  onChange={handleInputChange}
                  placeholder="e.g., iPhone 13 Pro"
                  className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="text-left">
                <label htmlFor="year" className="block text-sm text-white/85 mb-1">
                  Year
                </label>
                <input
                  type="number"
                  id="year"
                  name="year"
                  value={formData.year}
                  onChange={handleInputChange}
                  placeholder="e.g., 2021"
                  className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          {formData.category === 'Clothing' && (
            <>
              <div className="text-left">
                <label htmlFor="clothingSize" className="block text-sm text-white/85 mb-1">
                  Size
                </label>
                <input
                  type="text"
                  id="clothingSize"
                  name="clothingSize"
                  value={formData.clothingSize}
                  onChange={handleInputChange}
                  placeholder="e.g., M, L, XL"
                  className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="text-left">
                <label htmlFor="dressType" className="block text-sm text-white/85 mb-1">
                  Dress Type
                </label>
                <input
                  type="text"
                  id="dressType"
                  name="dressType"
                  value={formData.dressType}
                  onChange={handleInputChange}
                  placeholder="e.g., Casual, Formal"
                  className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="text-left">
                <label htmlFor="clothingMaterial" className="block text-sm text-white/85 mb-1">
                  Material
                </label>
                <input
                  type="text"
                  id="clothingMaterial"
                  name="clothingMaterial"
                  value={formData.clothingMaterial}
                  onChange={handleInputChange}
                  placeholder="e.g., Cotton, Silk"
                  className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          {formData.category === 'Suitcase' && (
            <>
              <div className="text-left">
                <label htmlFor="suitcaseSize" className="block text-sm text-white/85 mb-1">
                  Suitcase Size
                </label>
                <input
                  type="text"
                  id="suitcaseSize"
                  name="suitcaseSize"
                  value={formData.suitcaseSize}
                  onChange={handleInputChange}
                  placeholder="e.g., Carry-on, Medium, Large"
                  className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="text-left">
                <label htmlFor="suitcaseMaterial" className="block text-sm text-white/85 mb-1">
                  Suitcase Material
                </label>
                <input
                  type="text"
                  id="suitcaseMaterial"
                  name="suitcaseMaterial"
                  value={formData.suitcaseMaterial}
                  onChange={handleInputChange}
                  placeholder="e.g., Polycarbonate, Fabric"
                  className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          {/* Brand */}
          <div className="text-left">
            <label htmlFor="brand" className="block text-sm text-white/85 mb-1">
              Brand (Optional)
            </label>
            <input
              type="text"
              id="brand"
              name="brand"
              value={formData.brand}
              onChange={handleInputChange}
              placeholder="e.g., Nike, Samsung"
              className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Color */}
          <div className="text-left">
            <label htmlFor="color" className="block text-sm text-white/85 mb-1">
              Color (Optional)
            </label>
            <input
              type="text"
              id="color"
              name="color"
              value={formData.color}
              onChange={handleInputChange}
              placeholder="e.g., Red, Black"
              className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Weight */}
          <div className="text-left">
            <label htmlFor="weight" className="block text-sm text-white/85 mb-1">
              Weight (kg, Optional)
            </label>
            <input
              type="number"
              id="weight"
              name="weight"
              value={formData.weight}
              onChange={handleInputChange}
              min="0"
              step="0.1"
              placeholder="e.g., 2.5"
              className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Approximate Weight */}
          <div className="text-left">
            <label htmlFor="approxWeight" className="block text-sm text-white/85 mb-1">
              Approximate Weight (Optional)
            </label>
            <input
              type="text"
              id="approxWeight"
              name="approxWeight"
              value={formData.approxWeight}
              onChange={handleInputChange}
              placeholder="e.g., Light, Medium, Heavy"
              className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Condition */}
          <div className="text-left">
            <label htmlFor="condition" className="block text-sm text-white/85 mb-1">
              Condition
            </label>
            <select
              id="condition"
              name="condition"
              value={formData.condition}
              onChange={handleInputChange}
              required
              className="w-full p-3 rounded-lg bg-black/70 text-white text-base outline-none border-none appearance-none"
              style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
            >
              <option value="">-- Select Condition --</option>
              <option value="New">New</option>
              <option value="Used - Like New">Used - Like New</option>
              <option value="Used - Good">Used - Good</option>
              <option value="Used - Fair">Used - Fair</option>
            </select>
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
              placeholder="e.g., Your Address, City"
              className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Item Image */}
          <div className="text-left">
            <label htmlFor="image" className="block text-sm text-white/85 mb-1">
              Item Image (Optional)
            </label>
            <input
              type="file"
              id="image"
              name="image"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full p-3 rounded-lg bg-white/15 text-white text-base outline-none border-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600"
            />
            {formData.image && (
              <p className="text-xs text-white/70 mt-1">Selected: {formData.image.name}</p>
            )}
          </div>

          {formError && (
            <div className="p-3 bg-red-800/20 text-red-400 rounded-md text-sm">
              {formError}
            </div>
          )}

          {formSuccess && (
            <div className="p-3 bg-green-800/20 text-green-400 rounded-md text-sm">
              Your resale item has been listed successfully!
            </div>
          )}

          <button
            type="submit"
            disabled={formSubmitting}
            className={`w-full py-3 rounded-lg text-lg font-semibold transition-colors ${
              formSubmitting ? 'bg-blue-700 opacity-70 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {formSubmitting ? 'Listing...' : 'List Item'}
          </button>
        </form>
      </div>
    </div>
  );
}
