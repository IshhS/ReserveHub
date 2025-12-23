import { NextResponse } from 'next/server';
import dbConnect from "C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js"; // Ensure this path is correct
import User from "C:/Users/Ishit/Desktop/reservehub/models/User.js"; // Import your User Mongoose model

export async function GET() {
  try {
    // Connect to the database
    await dbConnect();
    
    // Fetch users from the database using the Mongoose model
    const users = await User.find({});
    
    // Transform the data to match our expected format
    const formattedUsers = users.map(user => ({
      id: user._id.toString(),
      username: user.username || 'Unknown',
      email: user.email || 'No email',
      role: user.role || 'user',
      status: user.status || 'pending',
      createdAt: user.createdAt ? user.createdAt.toISOString() : new Date().toISOString(),
      // NEW: Include uploadedFiles if they exist on the user object
      uploadedFiles: user.uploadedFiles || [] // Assuming 'uploadedFiles' is a field in your User model
    }));

    return NextResponse.json(formattedUsers);
  } catch (error) {
    console.error('Error fetching users:', error);
    
    // In case of an error, return an error response instead of mock data
    return NextResponse.json(
      { message: 'Failed to fetch users', error: error.message },
      { status: 500 }
    );
  }
}