"use client";

import React, { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import Image from 'next/image';

// Re-using the ResaleItem interface from buyitems.tsx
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
  username: string;
}

interface CartModalProps {
  onClose: () => void;
  username: string; // MODIFIED: Uncommented to make username a required prop
}

export default function CartModal({ onClose, username }: CartModalProps) { // MODIFIED: Added username to destructured props
  const [cartItems, setCartItems] = useState<ResaleItem[]>([]);

  useEffect(() => {
    // Load cart items from localStorage when the modal opens
    const storedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartItems(storedCart);
  }, []);

  const handleRemoveFromCart = (itemId: string) => {
    const updatedCart = cartItems.filter(item => item._id !== itemId);
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    alert('Item removed from cart!');
  };

  const calculateTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.price, 0).toFixed(2);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      <div className="glassmorphism p-8 rounded-xl w-full max-w-2xl text-white relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={24} />
        </button>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">
          Your Shopping Cart
        </h2>

        {cartItems.length === 0 ? (
          <p className="text-gray-400 py-8">Your cart is empty.</p>
        ) : (
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div key={item._id} className="flex items-center bg-white/10 p-4 rounded-lg">
                <div className="relative w-20 h-20 mr-4 rounded-md overflow-hidden flex-shrink-0">
                  <Image
                    src={item.imageUrl || '/images/placeholder.jpg'}
                    alt={item.itemName}
                    fill
                    style={{ objectFit: 'cover' }}
                  />
                </div>
                <div className="flex-grow text-left">
                  <h3 className="text-lg font-semibold">{item.itemName}</h3>
                  <p className="text-green-400">₹{item.price.toFixed(2)}</p>
                </div>
                <button
                  onClick={() => handleRemoveFromCart(item._id)}
                  className="text-red-400 hover:text-red-500 transition-colors"
                  aria-label={`Remove ${item.itemName} from cart`}
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
            <div className="border-t border-white/20 pt-4 mt-4 flex justify-between items-center">
              <p className="text-xl font-bold">Total:</p>
              <p className="text-xl font-bold text-green-400">₹{calculateTotalPrice()}</p>
            </div>
            <button
              // This button would typically lead to a checkout process
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md transition-colors mt-4"
              onClick={() => alert('Proceeding to checkout... (Not implemented yet)')}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}