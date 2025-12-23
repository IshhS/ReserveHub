import dbConnect from 'c:/Users/ISHITA SINGH/OneDrive/Desktop/reservehub/lib/dbConnect';
import NgoOffer from 'c:/Users/ISHITA SINGH/OneDrive/Desktop/reservehub/models/ngoOffer';
import User from 'c:/Users/ISHITA SINGH/OneDrive/Desktop/reservehub/models/User'; // FIX: Import User model
import { NextResponse } from 'next/server';

export async function GET(request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username'); // FIX: Get username from searchParams

    if (!username) { // FIX: Check for username
      return NextResponse.json({ success: false, message: 'NGO username is required.' }, { status: 400 });
    }

    // FIX: Find the NGO user by username to get their _id
    const ngoUser = await User.findOne({ username: username, role: 'NGO' });
    if (!ngoUser) {
      return NextResponse.json({ success: false, message: 'NGO not found.' }, { status: 404 });
    }
    const ngoId = ngoUser._id; // Get the actual _id

    // FIX: Use the found ngoId in the query
    const offers = await NgoOffer.find({
      ngoId: ngoId,
      ngoStatus: 'accepted'
    }).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, offers }, { status: 200 });
  } catch (error) {
    console.error('Error fetching accepted NGO offers:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch accepted NGO offers.', error: error.message }, { status: 500 });
  }
}