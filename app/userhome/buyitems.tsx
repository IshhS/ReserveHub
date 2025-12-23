"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import PaymentModal from './PaymentModal'; // Import the new PaymentModal
import { ShoppingCart, ClipboardList } from 'lucide-react';
import CartModal from './CartModal'; // NEW: Import CartModal
import OrdersModal from './OrdersModal'; // NEW: Import OrdersModal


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
  purchaseDate?: string;
  buyerUsername?: string;
}

interface BuyItemsModalProps {
  onClose: () => void;
  username: string;
}

export default function BuyItemsModal({ onClose, username }: BuyItemsModalProps) {
  const [resaleItems, setResaleItems] = useState<ResaleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedItemForPurchase, setSelectedItemForPurchase] = useState<ResaleItem | null>(null);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showOrdersModal, setShowOrdersModal] = useState(false);

  useEffect(() => {
    fetchResaleItems();
  }, []);

  const fetchResaleItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/resaleitems');
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch resale items.');
      }
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch resale items from API.');
      }
      setResaleItems(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (item: ResaleItem) => {
    try {
      const response = await fetch('/api/resaleitems', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item._id, itemStatus: 'available' }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update item status to available.');
      }

      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      const existingItem = cart.find((cartItem: ResaleItem) => cartItem._id === item._id);

      if (!existingItem) {
        cart.push({ ...item, itemStatus: 'available' });
        localStorage.setItem('cart', JSON.stringify(cart));
-       //alert(✅ Added "${item.itemName}" to cart! Item status updated to available.);
+       alert(`✅ Added "${item.itemName}" to cart! Item status updated to available.`);
        console.log('Current Cart:', cart);
        fetchResaleItems();
      } else {
-      // alert("${item.itemName}" is already in your cart.);
+       alert(`"${item.itemName}" is already in your cart.`);
      }
    } catch (err) {
      console.error('Error adding to cart and updating status:', err);
      alert(err instanceof Error ? err.message : 'An error occurred while adding to cart.');
    }
  };

  const handleBuyNow = (item: ResaleItem) => {
    setSelectedItemForPurchase(item);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = async (item: ResaleItem) => {
    try {
      const response = await fetch('/api/resaleitems', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item._id,
          itemStatus: 'sold',
          buyerUsername: username, // 👈 IMPORTANT
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update item status after purchase.');
      }

      const currentOrders = JSON.parse(localStorage.getItem('orders') || '[]');
      const purchasedItemWithDate = {
        ...item,
        itemStatus: 'sold',
        purchaseDate: new Date().toISOString(),
        buyerUsername: username,
      };
      currentOrders.push(purchasedItemWithDate);
      localStorage.setItem('orders', JSON.stringify(currentOrders));

      alert('🎉 Purchase successful! The item is now yours.');
      setShowPaymentModal(false);
      setSelectedItemForPurchase(null);
      fetchResaleItems();
    } catch (err) {
      console.error('Error updating item status:', err);
      alert(err instanceof Error ? err.message : 'An error occurred after payment.');
    }
  };

  const groupedItems = resaleItems.reduce((groups: { [key: string]: ResaleItem[] }, item) => {
    if (!groups[item.category]) groups[item.category] = [];
    groups[item.category].push(item);
    return groups;
  }, {});

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      <div className="glassmorphism p-8 rounded-xl w-full max-w-5xl text-white text-center relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="absolute top-3 right-3 flex space-x-2">
          <button
            className="text-white hover:text-gray-300"
            onClick={() => setShowCartModal(true)}
            aria-label="View Cart"
          >
            <ShoppingCart size={24} />
          </button>
          <button
            className="text-white hover:text-gray-300"
            onClick={() => setShowOrdersModal(true)}
            aria-label="View Orders"
          >
            <ClipboardList size={24} />
          </button>
          <button
            className="text-white text-2xl font-bold hover:text-gray-300"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </div>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">
          Buy Resale Items
        </h2>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="text-red-400 text-center py-4">{error}</div>
        ) : resaleItems.length === 0 ? (
          <p className="text-gray-400 py-8">No items currently available for sale.</p>
        ) : (
          <div>
            {Object.entries(groupedItems).map(([category, items]) => (
              <div key={category} className="mb-8">
                <h3 className="text-2xl font-bold mb-4 text-blue-300 capitalize">{category}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 text-left">
                  {items.map((item) => (
                    <div key={item._id} className="glassmorphism-card p-4 rounded-lg border border-white/20 flex flex-col">
                      <div className="relative w-full h-40 mb-4 rounded-md overflow-hidden">
                        <Image
                          src={item.imageUrl || '/images/placeholder.jpg'}
                          alt={item.itemName}
                          fill
                          style={{ objectFit: 'cover' }}
                          className="transition-transform duration-300 hover:scale-105"
                        />
                      </div>
                      <h3 className="text-xl font-semibold mb-1 truncate">{item.itemName}</h3>
                      <p className="text-green-400 text-lg font-bold mb-2">
                        ₹{item.price.toFixed(2)} {item.negotiable && <span className="text-sm text-gray-400">(Negotiable)</span>}
                      </p>
                      <p className="text-gray-400 text-sm mb-3 line-clamp-2">{item.description || 'No description provided.'}</p>

                      <div className="mt-auto flex flex-col space-y-2">
                        <button
                          onClick={() => handleBuyNow(item)}
                          className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition-colors"
                        >
                          Buy Now
                        </button>
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="w-full py-2 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-md transition-colors flex items-center justify-center gap-2"
                        >
                          <ShoppingCart size={18} /> Add to Cart
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showPaymentModal && selectedItemForPurchase && (
        <PaymentModal
          onClose={() => setShowPaymentModal(false)}
          item={selectedItemForPurchase}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
      {showCartModal && (
        <CartModal onClose={() => setShowCartModal(false)} username={username} />
      )}
      {showOrdersModal && (
        <OrdersModal onClose={() => setShowOrdersModal(false)} username={username} />
      )}
    </div>
  );
}