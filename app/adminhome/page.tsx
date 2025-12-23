"use client";

import Image from 'next/image';
import { useState, useEffect } from 'react';
// NEW: Import the new admin view components
import UserAuthentications from './UserAuthentications'; // Import the new component

import ProductAuthentications from './ProductAuthentications';
import CommunityCheck from './CommunityCheck';

// Define the Business interface (moved from here to ProductAuthentications.tsx if needed there)
// Define the Listing interface (moved from here to ProductAuthentications.tsx)

export default function Page() {
  // REMOVED: Slideshow state and useEffect
  // const [currentSlide, setCurrentSlide] = useState(0);
  // const images = ['/images/1img.jpg', '/images/2img.jpg', '/images/3img.jpg', '/images/4img.jpg'];

  const [userName, setUserName] = useState('Guest');
  const [userRole, setUserRole] = useState(''); // Keep userRole for potential admin checks

  // NEW: State to manage which admin view is active
  const [activeAdminView, setActiveAdminView] = useState<'dashboard' | 'userAuth' | 'productAuth' | 'communityCheck'>('dashboard');

  // REMOVED: Daily User Engagement state
  // const [dailyEngagement, setDailyEngagement] = useState({
  //   usersLoggedInToday: 0,
  //   newListingsToday: 0,
  //   newRegistrationsToday: 0,
  // });
  // const [engagementLoading, setEngagementLoading] = useState(true);
  // const [engagementError, setEngagementError] = useState<string | null>(null);

  useEffect(() => {
    // REMOVED: Slideshow interval
    // const interval = setInterval(() => {
    //   setCurrentSlide((prev) => (prev + 1) % images.length);
    // }, 3000);

    // Retrieve user data from localStorage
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

    // REMOVED: Fetch Daily User Engagement Data
    // const fetchDailyEngagement = async () => {
    //   setEngagementLoading(true);
    //   setEngagementError(null);
    //   try {
    //     const response = await fetch('/api/admin/daily-engagement');
    //     if (!response.ok) {
    //       const errorData = await response.json();
    //       throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    //     }
    //     const data = await response.json();
    //     setDailyEngagement(data);
    //   } catch (err: any) {
    //     console.error("Failed to fetch daily engagement:", err);
    //     setEngagementError(err.message || "Failed to load daily engagement data.");
    //     // Set some default/mock data on error for display
    //     setDailyEngagement({
    //       usersLoggedInToday: 150, // Mock data
    //       newListingsToday: 25,    // Mock data
    //       newRegistrationsToday: 10, // Mock data
    //     });
    //   } finally {
    //     setEngagementLoading(false);
    //   }
    // };

    // fetchDailyEngagement();

    // REMOVED: Slideshow interval cleanup
    // return () => clearInterval(interval);
  }, []); // Removed images.length from dependency array, added empty array for one-time execution

  // Placeholder functions for admin actions - now they set the activeAdminView
  const handleUserAuthentication = () => {
    setActiveAdminView('userAuth');
  };

  const handleProductAuthentications = () => {
    setActiveAdminView('productAuth');
  };

  const handleCommunityCheck = () => {
    setActiveAdminView('communityCheck');
  };

  return (
    <>
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glassmorphism pt-4 pb-3 px-4 flex items-center">
        <div className="text-white text-2xl font-bold">ReserveHub Admin</div> {/* Modified title */}
        <nav className="flex-grow flex justify-between items-center text-white">
          {activeAdminView !== 'dashboard' && ( // Show back button if not on dashboard
            <button
              onClick={() => setActiveAdminView('dashboard')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition"
            >
              &larr; Back to Dashboard
            </button>
          )}
          <div></div> {/* Empty div to push content to center/right */}
          <div className="flex space-x-8 text-base font-semibold">
            <a href="#" className="hover:text-gray-300">Dashboard</a>
            <a href="#" className="hover:text-gray-300">Reports</a>
            <a href="#" className="hover:text-gray-300">Settings</a>
            <a href="#" className="hover:text-gray-300">Logout</a>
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
        className={`relative min-h-screen w-full bg-cover bg-center flex flex-col items-center justify-center p-8 pt-21`}
        style={{ backgroundImage: "url('/images/Leaf.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/50 z-0"></div>

        {activeAdminView === 'dashboard' && (
          <>
            {/* Admin Dashboard Cards */}
            <section className="relative z-10 w-full max-w-6xl mx-auto mt-10 mb-10 p-8">
              <h2 className="text-4xl font-bold text-white text-center mb-12 drop-shadow-lg">Admin Dashboard</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition" onClick={handleUserAuthentication}>
                  <div className="text-5xl mb-4">👤</div>
                  <h3 className="text-2xl font-semibold text-white mb-2">User Authentication</h3>
                  <p className="text-gray-200">Manage user accounts and roles.</p>
                </div>
                <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition" onClick={handleProductAuthentications}>
                  <div className="text-5xl mb-4">📦</div>
                  <h3 className="text-2xl font-semibold text-white mb-2">Product Authentications</h3>
                  <p className="text-gray-200">Review and approve product listings.</p>
                </div>
                <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:scale-105 transition" onClick={handleCommunityCheck}>
                  <div className="text-5xl mb-4">💬</div>
                  <h3 className="text-2xl font-semibold text-white mb-2">Community Check</h3>
                  <p className="text-gray-200">Monitor community interactions and content.</p>
                </div>
              </div>
            </section>

            {/* REMOVED: Daily User Engagement Section */}
            {/* <section className="relative z-10 w-full max-w-6xl mx-auto mt-10 mb-10 p-8">
              <h2 className="text-4xl font-bold text-white text-center mb-12 drop-shadow-lg">Daily User Engagement</h2>
              {engagementLoading ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                  <p className="ml-4 text-white">Loading engagement data...</p>
                </div>
              ) : engagementError ? (
                <div className="text-red-400 text-center py-4">{engagementError}</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center">
                    <div className="text-6xl font-bold text-blue-400">{dailyEngagement.usersLoggedInToday}</div>
                    <h3 className="text-xl font-semibold text-white mt-2">Users Logged In</h3>
                    <p className="text-gray-300 text-sm">Today</p>
                  </div>
                  <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center">
                    <div className="text-6xl font-bold text-green-400">{dailyEngagement.newListingsToday}</div>
                    <h3 className="text-xl font-semibold text-white mt-2">New Listings</h3>
                    <p className="text-gray-300 text-sm">Today</p>
                  </div>
                  <div className="glassmorphism p-6 rounded-xl flex flex-col items-center text-center">
                    <div className="text-6xl font-bold text-purple-400">{dailyEngagement.newRegistrationsToday}</div>
                    <h3 className="text-xl font-semibold text-white mt-2">New Registrations</h3>
                    <p className="text-gray-300 text-sm">Today</p>
                  </div>
                </div>
              )}
            </section> */}
          </>
        )}

        {/* NEW: Render UserAuthentications component when active */}
        {activeAdminView === 'userAuth' && <UserAuthentications />}
        {activeAdminView === 'productAuth' && <ProductAuthentications />}
        {activeAdminView === 'communityCheck' && <CommunityCheck />}

      </div> {/* End of main content div */}
    </>
  );
}

// REMOVED: ListingCard and BusinessInteractionModal components
// They will be moved to their respective files or removed if not needed.
