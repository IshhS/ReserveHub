import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import Offer from 'C:/Users/Ishit/Desktop/reservehub/models/offer.js'; // Import the Offer model
import User from 'C:/Users/Ishit/Desktop/reservehub/models/User.js'; // Import the User model
import { NextResponse } from 'next/server';

export async function POST(request, { params }) {
  await dbConnect();

  try {
    // FIX: Add a check for params and params.id before destructuring
    if (!params || !params.id) {
      console.error('Error: Offer ID is missing from the request path (params or params.id is undefined).');
      return NextResponse.json({ success: false, message: 'Offer ID is missing from the request path.' }, { status: 400 });
    }

    const { id } = params; // The ID of the offer to act upon
    const { action, username, rejectionReason } = await request.json(); // action: 'accept' or 'reject'

    if (!username) {
      return NextResponse.json({ success: false, message: 'Business username is required for this action.' }, { status: 400 });
    }

    // Find the Business user by username to get their _id
    const businessUser = await User.findOne({ username: username, role: 'Business' });
    if (!businessUser) {
      return NextResponse.json({ success: false, message: 'Business not found.' }, { status: 404 });
    }
    const businessId = businessUser._id; // Get the actual _id

    const offer = await Offer.findById(id);

    if (!offer) {
      return NextResponse.json({ success: false, message: 'Offer not found.' }, { status: 404 });
    }

    // Ensure the offer belongs to the business performing the action
    if (offer.businessId.toString() !== businessId.toString()) {
      return NextResponse.json({ success: false, message: 'Unauthorized: This offer was not made by your business.' }, { status: 403 });
    }

    if (action === 'accept') {
      offer.businessStatus = 'accepted';
      offer.rejectionReason = undefined; // Clear any previous rejection reason
    } else if (action === 'reject') {
      offer.businessStatus = 'rejected';
      offer.rejectionReason = rejectionReason;
    } else {
      return NextResponse.json({ success: false, message: 'Invalid action. Action must be "accept" or "reject".' }, { status: 400 });
    }

    await offer.save();

    return NextResponse.json({ success: true, message: `Offer ${action}ed successfully.`, offer }, { status: 200 });
  } catch (error) {
    console.error(`Error performing action on business offer:`, error);
    return NextResponse.json(
      { success: false, message: 'Failed to perform action on business offer.', error: error.message },
      { status: 500 }
    );
  }
}