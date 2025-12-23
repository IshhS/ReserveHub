import dbConnect from "c:/Users/Ishit/Desktop/reservehub/lib/dbConnect";
import ResaleItem from "c:/Users/Ishit/Desktop/reservehub/models/ResaleItem.js";
import ScrapRequest from "c:/Users/Ishit/Desktop/reservehub/models/ScrapRequest.js";
import Business from "c:/Users/Ishit/Desktop/reservehub/models/offer.js";
import NgoOffer from "c:/Users/Ishit/Desktop/reservehub/models/ngoOffer.js";
import Approval from "c:/Users/Ishit/Desktop/reservehub/models/Approve.js";
import User from "c:/Users/Ishit/Desktop/reservehub/models/User.js";
import { NextResponse } from "next/server";

// GET: /api/user?username=misbaah OR /api/user (list all users)
export async function GET(request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');
    if (username) {
      const user = await User.findOne({ username });
      if (!user) {
        return NextResponse.json({ success: false, message: 'User not found.' }, { status: 404 });
      }
      // Return only safe public fields
      return NextResponse.json({
        success: true,
        data: {
          name: user.name,
          username: user.username,
          role: user.role,
          email: user.email,
          phone: user.phone,
          // Add other public fields as needed
        }
      }, { status: 200 });
    } else {
      // List all users
      const users = await User.find({}, 'name username role email phone'); // Only select safe fields
      return NextResponse.json({
        success: true,
        data: users
      }, { status: 200 });
    }
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}