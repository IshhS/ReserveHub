"use client";

import React, { useState, useEffect } from 'react'; // MODIFIED: Added useEffect
import { X } from 'lucide-react';

// MODIFIED: Updated ResaleItem interface to match other files for consistency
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

interface PaymentModalProps {
  onClose: () => void;
  item: ResaleItem;
  onPaymentSuccess: (item: ResaleItem) => void;
}

export default function PaymentModal({ onClose, item, onPaymentSuccess }: PaymentModalProps) {
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [mockUpiTransactionId, setMockUpiTransactionId] = useState(''); // NEW: Re-added state for mock UPI confirmation

  // NEW: useEffect to load Razorpay script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleRazorpayPayment = async () => { // MODIFIED: Renamed from handlePayment to handleRazorpayPayment
    setPaymentProcessing(true);
    setPaymentError(null);

    if (!(window as any).Razorpay) {
      setPaymentError("⚠️ Razorpay SDK not loaded yet. Please wait a moment and try again.");
      setPaymentProcessing(false);
      return;
    }

    const options: any = {
      key: "rzp_test_R9xECrBw6yJk8G", // Your Razorpay Test Key ID
      amount: item.price * 100, // Amount in paise
      currency: "INR",
      name: "ReserveHub",
      description: `Purchase of ${item.itemName}`,
      image: item.imageUrl || "/images/logo.png", // Use item image or a default logo
      handler: async function (response: any) {
        // This function is called when the payment is successful
        alert("✅ Payment Successful! Payment ID: " + response.razorpay_payment_id);
        // In a real application, you would send response.razorpay_payment_id to your backend for verification
        onPaymentSuccess(item); // This line triggers the order history update in the parent component
        onClose(); // Close the modal after successful payment
      },
      prefill: {
        name: "Customer Name", // You might want to pass actual user name here
        email: "customer@example.com", // You might want to pass actual user email here
        contact: "9999999999", // You might want to pass actual user contact here
      },
      theme: {
        color: "#F59E0B", // Example theme color
      },
      modal: {
        ondismiss: function() {
          // Handle when the Razorpay modal is closed without completing payment
          setPaymentError("Payment process cancelled by user.");
          setPaymentProcessing(false);
        }
      }
    };

    try {
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Razorpay initiation error:", err);
      setPaymentError(err instanceof Error ? err.message : "An unknown error occurred while initiating payment.");
    } finally {
      setPaymentProcessing(false); // Set to false here, as handler or ondismiss will manage final state
    }
  };

  // NEW: Function to handle mock UPI payment
  const handleMockUpiPayment = async () => {
    setPaymentProcessing(true);
    setPaymentError(null);

    if (mockUpiTransactionId.toLowerCase() !== 'success123') {
      setPaymentError('Please enter the mock transaction ID "success123" to confirm payment.');
      setPaymentProcessing(false);
      return;
    }

    try {
      // Simulate a payment process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // If mock payment is successful, call the parent's success handler
      onPaymentSuccess(item);
      alert("✅ Mock UPI Payment Successful!");
      onClose();

    } catch (err) {
      console.error("Mock UPI Payment error:", err);
      setPaymentError(err instanceof Error ? err.message : "An unknown mock UPI payment error occurred.");
    } finally {
      setPaymentProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      <div className="glassmorphism p-8 rounded-xl w-full max-w-md text-white text-center relative" onClick={(e) => e.stopPropagation()}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={24} />
        </button>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">
          Complete Your Purchase
        </h2>

        <div className="mb-4 text-left">
          <p className="text-xl font-semibold">{item.itemName}</p>
          <p className="text-lg text-gray-300">Price: ₹{item.price.toFixed(2)}</p>
          {item.imageUrl && (
            <img src={item.imageUrl} alt={item.itemName} className="w-full h-48 object-cover rounded-md mt-4" />
          )}
        </div>

        {paymentError && (
          <p className="text-red-400 mb-4">{paymentError}</p>
        )}

        {/* NEW: Razorpay Payment Button */}
        <button
          onClick={handleRazorpayPayment} // MODIFIED: Call handleRazorpayPayment
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-4"
          disabled={paymentProcessing}
        >
          {paymentProcessing ? 'Initiating Razorpay...' : `Pay ₹${item.price.toFixed(2)} with Razorpay`}
        </button>

        {/* NEW: Mock UPI Payment Section */}
        <div className="bg-white/10 p-4 rounded-md mb-4 text-left">
          <p className="text-lg font-semibold mb-2">Or Pay with Mock UPI</p>
          <p className="text-gray-300">Enter the mock transaction ID to confirm payment:</p>
          
          {/* REMOVED: QR Code Placeholder */}

          <p className="text-blue-300 text-xl font-bold my-2 select-all">
            reservehub@mockupi
            <button
              onClick={() => navigator.clipboard.writeText('reservehub@mockupi')}
              className="ml-2 text-sm text-gray-400 hover:text-gray-200"
              title="Copy UPI ID"
            >
              (copy)
            </button>
          </p>
          <p className="text-gray-300 text-sm mb-3">
            (This is a mock UPI ID. In a real app, you'd use a UPI app to pay.)
          </p>
          <label htmlFor="upiTransactionId" className="block text-gray-300 text-sm font-bold mb-2">
            Enter Mock Transaction ID to confirm:
          </label>
          <input
            type="text"
            id="upiTransactionId"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-gray-200"
            value={mockUpiTransactionId}
            onChange={(e) => setMockUpiTransactionId(e.target.value)}
            disabled={paymentProcessing}
            placeholder="e.g., success123"
          />
          <button
            onClick={handleMockUpiPayment}
            className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            disabled={paymentProcessing || mockUpiTransactionId.toLowerCase() !== 'success123'}
          >
            {paymentProcessing ? 'Processing Mock UPI...' : `Confirm Mock UPI Payment`}
          </button>
        </div>

        <p className="text-sm text-gray-400 mt-4">
          (Razorpay uses test mode. Mock UPI is for demonstration only.)
        </p>
      </div>
    </div>
  );
}
