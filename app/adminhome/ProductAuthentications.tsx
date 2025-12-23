"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import RejectionModal from '../components/RejectionModal'; // Corrected relative path
import ApprovalModal from '../components/ApprovalModal'; // NEW: Import ApprovalModal

// NEW: Interface for user listings
interface Listing {
  _id: string;
  itemName?: string;
  category?: string;
  status: 'approved' | 'pending' | 'rejected';
  rejectionReason?: string;
  type: 'resale' | 'scrap' | 'business' | 'ngo'; // 'scrapDealer' type removed as requested
  imageUrl?: string;
  description?: string;
  createdAt: string;
  username?: string;

  // Business/NGO specific fields
  phoneNumber?: string;
  serviceArea?: string;
  productsCollected?: string[];
  quantity?: number; // Added for business offers
  unit?: string; // Added for business offers
  pickupLocation?: string; // Added for business offers
  offeredTo?: string; // NEW: Added for NGO listings to show who the item is offered to
  requesterName?: string; // NEW: Added for business listings to show who requested
}

export default function ProductAuthentications() {
  const [listings, setListings] = useState<Listing[]>([]); // Changed from pendingListings to listings
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [selectedListingType, setSelectedListingType] = useState<Listing['type'] | null>(null);
  const [activeTab, setActiveTab] = useState<"pending" | "approved" | "rejected">("pending"); // Added activeTab state
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<Listing['type'] | 'all'>('all'); // NEW: State for type filter

  // NEW: State for approval confirmation modal
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedListingForApproval, setSelectedListingForApproval] = useState<Listing | null>(null);

  // Refactored fetch function to be dynamic based on activeTab
  const fetchListings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/products/${activeTab}`); // Fetch based on activeTab
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setListings(data.listings);
    } catch (err: any) {
      console.error("Failed to fetch listings:", err);
      setError(err.message || "Failed to load listings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [activeTab]); // Re-fetch when activeTab changes

  const updateListingStatus = async (
    id: string,
    type: Listing['type'],
    status: 'approved' | 'rejected',
    rejectionReason?: string
  ) => {
    try {
      const response = await fetch('/api/admin/products/update-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, type, status, rejectionReason }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      // Refresh the list after update
      fetchListings(); // Call fetchListings to refresh
    } catch (err: any) {
      console.error("Failed to update listing status:", err);
      alert(`Error updating listing: ${err.message}`);
    }
  };

  const handleApprove = (listing: Listing) => { // Changed to accept full listing object
    setSelectedListingForApproval(listing);
    setShowApprovalModal(true);
  };

  const handleApproveConfirm = async () => { // Made async
    if (selectedListingForApproval) {
      await updateListingStatus(selectedListingForApproval._id, selectedListingForApproval.type, 'approved'); // Await the update
      setActiveTab('approved'); // This line switches to the 'approved' tab
    }
    setShowApprovalModal(false);
    setSelectedListingForApproval(null);
  };

  const handleRejectClick = (id: string, type: Listing['type']) => {
    setSelectedListingId(id);
    setSelectedListingType(type);
    setShowRejectionModal(true);
  };

  const handleRejectionSubmit = async (reason: string) => { // Made async
    if (selectedListingId && selectedListingType) {
      await updateListingStatus(selectedListingId, selectedListingType, 'rejected', reason); // Await the update
      setActiveTab('rejected'); // NEW: Switch to the 'rejected' tab
    }
    setShowRejectionModal(false);
    setSelectedListingId(null);
    setSelectedListingType(null);
  };

  // Group listings by type for separate tables
  const groupedListings = listings.reduce((acc, listing) => {
    if (!acc[listing.type]) {
      acc[listing.type] = [];
    }
    acc[listing.type].push(listing);
    return acc;
  }, {} as Record<Listing['type'], Listing[]>);

  // Define all possible listing types in a desired order
  const allListingTypes: Listing['type'][] = ['resale', 'scrap', 'business', 'ngo'];

  // Create a map that includes all types, even if they have no listings
  // This ensures all sections are rendered when 'all' filter is selected,
  // even if a type has no listings for the current activeTab.
  const allGroupedListings: Record<Listing['type'], Listing[]> = allListingTypes.reduce((acc, type) => {
    acc[type] = groupedListings[type] || [];
    return acc;
  }, {} as Record<Listing['type'], Listing[]>);


  // Filter grouped listings based on selectedTypeFilter
  // If 'all' is selected, we iterate over allGroupedListings to ensure all types are considered.
  // Otherwise, we filter to only include the selected type.
  const filteredGroupedListingsEntries = Object.entries(allGroupedListings).filter(([type, _]) =>
    selectedTypeFilter === 'all' || type === selectedTypeFilter
  );

  // Define headers for each listing type, 'scrapDealer' entry removed
  const typeHeaders: Record<Listing['type'], { key: keyof Listing | string, label: string }[]> = {
    resale: [
      { key: "username", label: "Username" },
      { key: "itemName", label: "Item Name" },
      { key: "category", label: "Category" },
      { key: "description", label: "Description" },
      { key: "imageUrl", label: "Image" },
      { key: "createdAt", label: "Listed Date" },
      { key: "status", label: "Status" },
      { key: "actions", label: "Action" },
    ],
    scrap: [
      { key: "username", label: "Username" },
      { key: "itemName", label: "Item Type" },
      { key: "category", label: "Category" },
      { key: "description", label: "Description" },
      { key: "createdAt", label: "Requested Date" },
      { key: "status", label: "Status" },
      { key: "actions", label: "Action" },
    ],
    business: [
      { key: "username", label: "Username" },
      { key: "requesterName", label: "Requested to" }, // New header for the user who made the request
      // Removed contactPerson and contactEmail
      { key: "phoneNumber", label: "Phone" },
      { key: "serviceArea", label: "Service Area" },
      { key: "itemName", label: "Item Type" }, // Display itemType from Offer
      { key: "quantity", label: "Quantity" },
      { key: "unit", label: "Unit" },
      { key: "pickupLocation", label: "Pickup Location" },
      { key: "description", label: "Description" },
      { key: "createdAt", label: "Applied Date" },
      { key: "status", label: "Status" },
      { key: "actions", label: "Action" },
    ],
    ngo: [
      { key: "username", label: "NGO Name" },
      { key: "offeredTo", label: "Offered to" }, // NEW: Replaced contactPerson and contactEmail
      { key: "phoneNumber", label: "Phone" },
      { key: "itemName", label: "Item Type" },
      { key: "description", label: "Description" },
      { key: "createdAt", label: "Offered Date" },
      { key: "status", label: "Status" },
      { key: "actions", label: "Action" },
    ],
  };

  if (loading) return <div className="text-white text-center py-8">Loading listings...</div>;
  if (error) return <div className="text-red-400 text-center py-8">{error}</div>;

  // This check should now be for the overall filtered results, not just if `listings` is empty.
  // If filteredGroupedListingsEntries is empty, it means no types match the filter,
  // or there are no listings at all and the filter is 'all'.
  const hasAnyListingsToShow = filteredGroupedListingsEntries.some(([, listingsOfType]) => listingsOfType.length > 0);

  if (!hasAnyListingsToShow && selectedTypeFilter !== 'all') {
    return <div className="text-white text-center py-8">No {selectedTypeFilter} {activeTab} listings found.</div>;
  }
  // If selectedTypeFilter is 'all' and hasAnyListingsToShow is false, it means no listings at all.
  if (!hasAnyListingsToShow && selectedTypeFilter === 'all') {
    return <div className="text-white text-center py-8">No {activeTab} listings found.</div>;
  }


  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto mt-10 mb-10 p-8 glassmorphism rounded-xl">
      <h2 className="text-4xl font-bold text-white text-center mb-8 drop-shadow-lg">Product Authentications</h2>

      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="glassmorphism rounded-lg p-1 flex">
          {["pending", "approved", "rejected"].map((tab) => (
            <button
              key={tab}
              className={`px-6 py-2 rounded-md transition ${
                activeTab === tab
                  ? tab === "pending"
                    ? "bg-blue-600 text-white"
                    : tab === "approved"
                    ? "bg-green-600 text-white"
                    : "bg-red-600 text-white"
                  : "text-gray-300 hover:text-white"
              }`}
              onClick={() => setActiveTab(tab as "pending" | "approved" | "rejected")}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* NEW: Type Filter Dropdown */}
      <div className="flex justify-center mb-8">
        <select
          value={selectedTypeFilter}
          onChange={(e) => setSelectedTypeFilter(e.target.value as Listing['type'] | 'all')}
          className="px-4 py-2 rounded-md bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Types</option>
          <option value="resale">Resale</option>
          <option value="scrap">Scrap</option>
          <option value="business">Business</option>
          <option value="ngo">NGO</option>
        </select>
      </div>

      {/* Listings Display */}
      <div className="glassmorphism p-6 rounded-xl">
          <div className="space-y-8"> {/* Increased space between tables */}
            {filteredGroupedListingsEntries.map(([type, listingsOfType]) => ( // Using filteredGroupedListingsEntries
              <div key={type} className="glassmorphism p-4 rounded-lg shadow-md">
                <h3 className="text-2xl font-bold text-gray-800 mb-4 capitalize">
                  {type} Requests
                </h3>
                {listingsOfType.length === 0 ? (
                  <div className="text-gray-600 text-center py-4">No {type} listings found for this status.</div>
                ) : (
                  <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      {/* Added sticky top-0 z-10 to make header sticky */}
                      <thead className="bg-green-700 sticky top-0 z-10">
                        <tr>
                          {typeHeaders[type as Listing['type']].map((header) => (
                            <th
                              key={header.key}
                              scope="col"
                              className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider"
                            >
                              {header.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200"> {/* Removed bg-white to allow glassmorphism on rows */}
                        {listingsOfType.map((listing) => (
                          <tr key={listing._id} className="glassmorphism text-gray-800"> {/* Added glassmorphism and text color */}
                            {typeHeaders[type as Listing['type']].map((header) => (
                              <td key={`${listing._id}-${header.key}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {header.key === "imageUrl" && listing.imageUrl && listing.imageUrl !== "N/A" ? (
                                  <Image
                                    src={listing.imageUrl}
                                    alt={listing.itemName || listing.username || "Item"}
                                    width={50}
                                    height={50}
                                    className="rounded-md"
                                  />
                                ) : header.key === "createdAt" ? (
                                  new Date(listing.createdAt).toLocaleDateString()
                                ) : header.key === "status" ? (
                                  <>
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                      listing.status === 'approved' ? 'bg-green-100 text-green-800' :
                                      listing.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-red-100 text-red-800'
                                    }`}>
                                      {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
                                    </span>
                                    {listing.status === "rejected" && listing.rejectionReason && (
                                      <p className="text-xs italic text-red-600 mt-1">
                                        Reason: {listing.rejectionReason}
                                      </p>
                                    )}
                                  </>
                                ) : header.key === "actions" && activeTab === "pending" ? (
                                  <div className="flex flex-col space-y-1">
                                    <button
                                      onClick={() => handleApprove(listing)} // Pass the full listing object
                                      className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded-md text-xs transition"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => handleRejectClick(listing._id, listing.type)}
                                      className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-md text-xs transition"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                ) : (
                                  (listing[header.key as keyof Listing] as React.ReactNode) || "N/A"
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
      </div>

      {showRejectionModal && (
        <RejectionModal
          isOpen={showRejectionModal}
          onClose={() => setShowRejectionModal(false)}
          onSubmit={handleRejectionSubmit}
        />
      )}

      {/* NEW: Approval Confirmation Modal */}
      {showApprovalModal && selectedListingForApproval && (
        <ApprovalModal
          isOpen={showApprovalModal}
          onClose={() => {
            setShowApprovalModal(false);
            setSelectedListingForApproval(null);
          }}
          onConfirm={handleApproveConfirm}
          listing={selectedListingForApproval}
          typeHeaders={typeHeaders[selectedListingForApproval.type]} // Pass relevant headers
        />
      )}
    </div>
  );
}