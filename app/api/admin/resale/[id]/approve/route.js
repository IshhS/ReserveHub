import dbConnect from "C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js";
import ResaleItem from "C:/Users/Ishit/Desktop/reservehub/models/ResaleItem.js";
import ScrapRequest from "C:/Users/Ishit/Desktop/reservehub/models/ScrapRequest.js";
import Business from "C:/Users/Ishit/Desktop/reservehub/models/offer.js";
import NgoOffer from "C:/Users/Ishit/Desktop/reservehub/models/ngoOffer.js";
import Approval from "C:/Users/Ishit/Desktop/reservehub/models/Approve.js";
import User from "C:/Users/Ishit/Desktop/reservehub/models/User.js"; // Assuming you need to verify admin user
import { NextResponse } from "next/server";

// Helper function to get the correct model based on itemType
const getModel = (itemType) => {
  switch (itemType) {
    case 'resale':
      return ResaleItem;
    case 'scrap':
      return ScrapRequest;
    case 'business':
      return Business;
    case 'ngo':
      return NgoOffer;
    default:
      return null;
  }
};

// Helper function to get the model name string for Approval log
const getModelName = (itemType) => {
  switch (itemType) {
    case 'resale':
      return 'ResaleItem';
    case 'scrap':
      return 'ScrapRequest';
    case 'business':
      return 'Offer'; // Corresponds to 'offer.js' model name
    case 'ngo':
      return 'NgoOffer';
    default:
      return null;
  }
};

export async function PUT(request, { params }) {
  await dbConnect();
  const { itemId } = params; // Get item ID from the URL
  const { action, itemType, adminId, reason } = await request.json(); // 'action' can be 'approved' or 'rejected'

  // Basic validation
  if (!itemId || !itemType || !action || !adminId) {
    return NextResponse.json({ message: "Missing required fields: itemId, itemType, action, adminId" }, { status: 400 });
  }

  if (!['approved', 'rejected'].includes(action)) {
    return NextResponse.json({ message: "Invalid action. Must be 'approved' or 'rejected'." }, { status: 400 });
  }

  const Model = getModel(itemType);
  const ModelName = getModelName(itemType);

  if (!Model || !ModelName) {
    return NextResponse.json({ message: "Invalid itemType provided." }, { status: 400 });
  }

  try {
    // Optional: Verify if the adminId belongs to an actual admin user
    const adminUser = await User.findById(adminId);
    if (!adminUser || adminUser.role !== 'Admin') {
      return NextResponse.json({ message: "Unauthorized: Only administrators can perform this action." }, { status: 403 });
    }

    // 1. Update the item's status
    const updatedItem = await Model.findByIdAndUpdate(
      itemId,
      { status: action, rejectionReason: action === 'rejected' ? reason : null },
      { new: true, runValidators: true }
    );

    if (!updatedItem) {
      return NextResponse.json({ message: `${ModelName} not found.` }, { status: 404 });
    }

    // 2. Create an Approval log entry
    const approvalLog = await Approval.create({
      itemId: updatedItem._id,
      itemModel: ModelName,
      approvedBy: adminId,
      action: action,
      reason: reason,
    });

    return NextResponse.json(
      { message: `${ModelName} ${action} successfully.`, item: updatedItem, approvalLog },
      { status: 200 }
    );
  } catch (error) {
    console.error(`❌ Error processing ${action} for ${ModelName} ${itemId}:`, error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { message: `Failed to ${action} ${ModelName}.`, error: errorMessage },
      { status: 500 }
    );
  }
}