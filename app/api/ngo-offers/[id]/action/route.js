import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import NgoOffer from 'C:/Users/Ishit/Desktop/reservehub/models/ngoOffer.js';
import User from 'C:/Users/Ishit/Desktop/reservehub/models/User.js'; // FIX: Import User model
import { NextResponse } from 'next/server';

export async function POST(request, { params }) {
  await dbConnect();

  try {
    const { id } = params;
    const { action, username, rejectionReason } = await request.json(); // FIX: Get username from body

    if (!username) { // FIX: Check for username
      return NextResponse.json({ success: false, message: 'NGO username is required for this action.' }, { status: 400 });
    }

    // FIX: Find the NGO user by username to get their _id
    const ngoUser = await User.findOne({ username: username, role: 'NGO' });
    if (!ngoUser) {
      return NextResponse.json({ success: false, message: 'NGO not found.' }, { status: 404 });
    }
    const ngoId = ngoUser._id; // Get the actual _id

    const offer = await NgoOffer.findById(id);

    if (!offer) {
      return NextResponse.json({ success: false, message: 'Offer not found.' }, { status: 404 });
    }

    // Ensure the offer belongs to the NGO performing the action
    if (offer.ngoId.toString() !== ngoId.toString()) { // FIX: Compare with found ngoId
      return NextResponse.json({ success: false, message: 'Unauthorized: This offer is not assigned to your NGO.' }, { status: 403 });
    }

    if (action === 'accept') {
      offer.ngoStatus = 'accepted';
      offer.rejectionReason = undefined; // Clear any previous rejection reason
    } else if (action === 'reject') {
      offer.ngoStatus = 'rejected';
      offer.rejectionReason = rejectionReason;
    } else {
      return NextResponse.json({ success: false, message: 'Invalid action.' }, { status: 400 });
    }

    await offer.save();

    return NextResponse.json({ success: true, message: `Offer ${action}ed successfully.`, offer }, { status: 200 });
  } catch (error) {
    console.error(`Error performing action on NGO offer:`, error);
    return NextResponse.json(
      { success: false, message: 'Failed to perform action on NGO offer.', error: error.message },
      { status: 500 }
    );
  }
}