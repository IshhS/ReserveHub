import { NextResponse } from 'next/server';
import dbConnect from "c:/Users/ISHITA SINGH/OneDrive/Desktop/reservehub/lib/dbConnect";
import Listing from "c:/Users/ISHITA SINGH/OneDrive/Desktop/reservehub/models/Listing.js"; // Import your Listing model

export async function GET() {
  try {
    await dbConnect();

    // Fetch all listings with status 'approved'
    const approvedListings = await Listing.find({ status: 'approved' }).sort({ dateListed: -1 });

    return NextResponse.json({ listings: approvedListings });
  } catch (error) {
    console.error('Error fetching approved listings:', error);
    return NextResponse.json(
      { message: 'Failed to fetch approved listings', error: error.message },
      { status: 500 }
    );
  }
}