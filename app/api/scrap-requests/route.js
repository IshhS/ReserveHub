import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import ScrapRequest from 'C:/Users/Ishit/Desktop/reservehub/models/ScrapRequest.js';
import { NextResponse } from 'next/server';

export async function GET(request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(request.url);
    const dealerName = searchParams.get('dealerName');
    const status = searchParams.get('status'); // e.g., 'approved' for pending
    const dealerStatus = searchParams.get('dealerStatus'); // e.g., 'pending', 'rejected'

    if (!dealerName) {
      return NextResponse.json({ success: false, message: 'Dealer name is required.' }, { status: 400 });
    }

    const query = { dealerName: dealerName };

    if (status) {
      query.status = status;
    }
    if (dealerStatus) {
      query.dealerStatus = dealerStatus;
    }

    const requests = await ScrapRequest.find(query).sort({ requestedAt: -1 });

    return NextResponse.json({ success: true, requests }, { status: 200 });
  } catch (error) {
    console.error('Error fetching scrap requests:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch scrap requests.', error: error.message }, { status: 500 });
  }
}