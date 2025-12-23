import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import User from 'C:/Users/Ishit/Desktop/reservehub/models/User.js';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not defined. Please check your .env.local file.');
    }

    await dbConnect();
    
    if (!User) {
      throw new Error('User model is not defined. Check your model import and definition.');
    }
    
    // Find all users with role "NGO"
    const ngos = await User.find({ role: "NGO" })
      .select('_id username contactPerson contactEmail phoneNumber serviceArea productsCollected description') // Explicitly include _id
      .lean();
    
    // Transform MongoDB _id to id for frontend compatibility
    const formattedNgos = ngos.map(ngo => ({
      id: ngo._id.toString(),
      username: ngo.username,
      contactPerson: ngo.contactPerson,
      contactEmail: ngo.contactEmail,
      phoneNumber: ngo.phoneNumber,
      serviceArea: ngo.serviceArea,
      productsCollected: ngo.productsCollected, // Assuming NGOs also list what they collect/need
      description: ngo.description
    }));
    
    return NextResponse.json({ ngos: formattedNgos });
  } catch (error) {
    console.error('Error fetching NGOs:', error);
    return NextResponse.json(
      { message: 'Failed to fetch NGOs', error: error.message || 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}