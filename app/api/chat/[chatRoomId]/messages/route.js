import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import ChatRoom from 'C:/Users/Ishit/Desktop/reservehub/models/ChatRoom.js';
import Message from 'C:/Users/Ishit/Desktop/reservehub/models/Message.js';
import { NextResponse } from 'next/server';

// GET: Fetch messages for a specific chat room
export async function GET(request, { params }) {
  await dbConnect();
  try {
    const { chatRoomId } = params;

    const messages = await Message.find({ chatRoom: chatRoomId })
      .sort({ createdAt: 1 }); // Sort by oldest first

    return NextResponse.json({ success: true, data: messages }, { status: 200 });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch messages.', error: error.message }, { status: 500 });
  }
}

// POST: Send a new message to a chat room
export async function POST(request, { params }) {
  await dbConnect();
  try {
    const { chatRoomId } = params;
    const { sender, content, type = 'text', bidAmount } = await request.json();

    if (!sender || !content) {
      return NextResponse.json({ success: false, message: 'Sender and content are required.' }, { status: 400 });
    }

    const chatRoom = await ChatRoom.findById(chatRoomId);
    if (!chatRoom) {
      return NextResponse.json({ success: false, message: 'Chat room not found.' }, { status: 404 });
    }

    const newMessage = await Message.create({
      chatRoom: chatRoomId,
      sender,
      content,
      type,
      bidAmount: type === 'bid' ? bidAmount : undefined,
    });

    // Update the lastMessage and updatedAt fields of the chat room
    await ChatRoom.findByIdAndUpdate(chatRoomId, {
      lastMessage: newMessage._id,
      updatedAt: Date.now(),
    });

    return NextResponse.json({ success: true, message: 'Message sent.', data: newMessage }, { status: 201 });
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json({ success: false, message: 'Failed to send message.', error: error.message }, { status: 500 });
  }
}