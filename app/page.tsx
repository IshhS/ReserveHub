"use client"; // Add this line at the very top

import Image from 'next/image';
import { useState, useEffect } from 'react';
import Link from 'next/link'; // Import Link
import { useRouter } from 'next/navigation'; // Import useRouter for navigation // REMOVE THIS LINE
import SignupModal from './components/SignupModal'; // Corrected import path
import LoginModal from './components/LoginModal'; // Import the new LoginModal component
import ForgotModal from './components/ForgotModal'; // Import the new ForgotModal component

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const images = ['/images/1img.jpg', '/images/2img.jpg', '/images/3img.jpg', '/images/4img.jpg'];
  const [showSignupModal, setShowSignupModal] = useState(false); // This state controls the SignupModal's visibility
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false); // New state for Forgot modal visibility

  // const router = useRouter(); // Initialize useRouter // REMOVE THIS LINE

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleOpenSignupFromLogin = () => {
    setShowLoginModal(false); // Close login modal
    setShowSignupModal(true); // Open signup modal
  };

  const handleOpenForgotFromLogin = () => {
    setShowLoginModal(false); // Close login modal
    setShowForgotModal(true); // Open forgot modal
  };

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
          {/* Login and Signup Buttons */}
          <div className="flex space-x-4">
            <button
              className="px-4 py-2 bg-white text-gray-800 font-semibold rounded-full shadow-lg hover:bg-gray-100 transition duration-300"
              onClick={() => setShowLoginModal(true)} // Open the Login modal
            >
              Login
            </button>
            <button
              className="px-4 py-2 bg-white text-gray-800 font-semibold rounded-full shadow-lg hover:bg-gray-100 transition duration-300"
              onClick={() => {
                setShowSignupModal(true); // Open the Signup modal
                console.log('Signup button clicked, showSignupModal set to true');
              }}
            >
              Signup
            </button>
          </div>
        </nav>
      </header>

      {/* Main content container */}
      <div
        className="relative min-h-screen w-full bg-cover bg-center flex flex-col items-center justify-center p-8 pt-21"
        style={{ backgroundImage: "url('/images/mainimg.jpg')" }}
      >
        {/* Background Overlay for Darkening */}
        <div className="absolute inset-0 bg-black/50 z-0"></div>

        {/* Main Content */}
        <main className="relative z-10 flex flex-col items-center justify-center text-white text-center mt-10 mb-10">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight drop-shadow-lg">
            Reserve Your Future
            <br />
            <span className="text-5xl md:text-7xl lg:text-8xl">Resale, Purchase, Donate</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl drop-shadow-md mb-8">
            Discover, acquire, and give back. ReserveHub is your platform for seamless transactions and meaningful contributions within your community.
          </p>
          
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

        {/* Bottom Left Card */}
        <div className="absolute bottom-8 left-8 glassmorphism p-4 rounded-xl flex items-center space-x-3 z-20">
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
        </div>

        {/* Bottom Right Button */}
        <button className="absolute bottom-8 right-8 px-8 py-4 bg-white text-gray-800 font-semibold rounded-full shadow-lg hover:bg-gray-100 transition duration-300 z-20">
          Get Started
        </button>

        {/* Scroll Down Arrow (optional, based on image) */}
        <div className="absolute bottom-8 right-1/2 transform translate-x-1/2 text-white text-3xl animate-bounce z-20">
          &#x2193; {/* Down arrow character */}
        </div>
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
        {/* Container for "Our Services" heading and the cards */}
        <div className="absolute inset-0 flex flex-col items-center justify-start z-10">
          {/* "Our Services" heading on top of the image */}
          <h2 className="text-white text-5xl font-bold drop-shadow-lg font-serif tracking-wider pt-10">Our Services</h2>
          
          {/* Six cards below "Our Services" */}
          <div className="mt-8 grid grid-cols-3 gap-4 px-4 max-w-5xl w-full">
            {/* Row 1 */}
            <div className="glassmorphism bg-[hsl(210_15%_25%_/_0.7)] p-4 rounded-lg text-white text-center flex flex-col items-center justify-center h-32">
              <h3 className="font-bold text-lg">Resale</h3>
              <p className="text-sm">Sell your pre-loved items</p>
            </div>
            <div className="glassmorphism bg-[hsl(210_15%_25%_/_0.7)] p-4 rounded-lg text-white text-center flex flex-col items-center justify-center h-32">
              <h3 className="font-bold text-lg">Buy</h3>
              <p className="text-sm">Discover great deals</p>
            </div>
            <div className="glassmorphism bg-[hsl(210_15%_25%_/_0.7)] p-4 rounded-lg text-white text-center flex flex-col items-center justify-center h-32">
              <h3 className="font-bold text-lg">Connect to Business</h3>
              <p className="text-sm">Collaborate with Business</p>
            </div>
            {/* Row 2 */}
            <div className="glassmorphism bg-[hsl(210_15%_25%_/_0.7)] p-4 rounded-lg text-white text-center flex flex-col items-center justify-center h-32">
              <h3 className="font-bold text-lg">Connect to Scrapdealer</h3>
              <p className="text-sm">Recycle Responsibly</p>
            </div>
            <div className="glassmorphism bg-[hsl(210_15%_25%_/_0.7)] p-4 rounded-lg text-white text-center flex flex-col items-center justify-center h-32">
              <h3 className="font-bold text-lg">Donate</h3>
              <p className="text-sm">Support Charities</p>
            </div>
            <div className="glassmorphism bg-[hsl(210_15%_25%_/_0.7)] p-4 rounded-lg text-white text-center flex flex-col items-center justify-center h-32">
              <h3 className="font-bold text-lg">Community Hub</h3>
              <p className="text-sm">Build Connections</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content below this point has been removed as per your request */}
      {/* Signup Modal */}
      {showSignupModal && <SignupModal onClose={() => setShowSignupModal(false)} />}
      {/* Login Modal */}
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} onOpenSignup={handleOpenSignupFromLogin} onOpenForgot={handleOpenForgotFromLogin} />}
      {/* Forgot Modal */}
      {showForgotModal && <ForgotModal onClose={() => setShowForgotModal(false)} />}
    </>
  );
}
