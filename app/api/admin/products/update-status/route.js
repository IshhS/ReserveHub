import dbConnect from "C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js";
import Business from "C:/Users/Ishit/Desktop/reservehub/models/offer.js"; // Business offers
import User from "C:/Users/Ishit/Desktop/reservehub/models/user.js";
import ScrapRequest from "C:/Users/Ishit/Desktop/reservehub/models/scrapRequest.js";
import ResaleItem from "C:/Users/Ishit/Desktop/reservehub/models/resaleitem.js";
import NgoOffer from "C:/Users/Ishit/Desktop/reservehub/models/NgoOffer.js";
import { NextResponse } from "next/server";

// Removed duplicate import of User here
// import User from "@/models/User.js";

import {
  sendNgoApprovalEmail,
  sendResaleApprovalEmail,
  sendScrapApprovalEmail,
  sendBusinessApprovalEmail,
} from "@/lib/email.js";

export async function POST(request) {
  await dbConnect();

  let type = "unknown";

  try {
    const body = await request.json();
    const {
      id,
      type: requestType,
      status,
      rejectionReason,
    } = body;

    if (requestType) {
      type = requestType;
    }

    if (!id || !type || !status) {
      return NextResponse.json(
        { message: "ID, type, and status are required" },
        { status: 400 }
      );
    }

    let Model;
    switch (type) {
      case "resale":
        Model = ResaleItem;
        break;
      case "scrap":
        Model = ScrapRequest;
        break;
      case "business":
        Model = Business;
        break;
      case "ngo":
        Model = NgoOffer;
        break;
      default:
        return NextResponse.json(
          { message: "Invalid listing type" },
          { status: 400 }
        );
    }

    const updateData = { status };
    if (status === "rejected") {
      updateData.rejectionReason = rejectionReason || "";
    } else {
      updateData.rejectionReason = "";
    }

    const updatedListing = await Model.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedListing) {
      return NextResponse.json(
        { message: `${type} listing not found` },  // Fix: add backticks here
        { status: 404 }
      );
    }

    // 🔔 NGO: send email on approval
    if (type === "ngo" && status === "approved") {
      try {
        const offer = await NgoOffer.findById(id).populate("ngoId");

        if (offer && offer.ngoId) {
          const ngoUser = offer.ngoId;

          await sendNgoApprovalEmail({
            ngoUser,
            offer,
          });
        } else {
          console.warn(
            "Approved NGO offer has no ngoId linked, skipping email."
          );
        }
      } catch (emailError) {
        console.error("Failed to send NGO approval email:", emailError);
      }
    }

    // 🔔 RESALE: send email to customer on approval
    if (type === "resale" && status === "approved") {
      try {
        const item = await ResaleItem.findById(id);

        if (!item) {
          console.warn("Resale item not found for email sending.");
        } else {
          let customerUser = null;

          // ResaleItem me sirf username stored hai
          if (item.username) {
            customerUser = await User.findOne({ username: item.username });
          }

          if (customerUser && customerUser.email) {
            await sendResaleApprovalEmail({
              customerUser,
              item,
            });
          } else {
            console.warn(
              `Approved resale item username=${item.username} skipping email.`  // Fix: add backticks here
            );
          }
        }
      } catch (emailError) {
        console.error("Failed to send resale approval email:", emailError);
      }
    }

    // 🔔 SCRAP: send email to scrap dealer on approval
    if (type === "scrap" && status === "approved") {
      try {
        const requestDoc = await ScrapRequest.findById(id).populate("dealerId");

        if (requestDoc && requestDoc.dealerId && requestDoc.dealerId.email) {
          const dealerUser = requestDoc.dealerId;

          await sendScrapApprovalEmail({
            dealerUser,
            request: requestDoc,
          });
        } else {
          console.warn(
            "Approved scrap request has no dealerId with email, skipping email."
          );
        }
      } catch (emailError) {
        console.error("Failed to send scrap approval email:", emailError);
      }
    }

    // 🔔 BUSINESS: send email to business user on approval
    if (type === "business" && status === "approved") {
      try {
        const offer = await Business.findById(id).populate("businessId");

        if (offer && offer.businessId && offer.businessId.email) {
          const businessUser = offer.businessId;

          await sendBusinessApprovalEmail({
            businessUser,
            offer,
          });
        } else {
          console.warn(
            "Approved business offer has no businessId with email, skipping email."
          );
        }
      } catch (emailError) {
        console.error("Failed to send business approval email:", emailError);
      }
    }

    return NextResponse.json(
      {
        message: `${type} listing updated successfully`,  // Fix: add backticks here
        listing: updatedListing,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error(`Error updating listing of type ${type}:`, error);  // Fix: add backticks here
    let errorMessage = "Failed to update listing.";
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}