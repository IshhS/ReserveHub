"use client"; // Add this line at the very top

import Image from 'next/image';
import { useState, useEffect } from 'react';
import ResaleForm from './resale';
import ConScrap from './ConScrap';
import ConBusiness from './ConBusiness';
import ConNGO from './ConNGO'; // NEW: Import ConNGO component
import BuyItemsModal from './buyitems'; // FIX: Import the new BuyItemsModal// NEW: Import RequestDetailsModal
import CommunityModal from '../components/CommunityModal'; // NEW: Import CommunityModal with relative path
//import ChatBidModal from './ChatBidModal'; // NEW: Re-add ChatBidModal import


// Define the Business interface
interface Business {
  id: string;
  name: string;
  contactPerson: string;
  contactEmail: string;
  phoneNumber: string;
  serviceArea: string;
  productsCollected: string[];
  description?: string;
}

// NEW: Interface for user requests - UPDATED
interface UserRequest {
  _id: string;
  itemName: string; // This might be itemType from ScrapRequest
  status: 'approved' | 'pending' | 'rejected'; // This is the overall status
  rejectionReason?: string;
  createdAt: string; // This is requestedAt from ScrapRequest
  itemCategory: 'resale' | 'scrap' | 'business' | 'ngo'; // Renamed 'type' to 'itemCategory' for clarity and alignment with model
  // Add any other fields that might come from your API and you want to display
  description?: string;
  quantity?: number;
  contactInfo?: string;
  
  // New fields for approval status and receiver information
  approvedByAdmin: boolean;
  approvedByScrapDealer?: boolean; // Optional, only for scrap
  approvedByBusiness?: boolean; // Optional, only for business
  approvedByNgo?: boolean; // Optional, only for ngo
  
  receiverName?: string; // This will hold the name of the specific dealer/business/NGO
}

export default function Page() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const images = ['/images/1img.jpg', '/images/2img.jpg', '/images/3img.jpg', '/images/4img.jpg']; // FIX: Changed '//images/2img.jpg' to '/images/2img.jpg'

  const [userName, setUserName] = useState('Guest');
  const [userRole, setUserRole] = useState('');
  const [showResaleForm, setShowResaleForm] = useState(false);
  const [showConScrapModal, setShowConScrapModal] = useState(false);
  const [showConBusinessModal, setShowConBusinessModal] = useState(false);
  const [showConNgoModal, setShowConNgoModal] = useState(false); // NEW: State for NGO modal
  const [showBuyItemsModal, setShowBuyItemsModal] = useState(false); // FIX: New state for BuyItemsModal
  const [showCommunityModal, setShowCommunityModal] = useState(false); // NEW: State for CommunityModal
  const [showChatBidModal, setShowChatBidModal] = useState(false); // NEW: Re-add state for Chat/Bid modal

  // NEW: State for Business interaction modal
  const [showBusinessInteractionModal, setShowBusinessInteractionModal] = useState(false);
  const [selectedBusinessForInteraction, setSelectedBusinessForInteraction] = useState<Business | null>(null);

  // NEW: States for user requests
  const [userRequests, setUserRequests] = useState<UserRequest[]>([]);
  const [showRequestDetailsModal, setShowRequestDetailsModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<UserRequest | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => {
    // Slideshow interval
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % images.length);
    }, 3000);

    // Retrieve user data from localStorage
   const storedUser = localStorage.getItem('user');
