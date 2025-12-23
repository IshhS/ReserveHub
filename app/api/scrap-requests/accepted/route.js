import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import ScrapRequest from 'C:/Users/Ishit/Desktop/reservehub/models/ScrapRequest.js';
import { NextResponse } from 'next/server';

export async function GET(request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(request.url);
    const dealerName = searchParams.get('dealerName');

    if (!dealerName) {
      return NextResponse.json({ success: false, message: 'Dealer name is required.' }, { status: 400 });
    }

    // Fetch requests where dealerStatus is 'accepted' for the specific dealer
    const requests = await ScrapRequest.find({
      dealerName: dealerName,
      dealerStatus: 'accepted'
    }).sort({ requestedAt: -1 });

    return NextResponse.json({ success: true, requests }, { status: 200 });
  } catch (error) {
    console.error('Error fetching accepted scrap requests:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch accepted scrap requests.', error: error.message }, { status: 500 });
  }
}