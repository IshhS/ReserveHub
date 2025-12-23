import dbConnect from "c:/Users/Ishit/Desktop/reservehub/lib/dbConnect";
import User from "c:/Users/Ishit/Desktop/reservehub/models/User.js";
import { NextResponse } from "next/server";

// GET: /api/user/list
export async function GET(request) {
  await dbConnect();
  try {
    const users = await User.find({}, 'name username role email phoneNumber');
    return NextResponse.json({
      success: true,
      data: users
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}