"use client"; // Add this line at the very top

import Image from 'next/image';
import { useState, useEffect } from 'react';
// No need for Link, useRouter, SignupModal, LoginModal, ForgotModal in UserHome
import ConBusiness from './ConnectToBusiness';
import ScrapRequestsModal from './ScrapRequestsModal'; // NEW: Import ScrapRequestsModal
import CommunityModal from '../components/CommunityModal'; // NEW: Import CommunityModal

export default function Page() { // Renamed from UserHome to Page
  const [currentSlide, setCurrentSlide] = useState(0);
  const images = ['/images/1img.jpg', '/images/2img.jpg', '/images/3img.jpg', '/images/4img.jpg'];

  // Placeholder for user data - in a real app, this would come from authentication context or API
  const [userName, setUserName] = useState('Guest'); // Default to 'Guest' or empty string
  const [userRole, setUserRole] = useState(''); // Initialize userRole state

  // State for ConBusiness modal
  const [showConBusinessModal, setShowConBusinessModal] = useState(false);
  // NEW: State for ScrapRequestsModal
  const [showScrapRequestsModal, setShowScrapRequestsModal] = useState(false);
  const [showCommunityModal, setShowCommunityModal] = useState(false); // NEW: State for CommunityModal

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
        if (userData.username) {
          setUserName(userData.username);
        }
        if (userData.role) {
          setUserRole(userData.role);
        }
      } catch (error) {
        console.error("Failed to parse user data from localStorage:", error);
        // Optionally clear malformed data
        localStorage.removeItem('user');
      }
    }

    return () => clearInterval(interval);
  }, []); // Empty dependency array means this effect runs once on mount

  // Functions to control ConBusiness modal visibility
  const openConBusinessModal = () => setShowConBusinessModal(true);
  const closeConBusinessModal = () => setShowConBusinessModal(false);

  // NEW: Functions to control ScrapRequestsModal visibility
  const openScrapRequestsModal = () => setShowScrapRequestsModal(true);
  const closeScrapRequestsModal = () => setShowScrapRequestsModal(false);

  const openCommunityModal = () => setShowCommunityModal(true); // NEW: Function to open CommunityModal
  const closeCommunityModal = () => setShowCommunityModal(false); // NEW: Function to close CommunityModal

  return (
    <>
      {/* Fixed Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glassmorphism pt-4 pb-3 px-4 flex items-center">
        {/* Glass Theme Tile Bar: ReserveHub (moved to left) */}
        <div className="text-white text-2xl font-bold">
          ReserveHub
        </div>

        {/* Navigation Bar (moved to center) */}
        <nav className="flex-grow flex justify-between items-center text-white">
          {/* Empty div to push content to center and right */}
          <div></div>
          <div className="flex space-x-8 text-base font-semibold">
            <a href="#" className="hover:text-gray-300">Home</a>
            <a href="#" className="hover:text-gray-300">Menu</a>
            <a href="#" className="hover:text-gray-300">Services</a>
            <a href="#" className="hover:text-gray-300">Community</a>
          </div>
          {/* Profile Icon and User Name */}
          <div className="flex items-center space-x-3">
            {/* Placeholder for a profile icon */}
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-800 font-bold">
              {userName.charAt(0)} {/* Display first letter of username */}
            </div>
            <span className="text-white font-semibold">{userName}</span>
          </div>
        </nav>
      </header>

      {/* Main content container */}
      <div
        className={`relative min-h-screen w-full bg-cover bg-center flex flex-col items-center justify-center p-8 pt-21 ${showConBusinessModal || showScrapRequestsModal || showCommunityModal ? 'blur-sm' : ''}`} 
        style={{ backgroundImage: "url('/images/Leaf.jpg')" }} // Changed from mainimg.jpg to Leaf.jpg
      >
        {/* Background Overlay for Darkening */}
        <div className="absolute inset-0 bg-black/50 z-0"></div>

        {/* Main Content */}
        <main className="relative z-10 flex flex-col items-center justify-center text-white text-center mt-10 mb-10">
          {/* Removed: Main title and description */}
          {/* <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight drop-shadow-lg">
            Reserve Your Future
            <br />
            <span className="text-5xl md:text-7xl lg:text-8xl">Resale, Purchase, Donate</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl drop-shadow-md mb-8">
            Discover, acquire, and give back. ReserveHub is your platform for seamless transactions and meaningful contributions within your community.
          </p> */}
          
          {/* Slideshow Component */}
          <div className="glassmorphism w-full max-w-4xl p-4 rounded-xl">
            <div className="flex justify-between items-center">
              {/* Vertical Image Frame */}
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
              
              {/* Navigation Dots */}
              <div className="flex flex-col space-y-2">
                {images.map((_, index) => (
                  <button 
                    key={index}
                    className={`w-3 h-3 rounded-full ${currentSlide === index ? 'bg-white' : 'bg-gray-500'}`}
                    onClick={() => setCurrentSlide(index)}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
            </div>
            
            {/* Current Slide Controls */}
            <div className="flex justify-center mt-4 space-x-4">
              <button 
                className="text-white hover:text-gray-300"
                onClick={() => setCurrentSlide((prev) => (prev - 1 + images.length) % images.length)}
                aria-label="Previous slide"
              >
                &#10094;
              </button>
              <div className="flex space-x-2">
                {images.map((_, index) => (
                  <span 
                    key={index} 
                    className={`w-2 h-2 rounded-full ${currentSlide === index ? 'bg-white' : 'bg-gray-500'}`}
                  />
                ))}
              </div>
              <button 
                className="text-white hover:text-gray-300"
                onClick={() => setCurrentSlide((prev) => (prev + 1) % images.length)}
                aria-label="Next slide"
              >
                &#10095;
              </button>
            </div>
          </div>
        </main>

        {/* New Scrap Dealer Dashboard Section */}
        <section className="relative z-10 w-full max-w-6xl mx-auto mt-16 mb-16 p-8">
          <h2 className="text-4xl font-bold text-white text-center mb-12 drop-shadow-lg">Scrap Dealer Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8"> {/* Three columns for three cards */}
            {/* Card 1: Scrap Request */}
            <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer"
                 style={{ backgroundColor: 'rgba(34, 211, 238, 0.3)' }}
                 onClick={openScrapRequestsModal} // NEW: Add onClick handler to open ScrapRequestsModal
            >
              <div className="text-5xl mb-4">🗑️</div> {/* Icon for Scrap Request */}
              <h3 className="text-2xl font-semibold text-white mb-2">Scrap Request</h3>
              <p className="text-gray-200">View and manage incoming scrap material requests.</p>
            </div>

            {/* Card 2: Community */}
            <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer"
                 style={{ backgroundColor: 'rgba(34, 211, 238, 0.3)' }}
                 onClick={openCommunityModal} // NEW: Add onClick handler for CommunityModal
            >
              <div className="text-5xl mb-4">🤝</div> {/* Icon for Community */}
              <h3 className="text-2xl font-semibold text-white mb-2">Community</h3>
              <p className="text-gray-200">Connect with other scrap dealers and share insights.</p>
            </div>

            {/* NEW Card 4: Connect to Business */}
            <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer"
                 style={{ backgroundColor: 'rgba(34, 211, 238, 0.3)' }}
                 onClick={openConBusinessModal} // Add onClick handler
            >
              <div className="text-5xl mb-4">🏢</div> {/* Icon for Business */}
              <h3 className="text-2xl font-semibold text-white mb-2">Connect to Business</h3>
              <p className="text-gray-200">Partner with businesses for larger scrap deals.</p>
            </div>
          </div>
        </section>

        {/* Removed: Bottom Left Card */}
        {/* <div className="absolute bottom-8 left-8 glassmorphism p-4 rounded-xl flex items-center space-x-3 z-20">
          <div className="text-white">
            <h3 className="text-2xl font-bold mb-1">Community</h3>
            <p className="text-xs max-w-[150px]">
              Connect, trade, and contribute. Empowering sustainable choices, one transaction at a time.
            </p>
          </div>
          <div className="flex flex-col space-y-1">
            <div className="w-6 h-6 rounded-full bg-red-500 border-2 border-white"></div>
            <div className="w-6 h-6 rounded-full bg-orange-500 border-2 border-white"></div>
            <div className="w-6 h-6 rounded-full bg-green-500 border-2 border-white"></div>
          </div>
        </div> */}

        {/* Removed: Bottom Right Button */}
        {/* <button className="absolute bottom-8 right-8 px-8 py-4 bg-white text-gray-800 font-semibold rounded-full shadow-lg hover:bg-gray-100 transition duration-300 z-20">
          Explore Goodies
        </button> */}

        {/* Removed: Scroll Down Arrow (optional, based on image) */}
        {/* <div className="absolute bottom-8 right-1/2 transform translate-x-1/2 text-white text-3xl animate-bounce z-20">
          &#x2193;
        </div> */}
      </div>

      {/* Marquee Tagline Section */}
      <div className="w-full bg-black py-4 text-white text-center text-xl font-semibold overflow-hidden">
        <marquee behavior="scroll" direction="left" scrollamount="6"> {/* Changed scrollamount to 6 */}
          Join ReserveHub today! &bull; Buy, Sell, Donate &bull; Sustainable Choices for a Better Tomorrow &bull; Connect with Your Community
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; &#9733; &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          Discover Unique Finds &bull; Support Local &bull; Make a Difference
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; &#9733; &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          Give Your Items a Second Life &bull; Empower Sustainable Living
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; &#9733; &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          Join ReserveHub today! &bull; Buy, Sell, Donate &bull; Sustainable Choices for a Better Tomorrow &bull; Connect with Your Community
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; &#9733; &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          Discover Unique Finds &bull; Support Local &bull; Make a Difference
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; &#9733; &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          Give Your Items a Second Life &bull; Empower Sustainable Living
        </marquee>
      </div>

      {/* Image below tagline */}
      <div className="w-full relative">
        <Image
          src="/images/Leaf.jpg"
          alt="Decorative Leaf Image"
          width={1920} // Set a suitable width, adjust as needed
          height={500} // Set a suitable height, adjust as needed
          className="w-full h-auto object-cover" // Ensure it covers the width and maintains aspect ratio
        />
        {/* Black transparent overlay */}
        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      {/* Render ConBusiness modal when showConBusinessModal is true */}
      {showConBusinessModal && <ConBusiness onClose={closeConBusinessModal} username={userName} />}

      {/* NEW: Render ScrapRequestsModal when showScrapRequestsModal is true */}
      {showScrapRequestsModal && <ScrapRequestsModal onClose={closeScrapRequestsModal} dealerUsername={userName} />}

      {/* NEW: Render CommunityModal when showCommunityModal is true */}
      {showCommunityModal && <CommunityModal onClose={closeCommunityModal} username={userName} />}
    </>
  );
}