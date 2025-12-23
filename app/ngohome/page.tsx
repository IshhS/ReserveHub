"use client";

import Image from 'next/image';
import { useState, useEffect } from 'react';
import NgoRequestsModal from './NgoRequestsModal'; // FIX: Import NgoRequestsModal
import CommunityModal from '../components/CommunityModal'; // NEW: Import CommunityModal


// REMOVED: Define the Business interface
// REMOVED: interface Business { ... }

// Interface for user requests - UPDATED (kept for potential future use)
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
  const [ngoUsername, setNgoUsername] = useState(''); // FIX: Changed userId to ngoUsername
  const [showConNgoModal, setShowConNgoModal] = useState(false);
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
        if (userData.username) setNgoUsername(userData.username); // FIX: Store username in ngoUsername
      } catch (error) {
        console.error("Failed to parse user data from localStorage:", error);
        localStorage.removeItem('user');
      }
    }

    return () => clearInterval(interval);
  }, [images.length]); // Removed userName from dependency array as it's not used for fetching here

  const openConNgoModal = () => setShowConNgoModal(true);
  const closeConNgoModal = () => setShowConNgoModal(false);

  const openCommunityModal = () => setShowCommunityModal(true); // NEW: Function to open CommunityModal
  const closeCommunityModal = () => setShowCommunityModal(false); // NEW: Function to close CommunityModal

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
        className={`relative min-h-screen w-full bg-cover bg-center flex flex-col items-center justify-center p-8 pt-21 ${showConNgoModal || showCommunityModal ? 'blur-sm' : ''}`} 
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

        {/* ✅ NGO Dashboard */}
        <section className="relative z-10 w-full max-w-4xl mx-auto mt-10 mb-10 p-8">
          <h2 className="text-4xl font-bold text-white text-center mb-12 drop-shadow-lg">NGO Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8"> {/* Adjusted grid for two cards */}
            <div
              className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition"
              onClick={openConNgoModal}
              // FIX: Disable the button if ngoUsername is not available
              style={{ pointerEvents: ngoUsername ? 'auto' : 'none', opacity: ngoUsername ? 1 : 0.5 }}
            >
              <div className="text-5xl mb-4">🤲</div> {/* Changed emoji for Donation Request */}
              <h3 className="text-2xl font-bold mb-2">Donation Request</h3> {/* Changed text */}
              <p className="text-gray-200">Request donations for your cause.</p>
            </div>
            <div
              className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition"
              onClick={openCommunityModal} // NEW: Add onClick to open CommunityModal
            >
              <div className="text-5xl mb-4">🤝</div>
              <h3 className="text-2xl font-bold text-white mb-2">Community</h3>
              <p className="text-gray-200">Connect with your supporters.</p>
            </div>
          </div>
        </section>
      </div> {/* End of main content div */}

      {/* Modals - Rendered outside the blurred content div */}
      {showConNgoModal && <NgoRequestsModal onClose={closeConNgoModal} username={ngoUsername} />} {/* FIX: Pass ngoUsername as username */}
      {showCommunityModal && <CommunityModal onClose={closeCommunityModal} username={userName} />} {/* NEW: Render CommunityModal */}

      {/* REMOVED: Request Details Modal */}
    </>
  );
}

// REMOVED: BusinessInteractionModal component definition
// REMOVED: interface BusinessInteractionModalProps { ... }
// REMOVED: const BusinessInteractionModal: React.FC<BusinessInteractionModalProps> = ({ onClose, business, username }) => ( ... );

