"use client";

import React from 'react';
import Image from 'next/image';
import { X, ShoppingCart } from 'lucide-react';

interface ResaleItem {
  _id: string;
  itemName: string;
  category: string;
  price: number;
  negotiable: boolean;
  condition: string;
  pickupLocation: string;
  brand?: string;
  color?: string;
  weight?: number;
  approxWeight?: string;
  electronicsType?: string;
  model?: string;
  year?: number;
  clothingSize?: string;
  dressType?: string;
  clothingMaterial?: string;
  suitcaseSize?: string;
  suitcaseMaterial?: string;
  status: 'pending' | 'approved' | 'rejected';
  itemStatus: 'available' | 'pending' | 'sold';
  rejectionReason?: string;
  imageUrl?: string;
  description?: string;
  createdAt: string;
  username: string; // This is the seller's username
  purchaseDate?: string; // NEW: To store when the item was purchased
  buyerUsername?: string; // NEW: To store the username of the buyer
}

interface ItemDetailsModalProps {
  onClose: () => void;
  item: ResaleItem;
  onBuyNow: (item: ResaleItem) => void;
  onAddToCart: (item: ResaleItem) => void;
  isInCart: boolean; // To know if the item is already in the user's cart
}

export default function ItemDetailsModal({ onClose, item, onBuyNow, onAddToCart, isInCart }: ItemDetailsModalProps) {
  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div className="glassmorphism p-8 rounded-xl w-full max-w-2xl text-white relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={24} />
        </button>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">
          {item.itemName}
        </h2>

        <div className="flex flex-col md:flex-row gap-6">
          <div className="relative w-full md:w-1/2 h-64 rounded-md overflow-hidden flex-shrink-0">
            <Image
              src={item.imageUrl || '/images/placeholder.jpg'}
              alt={item.itemName}
              fill
              style={{ objectFit: 'cover' }}
              className="transition-transform duration-300 hover:scale-105"
            />
          </div>
          <div className="flex-grow text-left">
            <p className="text-green-400 text-2xl font-bold mb-2">
              ₹{item.price.toFixed(2)} {item.negotiable && <span className="text-sm text-gray-400">(Negotiable)</span>}
            </p>
            <p className="text-gray-300 mb-2"><strong>Category:</strong> {item.category}</p>
            <p className="text-gray-300 mb-2"><strong>Condition:</strong> {item.condition}</p>
            <p className="text-gray-300 mb-2"><strong>Pickup Location:</strong> {item.pickupLocation}</p>
            {item.brand && <p className="text-gray-300 mb-2"><strong>Brand:</strong> {item.brand}</p>}
            {item.color && <p className="text-gray-300 mb-2"><strong>Color:</strong> {item.color}</p>}
            {item.weight && <p className="text-gray-300 mb-2"><strong>Weight:</strong> {item.weight} kg</p>}
            {item.approxWeight && <p className="text-gray-300 mb-2"><strong>Approx. Weight:</strong> {item.approxWeight}</p>}
            {item.electronicsType && <p className="text-gray-300 mb-2"><strong>Electronics Type:</strong> {item.electronicsType}</p>}
            {item.model && <p className="text-gray-300 mb-2"><strong>Model:</strong> {item.model}</p>}
            {item.year && <p className="text-gray-300 mb-2"><strong>Year:</strong> {item.year}</p>}
            {item.clothingSize && <p className="text-gray-300 mb-2"><strong>Size:</strong> {item.clothingSize}</p>}
            {item.dressType && <p className="text-gray-300 mb-2"><strong>Dress Type:</strong> {item.dressType}</p>}
            {item.clothingMaterial && <p className="text-gray-300 mb-2"><strong>Material:</strong> {item.clothingMaterial}</p>}
            {item.suitcaseSize && <p className="text-gray-300 mb-2"><strong>Suitcase Size:</strong> {item.suitcaseSize}</p>}
            {item.suitcaseMaterial && <p className="text-gray-300 mb-2"><strong>Suitcase Material:</strong> {item.suitcaseMaterial}</p>}
            <p className="text-gray-200 mt-4"><strong>Description:</strong> {item.description || 'No description provided.'}</p>

            <div className="mt-6 flex flex-col space-y-2">
              {isInCart ? (
                <button
                  className="w-full py-3 bg-yellow-600 text-white font-semibold rounded-md cursor-not-allowed flex items-center justify-center gap-2"
                  disabled
                >
                  <ShoppingCart size={20} /> In Your Cart
                </button>
              ) : (
                <>
                  <button
                    onClick={() => { onBuyNow(item); onClose(); }} // Close details modal after initiating buy
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition-colors"
                  >
                    Buy Now
                  </button>
                  <button
                    onClick={() => { onAddToCart(item); onClose(); }} // Close details modal after adding to cart
                    className="w-full py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-md transition-colors flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={20} /> Add to Cart
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}