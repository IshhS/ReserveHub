import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import Offer from 'C:/Users/Ishit/Desktop/reservehub/models/offer.js';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    // Ensure MONGODB_URI is defined
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not defined. Please check your .env.local file.');
    }

    await dbConnect();

    // Ensure the Offer model is properly loaded
    if (!Offer) {
      throw new Error('Offer model is not defined. Check your model import and definition.');
    }

    const body = await request.json();

    // Create a new offer instance with the validated data
    const newOffer = await Offer.create(body);

    return NextResponse.json(
      { message: 'Offer submitted successfully', offer: newOffer },
      { status: 201 } // 201 Created status for successful resource creation
    );
  } catch (error) {
    console.error('Error submitting offer:', error);

    // Handle Mongoose validation errors specifically
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return NextResponse.json(
        { message: 'Validation Error', errors: messages },
        { status: 400 } // Bad Request for validation errors
      );
    }

    // Generic error response for other issues
    return NextResponse.json(
      { message: 'Failed to submit offer', error: error.message || 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}