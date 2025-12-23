import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import ScrapRequest from 'C:/Users/Ishit/Desktop/reservehub/models/ScrapRequest.js';
import User from 'C:/Users/Ishit/Desktop/reservehub/models/User.js';
import { NextResponse } from 'next/server';

export async function POST(request, { params }) { // Correctly destructure params from the second argument
  await dbConnect();

  const { id } = params; // Access id directly from the destructured params

  if (!id) {
    return NextResponse.json({ success: false, message: 'Request ID is missing.' }, { status: 400 });
  }

  const { action, dealerUsername, rejectionReason } = await request.json();

  try {
    let updateFields = {};

    if (action === 'accept') {
      updateFields = {
        status: 'approved',
        stage: 'customer',
        approvedByScrapDealer: true,
        dealerStatus: 'accepted', // This sets dealerStatus to 'accepted'
      };
    } else if (action === 'reject') {
      updateFields = {
        status: 'rejected',
        stage: 'closed',
        rejectionReason: rejectionReason || 'Rejected by scrap dealer',
        dealerStatus: 'rejected', // This sets dealerStatus to 'rejected'
      };
    } else {
      return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
    }

    const updatedRequest = await ScrapRequest.findOneAndUpdate(
      { _id: id, dealerName: dealerUsername },
      updateFields,
      { new: true, runValidators: true }
    );

    if (!updatedRequest) {
      // If no request is found with both the ID and matching dealerName,
      // it means either the request doesn't exist or isn't assigned to this dealer.
      return NextResponse.json({ success: false, message: 'Scrap request not found or not assigned to this dealer' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: `Request ${id} ${action}ed successfully`, request: updatedRequest }, { status: 200 });
  } catch (error) {
    console.error(`Error performing action on scrap request ${id}:`, error);
    return NextResponse.json({ success: false, message: `Failed to ${action} scrap request`, error: error.message }, { status: 500 });
  }
}