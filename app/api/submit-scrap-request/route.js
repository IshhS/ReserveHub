import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import User from 'C:/Users/Ishit/Desktop/reservehub/models/User.js';
import ScrapRequest from 'C:/Users/Ishit/Desktop/reservehub/models/ScrapRequest.js';
import { NextResponse } from 'next/server'; // THIS LINE IS CRUCIAL

export async function GET() {
  try {
    await dbConnect(); // THIS IS WHERE dbConnect IS USED
    
    const dealers = await User.find({ role: "Dealer" })
      .select('username email phoneNumber location productsCollected') 
      .lean();
    
    const formattedDealers = dealers.map(dealer => ({
      id: dealer._id.toString(),
      name: dealer.username,
      contactEmail: dealer.email,
      phoneNumber: dealer.phoneNumber,
      serviceArea: dealer.location,
      productsCollected: dealer.productsCollected,
    }));
    
    return NextResponse.json({ dealers: formattedDealers });
  } catch (error) {
    console.error('Error fetching dealers:', error);
    return NextResponse.json( // THIS IS WHERE NextResponse IS USED
      { message: 'Failed to fetch dealers' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  await dbConnect();

  try {
    const formData = await request.formData();

    const userName = formData.get('userName');
    const dealerId = formData.get('dealerId');
    const dealerName = formData.get('dealerName');

    const user = await User.findOne({ username: userName });
    if (!user) {
      return NextResponse.json({ message: 'Requesting user not found.' }, { status: 404 });
    }

    const dealer = await User.findById(dealerId);
    if (!dealer || dealer.role !== 'Dealer') {
      return NextResponse.json({ message: 'Invalid dealer selected.' }, { status: 400 });
    }

    const fullName = formData.get('fullName');
    const phoneNumber = formData.get('phoneNumber');
    const itemType = formData.get('itemType');
    const quantity = parseFloat(formData.get('quantity'));
    const unit = formData.get('unit');
    const description = formData.get('description');
    const pickupLocation = formData.get('pickupLocation');
    const image = formData.get('image');
    let imageUrl = '';

    if (image) {
      console.log('Image received:', image.name);
    }

    const scrapRequestData = {
      userId: user._id,
      dealerId: dealerId,
      userName: userName,
      dealerName: dealerName,
      fullName: fullName,
      phoneNumber: phoneNumber,
      itemType,
      quantity,
      unit,
      description,
      pickupLocation,
      imageUrl,
      status: 'pending',
      dealerStatus: 'pending',
    };

    const newScrapRequest = await ScrapRequest.create(scrapRequestData);

    return NextResponse.json({ message: 'Scrap request submitted successfully!', request: newScrapRequest }, { status: 201 });

  } catch (error) {
    console.error('Error submitting scrap request:', error);
    return NextResponse.json(
      { message: error.message || 'Failed to submit scrap request' },
      { status: 500 }
    );
  }
}