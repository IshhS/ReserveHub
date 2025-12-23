// Updated absolute paths for dbConnect and User imports
import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import User from 'C:/Users/Ishit/Desktop/reservehub/models/User.js';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  await dbConnect(); // This line connects to the database

  try {
    // Extract all fields from the request with better debugging
    const data = await request.json();
    console.log("Received signup data:", JSON.stringify(data, null, 2));
    
    // Safely extract fields with fallbacks
    const username = data.username || '';
    const password = data.password || '';
    const role = data.role || '';
    const email = data.email || '';
    const phoneNumber = data.phoneNumber || '';
    const location = data.location || '';
    const coordinates = data.coordinates || '';

    // Create an array to collect missing fields
    const missingFields = [];
    if (!username) missingFields.push('username');
    if (!password) missingFields.push('password');
    if (!role) missingFields.push('role');
    if (!email) missingFields.push('email');

    // If any required fields are missing, return a detailed error
    if (missingFields.length > 0) {
      console.log("Missing fields:", missingFields);
      return NextResponse.json({ 
        message: `Missing required fields: ${missingFields.join(', ')}.`,
        missingFields: missingFields,
        receivedData: Object.keys(data) // Log what fields were actually received
      }, { status: 400 });
    }

    // Check if user already exists by username or email
    const existingUser = await User.findOne({ 
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      return NextResponse.json({ 
        message: 'User with that username or email already exists.' 
      }, { status: 409 });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10); // 10 is the salt rounds

    // Prepare user data with all fields from the request
    const userData = {
      username,
      email,
      password: hashedPassword,
      role,
      phoneNumber,
      location,
      coordinates
    };

    // Add business-specific fields if role is Business
    if (role === 'Business') {
      const { 
        username,
        contactPerson, 
        contactEmail, 
        serviceArea, 
        productsCollected, 
        description 
      } = data;
      
      // Use username as the business name instead of requiring a separate name field
      Object.assign(userData, {
        username,
        contactPerson,
        contactEmail,
        serviceArea,
        productsCollected,
        description
      });
    }

    // Create the new user with all provided fields
    const newUser = await User.create(userData);

    // Do not send the password back in the response
    const userResponse = newUser.toObject();
    delete userResponse.password;

    return NextResponse.json({ message: 'User registered successfully!', user: userResponse }, { status: 201 });
  } catch (error) { // This is the correct catch block
    console.error('Signup API error:', error);
    let errorMessage = 'Internal server error during signup.';
    let statusCode = 500;

    // Handle specific Mongoose/MongoDB errors
    if (error.code === 11000) { // Duplicate key error (e.g., username already exists)
      errorMessage = 'A user with that username or email already exists.';
      statusCode = 409;
    } else if (error.name === 'ValidationError') {
      // Handle mongoose validation errors
      if (error.message.includes('is not a valid enum value for path')) {
        errorMessage = `Invalid role selected. Please choose from the available options.`;
      } else {
        errorMessage = `Validation error: ${error.message}`;
      }
      statusCode = 400;
    } else if (error.name === 'MongooseError' && error.message.includes('buffering timed out')) {
      errorMessage = 'Database connection timed out. Please ensure MongoDB is running and accessible.';
      statusCode = 503;
    } else if (error.name === 'MongoNetworkError') {
      errorMessage = 'Could not connect to the database. Please check MongoDB server status and network.';
      statusCode = 503;
    } else if (error instanceof Error) {
      // For any other standard Error object
      errorMessage = `An unexpected error occurred: ${error.message}`;
      statusCode = 500;
    } else {
      // Fallback for non-Error objects or unknown error types
      try {
        errorMessage = `An unknown error occurred: ${JSON.stringify(error)}`;
      } catch (e) {
        errorMessage = 'An unknown and unstringifiable error occurred.';
      }
      statusCode = 500;
    }

    return NextResponse.json({ message: errorMessage }, { status: statusCode });
  }
}
