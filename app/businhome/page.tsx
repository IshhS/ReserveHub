"use client";

import Image from 'next/image';
import { useState, useEffect } from 'react';
//import ConBusiness from './ConBusiness'; // Re-import ConBusiness for "Offer Request"
import ConnectToBusiness from './ConnectToBusiness'; // New component for "Connect to Business"
import BusinessOffersModal from './BusinessOffersModal'; // FIX: Import the new BusinessOffersModal
import CommunityModal from '../components/CommunityModal'; // NEW: Import CommunityModal with relative path

// REMOVED: Define the Business interface (now defined within ConnectToBusiness.tsx)
// REMOVED: interface Business { ... }

// Interface for user requests - kept for potential future use
interface UserRequest {
  _id: string;
  itemName: string;
  status: 'approved' | 'pending' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  itemCategory: 'resale' | 'scrap' | 'business' | 'ngo';
  description?: string;
  quantity?: number;
  contactInfo?: string;

  approvedByAdmin: boolean;
  approvedByScrapDealer?: boolean;
  approvedByBusiness?: boolean;
  approvedByNgo?: boolean;

  receiverName?: string;
}

export default function Page() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const images = ['/images/1img.jpg', '/images/2img.jpg', '/images/3img.jpg', '/images/4img.jpg'];

  const [userName, setUserName] = useState('Guest');
  const [userRole, setUserRole] = useState('');

  // State variables for business-specific modals
  const [showConBusinessModal, setShowConBusinessModal] = useState(false); // This was for "Offer Request" previously, now it will be for BusinessOffersModal
  const [showChatModal, setShowChatModal] = useState(false);
  const [showConnectToBusinessModal, setShowConnectToBusinessModal] = useState(false);
  const [showBusinessOffersModal, setShowBusinessOffersModal] = useState(false); // FIX: New state for BusinessOffersModal
  const [showCommunityModal, setShowCommunityModal] = useState(false); // NEW: State for CommunityModal

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % images.length);
    }, 3000);

    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        if (userData.username) setUserName(userData.username);
        if (userData.role) setUserRole(userData.role);
      } catch (error) {
        console.error("Failed to parse user data from localStorage:", error);
        localStorage.removeItem('user');
      }
    }

    return () => clearInterval(interval);
  }, [images.length]);

  // Handlers for business-specific modals
  const openConBusinessModal = () => setShowConBusinessModal(true); // This handler will now open BusinessOffersModal
  const closeConBusinessModal = () => setShowConBusinessModal(false); // This handler will now close BusinessOffersModal

  const openChatModal = () => setShowChatModal(true);
  const closeChatModal = () => setShowChatModal(false);

  const openConnectToBusinessModal = () => setShowConnectToBusinessModal(true);
  const closeConnectToBusinessModal = () => setShowConnectToBusinessModal(false);

  const openBusinessOffersModal = () => setShowBusinessOffersModal(true); // FIX: New handler for BusinessOffersModal
  const closeBusinessOffersModal = () => setShowBusinessOffersModal(false); // FIX: New handler for BusinessOffersModal

  const openCommunityModal = () => setShowCommunityModal(true); // NEW: Function to open CommunityModal
  const closeCommunityModal = () => setShowCommunityModal(false); // NEW: Function to close CommunityModal

  // Determine if any modal is open to apply blur effect
  const isAnyModalOpen = showConBusinessModal || showChatModal || showConnectToBusinessModal || showBusinessOffersModal || showCommunityModal; // MODIFIED: Include new modal state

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
        className={`relative min-h-screen w-full bg-cover bg-center flex flex-col items-center justify-center p-8 pt-21 ${isAnyModalOpen ? 'blur-sm' : ''}`}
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

        {/* ✅ Business Dashboard */}
        <section className="relative z-10 w-full max-w-4xl mx-auto mt-10 mb-10 p-8">
          <h2 className="text-4xl font-bold text-white text-center mb-12 drop-shadow-lg">Business Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8"> {/* Adjusted grid for four cards */}
            {/* Offer Request Card */}
            <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition" onClick={openBusinessOffersModal}> {/* FIX: Changed onClick to openBusinessOffersModal */}
              <div className="text-5xl mb-4">📦</div>
              <h3 className="text-2xl font-bold mb-2">Your Offers</h3> {/* FIX: Changed text to "Your Offers" */}
              <p className="text-gray-200">View and manage offers you've made.</p> {/* FIX: Updated description */}
            </div>

            {/* Connect to Business Card */}
            <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition" onClick={openConnectToBusinessModal}>
              <div className="text-5xl mb-4">🏢</div>
              <h3 className="text-2xl font-bold text-white mb-2">Connect to Business</h3>
              <p className="text-gray-200">Find and collaborate with other businesses.</p>
            </div>

            {/* Community Card */}
            <div
              className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition"
              onClick={openCommunityModal} // NEW: Add onClick handler for CommunityModal
            >
              <div className="text-5xl mb-4">🤝</div>
              <h3 className="text-2xl font-bold text-white mb-2">Community</h3>
              <p className="text-gray-200">Engage with the ReserveHub community.</p>
            </div>
          </div>
        </section>
      </div> {/* End of main content div */}

      {/* Modals - Rendered outside the blurred content div */}
     {/*showConBusinessModal && <ConBusiness onClose={closeConBusinessModal} username={userName} */}
      {showBusinessOffersModal && <BusinessOffersModal onClose={closeBusinessOffersModal} username={userName} />} {/* FIX: Render BusinessOffersModal */}
      {showChatModal && <ChatModal onClose={closeChatModal} username={userName} />}
      {showConnectToBusinessModal && <ConnectToBusiness onClose={closeConnectToBusinessModal} username={userName} />}
      {showCommunityModal && <CommunityModal onClose={closeCommunityModal} username={userName} />} {/* NEW: Render CommunityModal */}
    </>
  );
}

// Placeholder ChatModal component
interface ChatModalProps {
  onClose: () => void;
  username: string;
}

const ChatModal: React.FC<ChatModalProps> = ({ onClose, username }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
    <div className="glassmorphism p-8 rounded-xl w-full max-w-md text-white text-center relative" onClick={(e) => e.stopPropagation()}>
      <button className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300" onClick={onClose}>
        &times;
      </button>
      <h2 className="text-2xl font-bold mb-4">Chat with Others</h2>
      <p>Chat functionality for {username} will be implemented here.</p>
      <p className="text-sm text-gray-400 mt-4">This is a placeholder modal.</p>
    </div>
  </div>
);

// REMOVED: Placeholder ConnectToBusinessModal component
// REMOVED: interface ConnectToBusinessModalProps { ... }
// REMOVED: const ConnectToBusinessModal: React.FC<ConnectToBusinessModalProps> = ({ onClose, username }) => ( ... );

