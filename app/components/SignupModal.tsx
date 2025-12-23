"use client";

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import Leaflet components with no SSR
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);

const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);

const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);

const MapClickHandler = dynamic(
  () => import('react-leaflet').then((mod) => {
    const { useMapEvents } = mod;
    return ({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) => {
      useMapEvents({
        click: (e) => {
          onMapClick(e.latlng.lat, e.latlng.lng);
        },
      });
      return null;
    };
  }),
  { ssr: false }
);

interface SignupModalProps {
  onClose: () => void;
}

const mapContainerStyle = {
  width: '100%',
  height: '300px',
  borderRadius: '8px',
  marginBottom: '16px'
};

const defaultCenter = {
  lat: 20.5937, // Default to center of India
  lng: 78.9629
};

export default function SignupModal({ onClose }: SignupModalProps) {
  const [selectedRole, setSelectedRole] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState(defaultCenter);
  const [showMap, setShowMap] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  
  // Business specific fields
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [businessPhoneNumber, setBusinessPhoneNumber] = useState('');
  const [serviceArea, setServiceArea] = useState('');
  const [businessCoordinates, setBusinessCoordinates] = useState(defaultCenter);
  const [showBusinessMap, setShowBusinessMap] = useState(false);
  const [productsCollected, setProductsCollected] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  
  // For handling multiple product selections
  const [productInput, setProductInput] = useState('');

  // Fix Leaflet icon issue in Next.js - MOVED INSIDE COMPONENT
  useEffect(() => {
    // This is needed for the marker icons to show up properly
    if (typeof window !== 'undefined') {
      const L = require('leaflet');
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
      });
    }
  }, []);

  // Get current location when requested
  const getCurrentLocation = (forBusiness = false) => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          
          if (forBusiness) {
            setBusinessCoordinates(newCoords);
            setShowBusinessMap(true);
            // Reverse geocode to get address
            reverseGeocode(newCoords, (address) => {
              setServiceArea(address);
            });
          } else {
            setCoordinates(newCoords);
            setShowMap(true);
            // Reverse geocode to get address
            reverseGeocode(newCoords, (address) => {
              setLocation(address);
            });
          }
          setIsLocating(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Unable to retrieve your location. Please enter it manually.");
          setIsLocating(false);
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  // Reverse geocode coordinates to address using Nominatim (OpenStreetMap)
  const reverseGeocode = async (coords: {lat: number, lng: number}, callback: (address: string) => void) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}&addressdetails=1`,
        {
          headers: {
            'Accept-Language': 'en', // Get results in English
            'User-Agent': 'ReserveHub/1.0' // It's good practice to identify your app
          }
        }
      );
      
      const data = await response.json();
      
      if (data && data.display_name) {
        callback(data.display_name);
      } else {
        callback(`${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`);
      }
    } catch (error) {
      console.error("Error in reverse geocoding:", error);
      callback(`${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`);
    }
  };

  // Handle map click to update location
  const handleMapClick = (lat: number, lng: number, forBusiness = false) => {
    const newCoords = { lat, lng };
    
    if (forBusiness) {
      setBusinessCoordinates(newCoords);
      reverseGeocode(newCoords, (address) => {
        setServiceArea(address);
      });
    } else {
      setCoordinates(newCoords);
      reverseGeocode(newCoords, (address) => {
        setLocation(address);
      });
    }
  };

  const handleRoleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedRole(event.target.value);
    console.log("Role changed to:", event.target.value);
  };

  // Prevent clicks inside the modal content from closing the modal
  const handleModalContentClick = (event: React.MouseEvent) => {
    event.stopPropagation();
  };
  
  // Handle adding products to the productsCollected array
  const handleAddProduct = () => {
    if (productInput.trim() !== '' && !productsCollected.includes(productInput.trim())) {
      setProductsCollected([...productsCollected, productInput.trim()]);
      setProductInput('');
    }
  };
  
  // Handle removing products from the productsCollected array
  const handleRemoveProduct = (productToRemove: string) => {
    setProductsCollected(productsCollected.filter(product => product !== productToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Base form data that all roles need
    const formData: any = {
      username,
      email,
      password,
      role: selectedRole,
      phoneNumber,
      location,
      coordinates: `${coordinates.lat},${coordinates.lng}`, // Store coordinates as string
    };

    // Add role-specific fields
    if (selectedRole === 'Business') {
      formData.username = name; // Using the name field as username
      formData.contactPerson = contactPerson;
      formData.contactEmail = contactEmail;
      formData.phoneNumber = businessPhoneNumber;
      formData.serviceArea = serviceArea;
      formData.coordinates = `${businessCoordinates.lat},${businessCoordinates.lng}`;
      formData.productsCollected = productsCollected;
      formData.description = description;
    }

    console.log("Submitting form data:", formData); // Add this line to inspect the data

    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message || 'Signup successful!');
        onClose();
      } else {
        alert(data.message || 'Signup failed! ' + data.message);
      }
    } catch (error) {
      console.error('Error during signup:', error);
      alert('An unexpected error occurred during signup.');
    }
  };

  return (
    // Overlay backdrop
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      {/* Modal content container - Added max-height and overflow-y-auto for scrolling */}
      <div className="glassmorphism p-8 rounded-xl w-full max-w-md text-white text-center relative max-h-[90vh] overflow-y-auto" onClick={handleModalContentClick}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">SIGN UP</h2>

        <form onSubmit={handleSubmit} className="overflow-y-auto">
          {/* Role Dropdown */}
          <label htmlFor="role" className="block text-left mb-1 text-sm text-white/85">Select Role</label>
          <select
            id="role"
            name="role"
            required
            onChange={handleRoleChange}
            value={selectedRole}
            className="w-full p-3 mb-4 rounded-lg bg-gray-200 text-gray-800 text-base outline-none appearance-none"
            style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
          >
            <option value="">-- Select Role --</option>
            <option value="Customer">Customer</option>
            <option value="Dealer">Dealer</option>
            <option value="Business">Business</option>
            <option value="NGO">NGO</option>
            <option value="Admin">Admin</option>
          </select>

          {/* Common fields for all roles */}
          {selectedRole === 'Customer' || selectedRole === 'Dealer' || selectedRole === 'NGO' || selectedRole === 'Admin' ? (
            <>
              <label htmlFor="username" className="block text-left mb-1 text-sm text-white/85">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                placeholder="Enter Username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none"
              />
            </>
          ) : null}

          {/* Business-specific username field */}
          {selectedRole === 'Business' && (
            <>
              <label htmlFor="name" className="block text-left mb-1 text-sm text-white/85">Username</label>
              <input
                type="text"
                id="name"
                name="name"
                placeholder="Enter Username"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none"
              />
            </>
          )}

          {/* Email field for all users */}
          <label htmlFor="email" className="block text-left mb-1 text-sm text-white/85">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="Enter Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none"
          />

          {/* Password */}
          <label htmlFor="password" className="block text-left mb-1 text-sm text-white/85">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="Enter Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none"
          />

          {/* Phone Number for all non-business users */}
          {selectedRole !== 'Business' && selectedRole !== '' && (
            <>
              <label htmlFor="phoneNumber" className="block text-left mb-1 text-sm text-white/85">Phone Number</label>
              <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                placeholder="Enter Phone Number"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none"
              />
            </>
          )}

          {/* Location for all non-business users */}
          {selectedRole !== 'Business' && selectedRole !== '' && (
            <>
              <div className="mb-4">
                <label htmlFor="location" className="block text-left mb-1 text-sm text-white/85">Location</label>
                <div className="flex mb-2">
                  <input
                    type="text"
                    id="location"
                    name="location"
                    placeholder="Enter Your Location"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="flex-grow p-3 rounded-l-lg bg-white/15 text-white text-base outline-none"
                  />
                  <button 
                    type="button" 
                    onClick={() => getCurrentLocation(false)}
                    className="px-4 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 flex items-center justify-center"
                    disabled={isLocating}
                  >
                    {isLocating ? 
                      <span className="animate-pulse">...</span> : 
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                    }
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMap(!showMap)}
                  className="text-sm text-blue-300 hover:text-blue-100 mb-2"
                >
                  {showMap ? "Hide Map" : "Show Map"}
                </button>
                
                {showMap && (
                  <div style={mapContainerStyle}>
                    <MapContainer 
                      center={[coordinates.lat, coordinates.lng]} 
                      zoom={14} 
                      style={{ height: '100%', width: '100%' }}
                      scrollWheelZoom={false}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <Marker position={[coordinates.lat, coordinates.lng]} />
                      <MapClickHandler onMapClick={(lat, lng) => handleMapClick(lat, lng, false)} />
                    </MapContainer>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Business specific fields */}
          {selectedRole === "Business" && (
            <>
              {/* Contact Person */}
              <label htmlFor="contactPerson" className="block text-left mb-1 text-sm text-white/85">Contact Person</label>
              <input
                type="text"
                id="contactPerson"
                name="contactPerson"
                placeholder="Enter Contact Person Name"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none"
              />
              
              {/* Contact Email */}
              <label htmlFor="contactEmail" className="block text-left mb-1 text-sm text-white/85">Contact Email</label>
              <input
                type="email"
                id="contactEmail"
                name="contactEmail"
                placeholder="Enter Contact Email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none"
              />
              
              {/* Phone Number for business */}
              <label htmlFor="businessPhoneNumber" className="block text-left mb-1 text-sm text-white/85">Phone Number</label>
              <input
                type="tel"
                id="businessPhoneNumber"
                name="businessPhoneNumber"
                placeholder="Enter Phone Number"
                required
                value={businessPhoneNumber}
                onChange={(e) => setBusinessPhoneNumber(e.target.value)}
                className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none"
              />
              
              {/* Service Area with Map */}
              <div className="mb-4">
                <label htmlFor="serviceArea" className="block text-left mb-1 text-sm text-white/85">Service Area</label>
                <div className="flex mb-2">
                  <input
                    type="text"
                    id="serviceArea"
                    name="serviceArea"
                    placeholder="Enter Service Area (e.g., City, Region)"
                    required
                    value={serviceArea}
                    onChange={(e) => setServiceArea(e.target.value)}
                    className="flex-grow p-3 rounded-l-lg bg-white/15 text-white text-base outline-none"
                  />
                  <button 
                    type="button" 
                    onClick={() => getCurrentLocation(true)}
                    className="px-4 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 flex items-center justify-center"
                    disabled={isLocating}
                  >
                    {isLocating ? 
                      <span className="animate-pulse">...</span> : 
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                    }
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBusinessMap(!showBusinessMap)}
                  className="text-sm text-blue-300 hover:text-blue-100 mb-2"
                >
                  {showBusinessMap ? "Hide Map" : "Show Map"}
                </button>
                
                {showBusinessMap && (
                  <div style={mapContainerStyle}>
                    <MapContainer 
                      center={[businessCoordinates.lat, businessCoordinates.lng]} 
                      zoom={14} 
                      style={{ height: '100%', width: '100%' }}
                      scrollWheelZoom={false}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <Marker position={[businessCoordinates.lat, businessCoordinates.lng]} />
                      <MapClickHandler onMapClick={(lat, lng) => handleMapClick(lat, lng, true)} />
                    </MapContainer>
                  </div>
                )}
              </div>
              
              {/* Products Collected */}
              <label htmlFor="productsCollected" className="block text-left mb-1 text-sm text-white/85">Products Collected</label>
              <div className="flex mb-2">
                <input
                  type="text"
                  id="productsCollected"
                  name="productsCollected"
                  placeholder="Enter Product Type"
                  value={productInput}
                  onChange={(e) => setProductInput(e.target.value)}
                  className="flex-grow p-3 rounded-l-lg bg-white/15 text-white text-base outline-none"
                />
                <button 
                  type="button" 
                  onClick={handleAddProduct}
                  className="px-4 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700"
                >
                  Add
                </button>
              </div>
              
              {/* Display added products */}
              <div className="flex flex-wrap gap-2 mb-4">
                {productsCollected.map((product, index) => (
                  <div key={index} className="bg-blue-500/30 px-3 py-1 rounded-full flex items-center">
                    <span>{product}</span>
                    <button 
                      type="button"
                      onClick={() => handleRemoveProduct(product)}
                      className="ml-2 text-white hover:text-red-300"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              
              {/* Description */}
              <label htmlFor="description" className="block text-left mb-1 text-sm text-white/85">Business Description</label>
              <textarea
                id="description"
                name="description"
                placeholder="Enter a brief description of your business"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full p-3 mb-4 rounded-lg bg-white/15 text-white text-base outline-none"
              ></textarea>

              <label htmlFor="companyCert" className="block text-left mb-1 text-sm text-white/85">Company Registration Certificate</label>
              <input type="file" id="companyCert" name="companyCert" accept="image/*,application/pdf" className="w-full p-3 rounded-lg bg-white/15 text-white text-sm outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />

              <label htmlFor="businessId" className="block text-left mt-4 mb-1 text-sm text-white/85">Authorized Person ID Proof (PAN / Aadhaar)</label>
              <input type="file" id="businessId" name="businessId" accept="image/*,application/pdf" className="w-full p-3 rounded-lg bg-white/15 text-white text-sm outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
            </>
          )}

          {/* Dealer specific fields */}
          {selectedRole === "Dealer" && (
            <div className="mb-4">
              <label htmlFor="dealerLicense" className="block text-left mb-1 text-sm text-white/85">Business License Photo</label>
              <input type="file" id="dealerLicense" name="dealerLicense" accept="image/*,application/pdf" className="w-full p-3 rounded-lg bg-white/15 text-white text-sm outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />

              <label htmlFor="dealerId" className="block text-left mt-4 mb-1 text-sm text-white/85">Authorized Person ID Proof (Aadhar / PAN)</label>
              <input type="file" id="dealerId" name="dealerId" accept="image/*,application/pdf" className="w-full p-3 rounded-lg bg-white/15 text-white text-sm outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
            </div>
          )}

          {/* NGO specific fields */}
          {selectedRole === "NGO" && (
            <div className="mb-4">
              <label htmlFor="ngoCert" className="block text-left mb-1 text-sm text-white/85">NGO Registration Certificate</label>
              <input type="file" id="ngoCert" name="ngoCert" accept="image/*,application/pdf" className="w-full p-3 rounded-lg bg-white/15 text-white text-sm outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />

              <label htmlFor="ngoId" className="block text-left mt-4 mb-1 text-sm text-white/85">Authorized Person ID Proof (Aadhar / PAN)</label>
              <input type="file" id="ngoId" name="ngoId" accept="image/*,application/pdf" className="w-full p-3 rounded-lg bg-white/15 text-white text-sm outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
            </div>
          )}

          {/* Signup Button */}
          <button type="submit" className="w-full py-3 mt-6 rounded-lg bg-gradient-to-r from-purple-600 to-blue-500 text-white text-lg font-bold cursor-pointer transition-all duration-300 hover:from-blue-500 hover:to-purple-600">
            Sign Up
          </button>
        </form>
      </div>
    </div>
  );
}
