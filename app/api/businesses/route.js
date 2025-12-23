import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import { NextResponse } from 'next/server';
import User from 'C:/Users/Ishit/Desktop/reservehub/models/User.js'; // Corrected import to User model

export async function GET() {
  try {
    // Basic check for MONGODB_URI before attempting to connect
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not defined. Please check your .env.local file.');
    }

    await dbConnect(); // Connect to the database

    // Ensure the User model is properly loaded
    if (!User) {
      throw new Error('User model is not defined. Check your model import and definition.');
    }

    // Fetch all users with role "Business"
    const businesses = await User.find({ role: "Business" })
      .select('username contactPerson contactEmail phoneNumber serviceArea productsCollected description')
      .lean(); // Use .lean() for faster query execution when not modifying documents

    // Transform MongoDB _id to id for frontend compatibility
    const formattedBusinesses = businesses.map(business => ({
      id: business._id.toString(),
      username: business.username,
      contactPerson: business.contactPerson,
      contactEmail: business.contactEmail,
      phoneNumber: business.phoneNumber,
      serviceArea: business.serviceArea,
      productsCollected: business.productsCollected,
      description: business.description
    }));

    return NextResponse.json({ businesses: formattedBusinesses }, { status: 200 });
  } catch (error) {
    console.error('Error fetching businesses:', error);
    return NextResponse.json(
      { message: 'Failed to fetch businesses', error: error.message || 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}