if (storedUser) {
  try {
    const userData = JSON.parse(storedUser);

    // 🟢 username na ho to email se fallback
    const userIdentifier = userData.username || userData.email || userData.name;
    if (userIdentifier) {
      setUserName(userIdentifier);
    }

    if (userData.role) {
      setUserRole(userData.role);
    }
  } catch (error) {
    console.error("Failed to parse user data from localStorage:", error);
    localStorage.removeItem('user');
  }
}


    // NEW: Fetch user requests logic
    fetchUserRequests();

    return () => clearInterval(interval);
  }, [userName, images.length]); // Dependency on userName might need to be userId if you switch to that

  // NEW: Function to fetch user requests
  const fetchUserRequests = async () => {
    // In a real application, you would fetch this from your backend API
    // For now, we'll use mock data
    const mockRequests: UserRequest[] = [
      {
        _id: 'req1',
        itemName: 'Old Books',
        itemCategory: 'scrap',
        status: 'pending',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
        description: 'Collection of old textbooks and novels.',
        quantity: 10,
        contactInfo: 'user@example.com',
        approvedByAdmin: true,
        approvedByScrapDealer: false,
        receiverName: 'EcoRecycle Dealers',
      },
      {
        _id: 'req2',
        itemName: 'Used Laptop',
        itemCategory: 'resale',
        status: 'approved',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 days ago
        description: 'Working condition, minor scratches.',
        approvedByAdmin: true,
      },
      {
        _id: 'req3',
        itemName: 'Plastic Bottles',
        itemCategory: 'business',
        status: 'rejected',
        rejectionReason: 'Not accepting this type of plastic currently.',
        createdAt: new Date(Date.now() - 86400000 * 1).toISOString(), // 1 day ago
        quantity: 50,
        approvedByAdmin: true,
        approvedByBusiness: false,
        receiverName: 'Plastic Solutions Inc.',
      },
      {
        _id: 'req4',
        itemName: 'Winter Clothes',
        itemCategory: 'ngo',
        status: 'pending',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), // 3 days ago
        description: 'Gently used jackets and sweaters.',
        approvedByAdmin: false,
      },
      {
        _id: 'req5',
        itemName: 'Old Newspaper',
        itemCategory: 'scrap',
        status: 'approved',
        createdAt: new Date(Date.now() - 86400000 * 7).toISOString(), // 7 days ago
        quantity: 20,
        approvedByAdmin: true,
        approvedByScrapDealer: true,
        receiverName: 'Green Waste Management',
      },
    ];
    setUserRequests(mockRequests);
  };

  // Control modal visibility
  const openResaleForm = () => setShowResaleForm(true);
  const closeResaleForm = () => setShowResaleForm(false);

  const openConScrapModal = () => setShowConScrapModal(true);
  const closeConScrapModal = () => setShowConScrapModal(false);

  const openConBusinessModal = () => {
    setShowConBusinessModal(true);
    setSelectedBusinessForInteraction(null);
  };
  const closeConBusinessModal = () => setShowConBusinessModal(false);

  const openConNgoModal = () => setShowConNgoModal(true);
  const closeConNgoModal = () => setShowConNgoModal(false);

  const openBusinessInteractionModal = (business: Business) => {
    setSelectedBusinessForInteraction(business);
    setShowBusinessInteractionModal(true);
  };
  const closeBusinessInteractionModal = () => {
    setShowBusinessInteractionModal(false);
    setSelectedBusinessForInteraction(null);
  };

  const openBuyItemsModal = () => setShowBuyItemsModal(true); // FIX: New handler for BuyItemsModal
  const closeBuyItemsModal = () => setShowBuyItemsModal(false); // FIX: New handler for BuyItemsModal

  // NEW: Functions for Request Details Modal
  const openRequestDetailsModal = (request: UserRequest) => {
    setSelectedRequest(request);
    setShowRequestDetailsModal(true);
  };
  const closeRequestDetailsModal = () => {
    setShowRequestDetailsModal(false);
    setSelectedRequest(null);
  };

  const openCommunityModal = () => setShowCommunityModal(true); // NEW: Function to open CommunityModal
  const closeCommunityModal = () => setShowCommunityModal(false); // NEW: Function to close CommunityModal

  // REMOVED: Functions for Chat/Bid Modal
  // REMOVED: const openChatBidModal = () => setShowChatBidModal(true);
  // REMOVED: const closeChatBidModal = () => setShowChatBidModal(false);

  // NEW: Helper functions for rendering approval status and receiver info
  const getApprovalStatus = (req: UserRequest) => {
    if (req.status === 'rejected') return 'Rejected';
    if (req.status === 'approved') return 'Approved';
    if (req.approvedByAdmin && (req.approvedByScrapDealer || req.approvedByBusiness || req.approvedByNgo)) return 'Approved';
    if (req.approvedByAdmin) return 'Admin Approved, Awaiting Receiver';
    return 'Pending Admin Approval';
  };

  const getReceiverApproval = (req: UserRequest) => {
    if (req.itemCategory === 'scrap' && req.approvedByScrapDealer) return 'Approved by Scrap Dealer';
    if (req.itemCategory === 'business' && req.approvedByBusiness) return 'Approved by Business';
    if (req.itemCategory === 'ngo' && req.approvedByNgo) return 'Approved by NGO';
    return 'Awaiting Receiver Approval';
  };

  const getReceiverLabel = (req: UserRequest) => {
    if (req.itemCategory === 'scrap') return 'Scrap Dealer';
    if (req.itemCategory === 'business') return 'Business';
    if (req.itemCategory === 'ngo') return 'NGO';
    return 'Receiver';
  };

  // NEW: Filter requests by tab
  const filteredRequests = userRequests.filter(request => {
    if (activeTab === 'all') return true;
    return request.status === activeTab;
  });

  return (
    <>
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glassmorphism pt-4 pb-3 px-4 flex items-center">
        <div className="text-white text-2xl font-bold">ReserveHub</div>
        <nav className="flex-grow flex justify-between items-center text-white">
          <div></div>
          <div className="flex space-x-8 text-base font-semibold">
            <a href="#" className="hover:text-gray-300">Home</a>
            <a href="#" className="hover:text-gray-300">Menu</a>
            <a href="#" className="hover:text-gray-300">Services</a>
            <a href="#" className="hover:text-gray-300">Community</a>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-800 font-bold">
              {userName.charAt(0)}
            </div>
            <span className="text-white font-semibold">{userName}</span>
          </div>
        </nav>
      </header>

      {/* Page Content - This div now only contains the background and main sections */}
      <div
        className={`relative min-h-screen w-full bg-cover bg-center flex flex-col items-center justify-center p-8 pt-21 ${showResaleForm || showConScrapModal || showConBusinessModal || showBusinessInteractionModal || showConNgoModal || showBuyItemsModal || showRequestDetailsModal || showCommunityModal ? 'blur-sm' : ''}`}
        style={{ backgroundImage: "url('/images/Leaf.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/50 z-0"></div>

        {/* Slideshow */}
        <main className="relative z-10 flex flex-col items-center justify-center text-white text-center mt-2 mb-2">
          <div className="glassmorphism w-full max-w-4xl p-4 rounded-xl">
            <div className="flex justify-between items-center">
              <div className="flex space-x-4">
                {images.map((img, index) => (
                  <div
                    key={index}
                    className={`relative h-40 w-48 overflow-hidden rounded-lg border-2 ${currentSlide === index ? 'border-white' : 'border-gray-500'}`}
                    onClick={() => setCurrentSlide(index)}
                  >
                    <Image
                      src={img}
                      alt={`Slide ${index + 1}`}
                      fill
                      style={{ objectFit: 'cover' }}
                      className={`transition-opacity duration-300 ${currentSlide === index ? 'opacity-100' : 'opacity-70'}`}
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-col space-y-2">
                {images.map((_, index) => (
                  <button
                    key={index}
                    className={`w-3 h-3 rounded-full ${currentSlide === index ? 'bg-white' : 'bg-gray-500'}`}
                    onClick={() => setCurrentSlide(index)}
                  />
                ))}
              </div>
            </div>
          </div>
        </main>

        {/* ✅ User Dashboard (only once now) */}
        <section className="relative z-10 w-full max-w-6xl mx-auto mt-10 mb-10 p-8">
          <h2 className="text-4xl font-bold text-white text-center mb-12 drop-shadow-lg">User Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition" onClick={openResaleForm}>
              <div className="text-5xl mb-4">🛍</div>
              <h3 className="text-2xl font-semibold text-white mb-2">Resale</h3>
              <p className="text-gray-200">Sell your pre-loved items.</p>
            </div>
            <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition" onClick={openBuyItemsModal}> {/* FIX: Added onClick to open BuyItemsModal */}
              <div className="text-5xl text-white-400 mb-4">🛒</div>
              <h3 className="text-2xl font-semibold text-white mb-2">Buy</h3>
              <p className="text-gray-200">Discover great deals.</p>
            </div>
            <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition" onClick={openConBusinessModal}>
              <div className="text-5xl mb-4">🏢</div>
              <h3 className="text-2xl font-semibold text-white mb-2">Connect to Business</h3>
              <p className="text-gray-200">Partner with businesses.</p>
            </div>
            <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition" onClick={openConScrapModal}>
              <div className="text-2xl font-bold text-green-400 mb-2">♻ Scrapdealer</div>
              <p className="text-sm text-gray-200">Recycle responsibly.</p>
            </div>
            <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition" onClick={openConNgoModal}> {/* MODIFIED: onClick handler */}
              <div className="text-5xl mb-4">❤️</div>
              <h3 className="text-2xl font-bold mb-2">Donate to NGO</h3>
              <p className="text-gray-200">Support charities.</p>
            </div>
            <div
              className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition"
              onClick={openCommunityModal} // ADDED: onClick handler to open CommunityModal
            >
              <div className="text-5xl mb-4">🤝</div>
              <h3 className="text-2xl font-bold text-white mb-2">Community</h3>
              <p className="text-gray-200">Build connections.</p>
            </div>
            {/* REMOVED: Chat/Bid Section Card */}
            {/* REMOVED: <div
              className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition"
              onClick={openChatBidModal} // ADDED: onClick handler for Chat/Bid
            >
              <div className="text-5xl mb-4">💬</div>
              <h3 className="text-2xl font-bold text-white mb-2">Chat / Bid</h3>
              <p className="text-gray-200">Communicate with sellers/buyers.</p>
            </div> */}
          </div>
        </section>

        {/* REMOVED: My Request Status Section */}
      </div> {/* End of main content div */}

      {/* Modals - Rendered outside the blurred content div */}
      {showResaleForm && <ResaleForm onClose={closeResaleForm} username={userName} />}
      {showConScrapModal && <ConScrap onClose={closeConScrapModal} username={userName} />}
      {showConBusinessModal && <ConBusiness onClose={closeConBusinessModal} onSelectBusiness={openBusinessInteractionModal} />}
      {showBusinessInteractionModal && selectedBusinessForInteraction && (
        <BusinessInteractionModal
          onClose={closeBusinessInteractionModal}
          business={selectedBusinessForInteraction}
          username={userName}
        />
      )}
      {showConNgoModal && <ConNGO onClose={closeConNgoModal} username={userName} />}
      {showBuyItemsModal && <BuyItemsModal onClose={closeBuyItemsModal} username={userName} />} {/* FIX: Render BuyItemsModal */}

      {/* NEW: Request Details Modal */}
      {showRequestDetailsModal && selectedRequest && (
        <RequestDetailsModal
          onClose={closeRequestDetailsModal}
          request={selectedRequest}
        />
      )}
      {showCommunityModal && <CommunityModal onClose={closeCommunityModal} username={userName} />} {/* NEW: Render CommunityModal */}

      {/* REMOVED: Render ChatBidModal */}
      {showChatBidModal && <ChatBidModal onClose={closeChatBidModal} username={userName} />}
    </>
  );
}

// REMOVED: RequestCard Component
// REMOVED: BusinessInteractionModal (if not used elsewhere)
interface BusinessInteractionModalProps {
  onClose: () => void;
  business: Business;
  username: string;
}

const BusinessInteractionModal: React.FC<BusinessInteractionModalProps> = ({ onClose, business, username }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
    <div className="glassmorphism p-8 rounded-xl w-full max-w-md text-white text-center relative" onClick={(e) => e.stopPropagation()}>
      <button className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300" onClick={onClose}>
        &times;
      </button>
      <h2 className="text-2xl font-bold mb-4">Interact with {business.name}</h2>
      <p>Details for interacting with {business.name} will go here.</p>
      <p>User: {username}</p>
    </div>
  </div>
);