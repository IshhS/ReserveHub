import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import NgoOffer from 'C:/Users/Ishit/Desktop/reservehub/models/ngoOffer.js';
import User from 'C:/Users/Ishit/Desktop/reservehub/models/User.js'; // FIX: Import User model
import { NextResponse } from 'next/server';

export async function GET(request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username'); // FIX: Get username from searchParams
    const status = searchParams.get('status');
    const ngoStatus = searchParams.get('ngoStatus');

    if (!username) { // FIX: Check for username
      return NextResponse.json({ success: false, message: 'NGO username is required.' }, { status: 400 });
    }

    // FIX: Find the NGO user by username to get their _id
    const ngoUser = await User.findOne({ username: username, role: 'NGO' });
    if (!ngoUser) {
      return NextResponse.json({ success: false, message: 'NGO not found.' }, { status: 404 });
    }
    const ngoId = ngoUser._id; // Get the actual _id

    const query = { ngoId: ngoId }; // FIX: Use the found ngoId in the query

    if (status) {
      query.status = status;
    }
    if (ngoStatus) {
      query.ngoStatus = ngoStatus;
    }

    const offers = await NgoOffer.find(query).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, offers }, { status: 200 });
  } catch (error) {
    console.error('Error fetching NGO offers:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch NGO offers.', error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not defined. Please check your .env.local file.');
    }

    await dbConnect();

    if (!NgoOffer) {
      throw new Error('NgoOffer model is not defined. Check your model import and definition.');
    }

    const body = await request.json();

    const newNgoOffer = await NgoOffer.create(body);

    return NextResponse.json(
      { message: 'Offer to NGO submitted successfully', offer: newNgoOffer },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error submitting offer to NGO:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return NextResponse.json(
        { message: 'Validation Error', errors: messages },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: 'Failed to submit offer to NGO', error: error.message || 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}