import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import NgoOffer from 'C:/Users/Ishit/Desktop/reservehub/models/ngoOffer.js';
import { NextResponse } from 'next/server';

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