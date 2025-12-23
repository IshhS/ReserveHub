import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import ChatRoom from 'C:/Users/Ishit/Desktop/reservehub/models/ChatRoom.js';
import Message from 'C:/Users/Ishit/Desktop/reservehub/models/Message.js';
// Import all models that can be referenced by ChatRoom
import ResaleItem from 'C:/Users/Ishit/Desktop/reservehub/models/ResaleItem.js';
import ScrapRequest from 'C:/Users/Ishit/Desktop/reservehub/models/ScrapRequest.js'; // Assuming this path
import Offer from 'C:/Users/Ishit/Desktop/reservehub/models/Offer.js'; // Assuming this path
import NgoOffer from 'C:/Users/Ishit/Desktop/reservehub/models/NgoOffer.js'; // Assuming this path
import { NextResponse } from 'next/server';

// GET: Fetch all chat rooms for a specific user
export async function GET(request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');

    if (!username) {
      return NextResponse.json({ success: false, message: 'Username is required.' }, { status: 400 });
    }

    // FIX: Populate itemRef dynamically based on itemCategory
    const chatRooms = await ChatRoom.find({ participants: username })
      .populate('lastMessage')
      .populate({
        path: 'itemRef',
        model: (doc) => doc.itemCategory, // Dynamically determine the model to populate
      })
      .sort({ updatedAt: -1 }); // Sort by most recent activity

    return NextResponse.json({ success: true, data: chatRooms }, { status: 200 });
  } catch (error) {
    console.error('Error fetching chat rooms:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch chat rooms.', error: error.message }, { status: 500 });
  }
}

// POST: Create a new chat room or return existing one
export async function POST(request) {
  await dbConnect();
  try {
    const { participant1, participant2, itemRefId, itemCategory } = await request.json();

    if (!participant1 || !participant2 || !itemRefId || !itemCategory) {
      return NextResponse.json({ success: false, message: 'Missing required fields.' }, { status: 400 });
    }

    // Ensure participants are sorted for consistent lookup
    const participants = [participant1, participant2].sort();

    // Check if a chat room already exists for this item and participants
    let chatRoom = await ChatRoom.findOne({
      itemRef: itemRefId,
      participants: { $all: participants },
      itemCategory: itemCategory,
    });

    if (chatRoom) {
      return NextResponse.json({ success: true, message: 'Existing chat room found.', data: chatRoom }, { status: 200 });
    }

    // If not, create a new chat room
    chatRoom = await ChatRoom.create({
      participants,
      itemRef: itemRefId,
      itemCategory,
    });

    return NextResponse.json({ success: true, message: 'Chat room created.', data: chatRoom }, { status: 201 });
  } catch (error) {
    console.error('Error creating chat room:', error);
    if (error.code === 11000) { // Duplicate key error
      return NextResponse.json({ success: false, message: 'A chat room for this item and participants already exists.' }, { status: 409 });
    }
    return NextResponse.json({ success: false, message: 'Failed to create chat room.', error: error.message }, { status: 500 });
  }
}