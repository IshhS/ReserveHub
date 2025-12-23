import { NextResponse } from 'next/server';
import dbConnect from "C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js";
import User from "C:/Users/Ishit/Desktop/reservehub/models/User.js";
import bcrypt from 'bcryptjs'; // Assuming you use bcrypt for password hashing

export async function POST(request) {
  try {
    await dbConnect();
    const { email, password } = await request.json();

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    // Check if the user is deactivated
    if (user.status === 'deactivated') {
      return NextResponse.json({ message: 'Your account has been deactivated. Please contact support.' }, { status: 403 });
    }

    // Check if the user is pending verification (optional, depending on your flow)
    if (user.status === 'pending') {
      return NextResponse.json({ message: 'Your account is pending verification. Please wait for admin approval.' }, { status: 403 });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    // If all checks pass, user is verified and credentials are correct
    // Proceed to create a session, JWT, or whatever your authentication mechanism is
    // For example:
    // const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return NextResponse.json({ message: 'Login successful', user: { id: user._id, username: user.username, email: user.email, role: user.role } });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ message: 'An error occurred during login', error: error.message }, { status: 500 });
  }
}