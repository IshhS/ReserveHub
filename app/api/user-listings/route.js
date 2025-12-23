import { NextResponse } from 'next/server';
import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import ResaleItemModel from 'C:/Users/Ishit/Desktop/reservehub/models/ResaleItem.js';
import ScrapRequestModel from 'C:/Users/Ishit/Desktop/reservehub/models/ScrapRequest.js';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username');

  if (!username) {
    return NextResponse.json({ message: 'Username is required' }, { status: 400 });
  }

  try {
    await dbConnect(); // Connect to your database

    // Fetch resale items from the database using the correct field name 'userName'
    const dbResaleItems = await ResaleItemModel.find({ userName: username }).lean();

    // Fetch scrap requests from the database using the correct field name 'userName'
    const dbScrapRequests = await ScrapRequestModel.find({ userName: username }).lean();

    // Map resale items to the format expected by homepage1.js
    const resaleRequests = dbResaleItems.map(item => ({
      _id: item._id.toString(), // Convert ObjectId to string
      itemName: item.itemName,
      description: item.itemDescription,
      itemImage: item.itemImage,
      listingDate: item.listedAt ? item.listedAt.toISOString() : new Date().toISOString(), // Use listedAt
      status: item.status === 'approved' ? 'Approved' :
              item.status === 'pending' ? 'Pending Approval' :
              'Rejected', // Map 'sold' to 'Approved' or handle differently if needed
      rejectionReason: item.rejectionReason,
    }));

    // Map scrap requests to the format expected by homepage1.js
    const scrapRequests = dbScrapRequests.map(item => ({
      _id: item._id.toString(), // Convert ObjectId to string
      scrap: item.itemType, // Map 'itemType' to 'scrap'
      description: `${item.quantity} ${item.unit} of ${item.description || item.itemType}`, // Combine quantity, unit, and description
      requestDate: item.requestedAt ? item.requestedAt.toISOString() : new Date().toISOString(), // Use requestedAt
      status: item.status === 'accepted' || item.status === 'completed' ? 'Approved' : // Map 'accepted'/'completed' to 'Approved'
              item.status === 'pending' ? 'Pending Approval' :
              'Rejected',
      rejectionReason: item.rejectionReason,
    }));

    // Return the data in the structure expected by homepage1.js
    return NextResponse.json({ resaleRequests, scrapRequests }, { status: 200 });

  } catch (error) {
    console.error('Error fetching user listings:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}