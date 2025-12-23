import { NextResponse } from 'next/server';
import dbConnect from "C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js";
import User from "C:/Users/Ishit/Desktop/reservehub/models/User.js"; // Corrected import for User model

export async function PUT(request, { params }) {
  try {
    const userId = params.userId;
    const { status } = await request.json();

    // Validate the status
    if (!['pending', 'verified', 'deactivated'].includes(status)) {
      return NextResponse.json(
        { message: 'Invalid status value' },
        { status: 400 }
      );
    }

    // Connect to the database
    await dbConnect();

    // Update the user's status in the database
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { status: status },
      { new: true } // Return the updated document
    );

    if (!updatedUser) {
      return NextResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      message: `User ${userId} status updated to ${status}`,
      success: true,
      user: updatedUser // Optionally return the updated user data
    });
  } catch (error) {
    console.error('Error updating user status:', error);
    return NextResponse.json(
      { message: 'Failed to update user status', error: error.message },
      { status: 500 }
    );
  }
}