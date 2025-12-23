import { NextResponse } from 'next/server';
import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import ResaleItem from 'C:/Users/Ishit/Desktop/reservehub/models/ResaleItem.js';
import ScrapRequest from 'C:/Users/Ishit/Desktop/reservehub/models/ScrapRequest.js';
import Offer from 'C:/Users/Ishit/Desktop/reservehub/models/offer.js'; // Assuming 'offer.js' exports a model named 'Offer'
import NgoOffer from 'C:/Users/Ishit/Desktop/reservehub/models/ngoOffer.js'; // Assuming 'ngoOffer.js' exports a model named 'NgoOffer'

export async function GET(request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');

    if (!username) {
      return NextResponse.json({ message: 'Username is required' }, { status: 400 });
    }

    const userRequests = {
      pending: [],
      approved: [],
      rejected: [],
    };

    // Fetch Resale Items
    const resaleItems = await ResaleItem.find({ username: username });
    resaleItems.forEach(item => {
      userRequests[item.status]?.push({
        _id: item._id,
        itemName: item.itemName, // FIX: Corrected from 'title' to 'itemName'
        status: item.status,
        itemStatus: item.itemStatus, // FIX: Added itemStatus for resale items
        rejectionReason: item.rejectionReason,
        createdAt: item.createdAt,
        type: 'resale',
      });
    });

    // Fetch Scrap Requests
    const scrapRequests = await ScrapRequest.find({ username: username });
    scrapRequests.forEach(item => {
      userRequests[item.status]?.push({
        _id: item._id,
        itemName: item.itemDescription, // Assuming 'itemDescription' is the item name for ScrapRequest
        status: item.status,
        rejectionReason: item.rejectionReason,
        createdAt: item.createdAt,
        type: 'scrap',
      });
    });

    // Fetch Business Offers (assuming 'Offer' model from 'offer.js')
    const businessOffers = await Offer.find({ username: username });
    businessOffers.forEach(item => {
      userRequests[item.status]?.push({
        _id: item._id,
        itemName: item.itemType, // FIX: Corrected from 'title' to 'itemType'
        status: item.status,
        rejectionReason: item.rejectionReason,
        createdAt: item.createdAt,
        type: 'business',
      });
    });

    // Fetch NGO Offers (assuming 'NgoOffer' model from 'ngoOffer.js')
    const ngoOffers = await NgoOffer.find({ username: username });
    ngoOffers.forEach(item => {
      userRequests[item.status]?.push({
        _id: item._id,
        itemName: item.itemType,
        itemStatus: item.itemStatus,
        rejectionReason: item.rejectionReason,
        createdAt: item.createdAt,
        type: 'ngo',
      });
    });

    return NextResponse.json(userRequests, { status: 200 });

  } catch (error) {
    console.error('Failed to fetch user requests:', error);
    return NextResponse.json(
      { message: 'Failed to fetch user requests', error: error.message },
      { status: 500 }
    );
  }
}