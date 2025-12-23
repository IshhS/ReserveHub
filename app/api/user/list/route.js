import dbConnect from "c:/Users/Ishit/Desktop/reservehub/lib/dbConnect";
import User from "c:/Users/Ishit/Desktop/reservehub/models/User.js";
import { NextResponse } from "next/server";

// GET: /api/user/list
// This route fetches users with specific roles (Customer, Dealer, Business, NGO)
// and returns their public details.
export async function GET(request) {
  // Attempt to connect to the database. This is where the timeout often occurs.
  try {
    await dbConnect();
  } catch (dbError) {
    console.error("Database connection error in /api/user/list:", dbError);
    return NextResponse.json({ success: false, message: "Failed to connect to database." }, { status: 500 });
  }

  try {
    // Define the roles to include in the list
    const allowedRoles = ['Customer', 'Dealer', 'Business', 'NGO'];

    // Find users with roles in the allowedRoles array, explicitly selecting public fields
    const users = await User.find(
      { role: { $in: allowedRoles } }, // Filter by roles
      '_id name username role email phoneNumber' // Select only public fields for security and efficiency
    );

    return NextResponse.json({
      success: true,
      data: users
    }, { status: 200 });
  } catch (error) {
    // Log any errors that occur during the database query
    console.error("Error fetching user list from MongoDB:", error);
    return NextResponse.json({ success: false, message: error.message || 'An unknown error occurred while fetching users.' }, { status: 500 });
  }
}