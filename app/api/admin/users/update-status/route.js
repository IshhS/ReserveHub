import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import User from 'C:/Users/Ishit/Desktop/reservehub/models/User.js'; // Assuming you have a User model
import { NextResponse } from 'next/server';

export async function POST(request) {
  await dbConnect();

  try {
    const { userId, updates } = await request.json();

    if (!userId || !updates) {
      return NextResponse.json({ message: 'User ID and updates are required' }, { status: 400 });
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updates, { new: true, runValidators: true });

    if (!updatedUser) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'User updated successfully', user: updatedUser }, { status: 200 });
  } catch (error) {
    console.error('Error updating user:', error);
    let errorMessage = 'Failed to update user.';
    if (error.name === 'ValidationError') {
      errorMessage = Object.values(error.errors).map(err => err.message).join(', ');
    }
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}