import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import ResaleItem from 'C:/Users/Ishit/Desktop/reservehub/models/ResaleItem.js';
import { NextResponse } from 'next/server';

import User from '@/models/User.js';

import {
  sendResaleSellerPaymentEmail,
  sendResaleBuyerPaymentEmail,
} from '@/lib/email.js';

export async function GET(request) {
  await dbConnect();
  try {
    // Fetch all items where status is 'approved' and itemStatus is 'available' for purchase
    const resaleItems = await ResaleItem.find({
      status: 'approved',
      itemStatus: 'available',
    }).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: resaleItems }, { status: 200 });
  } catch (error) {
    console.error('Error fetching resale items:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch resale items.', error: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  await dbConnect();
  try {
    const { id, itemStatus, buyerUsername } = await request.json(); // Extract buyerUsername too

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Item ID is required for update.' },
        { status: 400 }
      );
    }
    if (!itemStatus) {
      return NextResponse.json(
        { success: false, message: 'Item status is required for update.' },
        { status: 400 }
      );
    }

    // Pehle existing item lao taaki previousStatus pata chale
    const existingItem = await ResaleItem.findById(id);

    if (!existingItem) {
      return NextResponse.json(
        { success: false, message: 'Resale item not found.' },
        { status: 404 }
      );
    }

    const previousItemStatus = existingItem.itemStatus;

    // Update data prepare karo
    const updateData = { itemStatus };
    if (buyerUsername) {
      updateData.buyerUsername = buyerUsername;
    }

    const updatedItem = await ResaleItem.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedItem) {
      return NextResponse.json(
        { success: false, message: 'Resale item not found after update.' },
        { status: 404 }
      );
    }

    // ✅ Email trigger: sirf tab jab status abhi SOLD hua ho (pehle sold nahi tha)
    if (itemStatus === 'sold' && previousItemStatus !== 'sold') {
      try {
        // Seller user find karo from item.username
        let sellerUser = null;
        if (updatedItem.username) {
          sellerUser = await User.findOne({ username: updatedItem.username });
        }

        // Buyer user find karo from buyerUsername (body se) ya updatedItem.buyerUsername
        const buyerUserName = buyerUsername || updatedItem.buyerUsername;
        let buyerUser = null;
        if (buyerUserName) {
          buyerUser = await User.findOne({ username: buyerUserName });
        }

        if (sellerUser && buyerUser) {
          const amount = updatedItem.price;
          const transactionId = null; // agar baad me real txn ID ho to yaha se bhej sakti ho

          await Promise.all([
            sendResaleSellerPaymentEmail({
              sellerUser,
              buyerUser,
              item: updatedItem,
              amount,
              transactionId,
            }),
            sendResaleBuyerPaymentEmail({
              sellerUser,
              buyerUser,
              item: updatedItem,
              amount,
              transactionId,
            }),
          ]);
        } else {
          console.warn('Could not find seller or buyer for resale payment emails:', {
            sellerFound: !!sellerUser,
            buyerFound: !!buyerUser,
          });
        }
      } catch (emailError) {
        console.error('Error sending resale payment emails:', emailError);
        // Email fail ho jaye to bhi status update successful hi rahega
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: `Item status updated to ${itemStatus}.`,
        data: updatedItem,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating resale item status:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return NextResponse.json(
        { success: false, message: 'Validation Error', errors: messages },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to update resale item status.',
        error: error.message,
      },
      { status: 500 }
    );
  }
}