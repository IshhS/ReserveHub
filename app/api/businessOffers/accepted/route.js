import dbConnect from 'c:/Users/ISHITA SINGH/OneDrive/Desktop/reservehub/lib/dbConnect';
import Offer from 'c:/Users/ISHITA SINGH/OneDrive/Desktop/reservehub/models/offer'; // Import the Offer model
import User from 'c:/Users/ISHITA SINGH/OneDrive/Desktop/reservehub/models/User'; // Import the User model
import { NextResponse } from 'next/server';

export async function GET(request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username'); // Get the business username from searchParams

    if (!username) {
      return NextResponse.json({ success: false, message: 'Business username is required.' }, { status: 400 });
    }

    // Find the Business user by username to get their _id
    const businessUser = await User.findOne({ username: username, role: 'Business' });
    if (!businessUser) {
      return NextResponse.json({ success: false, message: 'Business not found.' }, { status: 404 });
    }
    const businessId = businessUser._id; // Get the actual _id

    // Query for offers with the matching businessId and 'accepted' businessStatus
    const offers = await Offer.find({
      businessId: businessId,
      businessStatus: 'accepted'
    }).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, offers }, { status: 200 });
  } catch (error) {
    console.error('Error fetching accepted business offers:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch accepted business offers.', error: error.message }, { status: 500 });
  }
}