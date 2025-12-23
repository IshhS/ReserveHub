import React from 'react';
import Image from 'next/image';

interface Listing {
  _id: string;
  itemName?: string;
  category?: string;
  status: 'approved' | 'pending' | 'rejected';
  dealerstatus: 'accepted' | 'pending' | 'rejected';
  rejectionReason?: string;
  type: 'resale' | 'scrap' | 'business' | 'ngo';
  imageUrl?: string;
  description?: string;
  createdAt: string;
  username?: string;
  phoneNumber?: string;
  serviceArea?: string;
  productsCollected?: string[];
  quantity?: number;
  unit?: string;
  pickupLocation?: string;
  offeredTo?: string;
  requesterName?: string;
}

interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  listing: Listing;
  typeHeaders: { key: keyof Listing | string, label: string }[];
}

const ApprovalModal: React.FC<ApprovalModalProps> = ({ isOpen, onClose, onConfirm, listing, typeHeaders }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto relative">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Confirm Approval</h2>
        <p className="text-gray-700 mb-4 text-center">Please review the details below before approving this listing.</p>

        <div className="space-y-4 mb-6">
          {typeHeaders.map((header) => {
            const value = listing[header.key as keyof Listing];
            let displayValue: React.ReactNode = "N/A";

            if (header.key === "imageUrl" && typeof value === 'string' && value && value !== "N/A") {
              displayValue = (
                <Image
                  src={value}
                  alt={listing.itemName || listing.username || "Item"}
                  width={100}
                  height={100}
                  className="rounded-md object-cover"
                />
              );
            } else if (header.key === "createdAt" && typeof value === 'string') {
              displayValue = new Date(value).toLocaleDateString();
            } else if (header.key === "status" && typeof value === 'string') {
              displayValue = (
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  value === 'approved' ? 'bg-green-100 text-green-800' :
                  value === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {value.charAt(0).toUpperCase() + value.slice(1)}
                </span>
              );
            } else if (value !== undefined && value !== null && value !== "") {
              displayValue = String(value);
            }

            // Skip 'actions' key as it's not a displayable detail
            if (header.key === "actions") {
              return null;
            }

            return (
              <div key={header.key} className="flex items-center">
                <p className="font-semibold text-gray-800 w-1/3">{header.label}:</p>
                <div className="text-gray-700 w-2/3">{displayValue}</div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
          >
            Confirm Approve
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApprovalModal;