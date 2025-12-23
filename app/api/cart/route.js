import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import ResaleItem from 'C:/Users/Ishit/Desktop/reservehub/models/ResaleItem.js';
import { NextResponse } from 'next/server';

// GET: Fetch items in the current user's cart
export async function GET(request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username'); // Get the username from query params

    if (!username) {
      return NextResponse.json({ success: false, message: 'Username is required to fetch cart items.' }, { status: 400 });
    }

    // Find items that are in the cart of the specified user
    const cartItems = await ResaleItem.find({ inCartBy: username, itemStatus: 'in_cart' }).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: cartItems }, { status: 200 });
  } catch (error) {
    console.error('Error fetching cart items:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch cart items.', error: error.message }, { status: 500 });
  }
}

// POST: Add an item to the cart
export async function POST(request) {
  await dbConnect();
  try {
    const { itemId, username } = await request.json();

    if (!itemId || !username) {
      return NextResponse.json({ success: false, message: 'Item ID and username are required to add to cart.' }, { status: 400 });
    }

    const item = await ResaleItem.findById(itemId);

    if (!item) {
      return NextResponse.json({ success: false, message: 'Item not found.' }, { status: 404 });
    }

    if (item.itemStatus !== 'available') {
      return NextResponse.json({ success: false, message: 'Item is not available for purchase or already in another cart.' }, { status: 400 });
    }

    // Update item status to 'in_cart' and assign to the user
    const updatedItem = await ResaleItem.findByIdAndUpdate(
      itemId,
      { itemStatus: 'in_cart', inCartBy: username },
      { new: true, runValidators: true }
    );

    return NextResponse.json({ success: true, message: 'Item added to cart successfully!', data: updatedItem }, { status: 200 });
  } catch (error) {
    console.error('Error adding item to cart:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return NextResponse.json(
        { success: false, message: 'Validation Error', errors: messages },
        { status: 400 }
      );
    }
    return NextResponse.json({ success: false, message: 'Failed to add item to cart.', error: error.message }, { status: 500 });
  }
}

// DELETE: Remove an item from the cart
export async function DELETE(request) {
  await dbConnect();
  try {
    const { itemId, username } = await request.json(); // Expect itemId and username to verify ownership

    if (!itemId || !username) {
      return NextResponse.json({ success: false, message: 'Item ID and username are required to remove from cart.' }, { status: 400 });
    }

    // Find the item and ensure it's in this user's cart before removing
    const item = await ResaleItem.findOne({ _id: itemId, inCartBy: username, itemStatus: 'in_cart' });

    if (!item) {
      return NextResponse.json({ success: false, message: 'Item not found in your cart or already removed.' }, { status: 404 });
    }

    // Update item status back to 'available' and clear inCartBy
    const updatedItem = await ResaleItem.findByIdAndUpdate(
      itemId,
      { itemStatus: 'available', inCartBy: null },
      { new: true, runValidators: true }
    );

    return NextResponse.json({ success: true, message: 'Item removed from cart successfully!', data: updatedItem }, { status: 200 });
  } catch (error) {
    console.error('Error removing item from cart:', error);
    return NextResponse.json({ success: false, message: 'Failed to remove item from cart.', error: error.message }, { status: 500 });
  }
}