import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import Offer from 'C:/Users/Ishit/Desktop/reservehub/models/offer.js'; // Import the Offer model
import User from 'C:/Users/Ishit/Desktop/reservehub/models/User.js'; // Import the User model
import { NextResponse } from 'next/server';

export async function GET(request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');
    const businessStatus = searchParams.get('businessStatus'); // Get the businessStatus filter

    if (!username) {
      return NextResponse.json({ success: false, message: 'Business username is required.' }, { status: 400 });
    }

    // Find the Business user by username to get their _id
    const businessUser = await User.findOne({ username: username, role: 'Business' });
    if (!businessUser) {
      return NextResponse.json({ success: false, message: 'Business not found.' }, { status: 404 });
    }
    const businessId = businessUser._id; // Get the actual _id

    const query = { businessId: businessId };

    if (businessStatus) {
      query.businessStatus = businessStatus;
    }

    const offers = await Offer.find(query).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, offers }, { status: 200 });
  } catch (error) {
    console.error('Error fetching business offers:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch business offers.', error: error.message }, { status: 500 });
  }
}