"use client";

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import Image from 'next/image';

// Re-using the ResaleItem interface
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

interface OrdersModalProps {
  onClose: () => void;
  username: string; // The current logged-in user's username
}

export default function OrdersModal({ onClose, username }: OrdersModalProps) {
  const [orders, setOrders] = useState<ResaleItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    // FIX: Filter orders to show only those purchased by the current user (buyerUsername)
    const userOrders = username ? storedOrders.filter((order: ResaleItem) => order.buyerUsername === username) : storedOrders;
    setOrders(userOrders);
    setLoading(false);
  }, [username]);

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
          Your Orders
        </h2>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : orders.length === 0 ? (
          <p className="text-gray-400 py-8">You haven't purchased any items yet.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((item) => (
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
                  {item.purchaseDate && (
                    <p className="text-gray-400 text-sm">Purchased on: {new Date(item.purchaseDate).toLocaleDateString()}</p>
                  )}
                  <p className="text-gray-400 text-sm">Seller: {item.username}</p>
                </div>
                {/* No remove button for orders, as they are history */}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}