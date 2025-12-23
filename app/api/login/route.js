// Corrected absolute paths for local Desktop project
import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import User from 'C:/Users/Ishit/Desktop/reservehub/models/User.js';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  // await dbConnect(); // OLD: This was outside the try block

  try {
    await dbConnect(); // NEW: Ensure dbConnect is within the try block for proper error handling
    const { username, password, role } = await request.json();

    if (!username || !password || !role) {
      const responseBody = { message: 'Missing required fields (username, password, role).' };
      console.log('DEBUG: Sending 400 response:', responseBody);
      return NextResponse.json(responseBody, { status: 400 });
    }

    const user = await User.findOne({ username }).select('+password');

    console.log('DEBUG: User fetched from DB:', user ? { _id: user._id, username: user.username, role: user.role, passwordExists: !!user.password } : 'null');

    if (!user) {
      console.log('DEBUG: User not found for username:', username);
      const responseBody = { message: 'Invalid username or password.' };
      console.log('DEBUG: Sending 401 response:', responseBody);
      return NextResponse.json(responseBody, { status: 401 });
    }

    // NEW: Prevent login if user status is 'deactivated'
    if (user.status && user.status.toLowerCase() === 'deactivated') {
      console.log('DEBUG: User account is deactivated:', username);
      const responseBody = { message: 'Your account has been deactivated. Please contact support.' };
      console.log('DEBUG: Sending 403 response:', responseBody);
      return NextResponse.json(responseBody, { status: 403 });
    }

    if (typeof user.password !== 'string' || user.password.length === 0) {
      console.log('DEBUG: User found, but password property is invalid or missing for username:', username, 'Password value:', user.password);
      const responseBody = { message: 'Invalid username or password.' };
      console.log('DEBUG: Sending 401 response:', responseBody);
      return NextResponse.json(responseBody, { status: 401 });
    }

    console.log('DEBUG: Comparing password for user:', username);
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      console.log('DEBUG: Password comparison failed for user:', username);
      const responseBody = { message: 'Invalid username or password.' };
      console.log('DEBUG: Sending 401 response:', responseBody);
      return NextResponse.json(responseBody, { status: 401 });
    }

    if (user.role.toLowerCase() !== role.toLowerCase()) { // Ensure case-insensitive role comparison
      console.log('DEBUG: Role mismatch for user:', username, 'Requested role:', role, 'Actual role:', user.role);
      const responseBody = { message: `You are not authorized to log in as a ${role}. Your role is ${user.role}.` };
      console.log('DEBUG: Sending 403 response:', responseBody);
      return NextResponse.json(responseBody, { status: 403 });
    }

    const userResponse = { ...user.toObject() };
    delete userResponse.password;

    console.log('DEBUG: Login successful for user:', username);
    const successResponseBody = {
      message: 'Login successful!',
      user: {
        username: userResponse.username,
        role: userResponse.role,
      },
    };
    console.log('DEBUG: Sending 200 response:', successResponseBody);
    return NextResponse.json(successResponseBody, { status: 200 });

  } catch (error) {
    console.error('Login API error:', error);

    let errorMessage = 'Internal server error during login.';
    let statusCode = 500;

    if (error.name === 'MongooseError' && error.message.includes('buffering timed out')) {
      errorMessage = 'Database connection timed out. Please ensure MongoDB is running and accessible.';
      statusCode = 503;
    } else if (error.name === 'MongoNetworkError') {
      errorMessage = 'Could not connect to the database. Please check MongoDB server status and network.';
      statusCode = 503;
    } else if (error instanceof Error) {
        // NEW: Include the specific error message for better debugging
        errorMessage = `An unexpected error occurred: ${error.message}`;
        statusCode = 500;
    }

    const errorResponseBody = { message: errorMessage };
    console.log('DEBUG: Sending error response:', errorResponseBody, 'with status:', statusCode);
    return NextResponse.json(errorResponseBody, { status: statusCode });
  }
}