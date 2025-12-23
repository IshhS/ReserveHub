import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
// You would import your Comment, Report, Message models here
// import Comment from 'c:/Users/ISHITA SINGH/OneDrive/Desktop/reservehub/models/Comment';
// import Report from 'c:/Users/ISHITA SINGH/OneDrive/Desktop/reservehub/models/Report';
// import Message from 'c:/Users/ISHITA SINGH/OneDrive/Desktop/reservehub/models/Message';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();

  try {
    // This is a placeholder. In a real application, you would fetch data
    // from your actual Comment, Report, or Message models.
    // For now, returning mock data.
    const mockActivities = [
      {
        _id: '65c7a3d2b1e9f8a7c6d5e4f3',
        type: 'comment',
        content: 'This is a test comment on a listing.',
        user: 'user123',
        target: 'listingABC',
        status: 'pending',
        createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      },
      {
        _id: '65c7a3d2b1e9f8a7c6d5e4f4',
        type: 'report',
        content: 'User "spammy" is posting inappropriate content.',
        user: 'moderator_user',
        target: 'user_spammy',
        status: 'pending',
        createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
      },
      {
        _id: '65c7a3d2b1e9f8a7c6d5e4f5',
        type: 'message',
        content: 'Hello, I am interested in your vintage lamp.',
        user: 'buyer_user',
        target: 'seller_user',
        status: 'reviewed',
        createdAt: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
      },
    ];

    // In a real scenario, you would combine and sort actual data:
    // const comments = await Comment.find({ status: 'pending' });
    // const reports = await Report.find({ status: 'pending' });
    // const messages = await Message.find({ status: 'pending' });
    // const activities = [...comments, ...reports, ...messages].sort((a, b) => b.createdAt - a.createdAt);

    return NextResponse.json({ activities: mockActivities }, { status: 200 });
  } catch (error) {
    console.error('Error fetching community activities:', error);
    return NextResponse.json({ message: 'Failed to fetch community activities' }, { status: 500 });
  }
}