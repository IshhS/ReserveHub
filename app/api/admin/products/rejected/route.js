import dbConnect from "C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js";

import Business from "C:/Users/Ishit/Desktop/reservehub/models/offer.js"; // Business offers

import User from "C:/Users/Ishit/Desktop/reservehub/models/user.js";
import ScrapRequest from "C:/Users/Ishit/Desktop/reservehub/models/scrapRequest.js";

import ResaleItem from "C:/Users/Ishit/Desktop/reservehub/models/resaleitem.js";
import NgoOffer from "C:/Users/Ishit/Desktop/reservehub/models/NgoOffer.js";
import { NextResponse } from "next/server";

export async function GET() {
  await dbConnect();

  try {
    // Fetch rejected data in parallel
    const [rejectedResale, rejectedScrap, allBusiness, allNgo] = await Promise.all([
      ResaleItem.find({ status: "rejected" }),
      ScrapRequest.find({ status: "rejected" }),
      Business.find({}), // Fetch ALL business offers
      NgoOffer.find({}), // Fetch ALL NGO offers
    ]);

    // Filter business and NGO offers by status
    const rejectedBusiness = allBusiness.filter(offer => offer.status === "rejected");
    const rejectedNgo = allNgo.filter(ngo => ngo.status === "rejected");

    const listings = [];

    // 🟢 Map Resale Items
    rejectedResale.forEach((item) => {
      listings.push({
        _id: item._id.toString(),
        itemName: item.itemName || "N/A",
        category: item.category || "N/A",
        status: item.status,
        rejectionReason: item.rejectionReason || "",
        type: "resale",
        imageUrl: item.imageUrl || "",
        description: item.description || "No description",
        createdAt: item.createdAt?.toISOString() || new Date(0).toISOString(),
        username: item.username || "N/A",
      });
    });

    // 🟢 Map Scrap Requests
    rejectedScrap.forEach((item) => {
      listings.push({
        _id: item._id.toString(),
        itemName: item.itemType || "N/A",
        category: item.itemType || "N/A",
        status: item.status,
        rejectionReason: item.rejectionReason || "",
        type: "scrap",
        imageUrl: item.imageUrl || "",
        description: item.description || "No description",
        createdAt: item.requestedAt?.toISOString() || new Date(0).toISOString(),
        username: item.userName || item.fullName || "N/A",
      });
    });

    // 🟢 Map Business Offers (from 'offer.js')
    const businessListingsPromises = rejectedBusiness.map(async (offer) => {
      let requesterName = "N/A";
      if (offer.businessId) {
        try {
          const user = await User.findById(offer.businessId);
          if (user) {
            requesterName = user.fullName || user.username || "N/A";
          }
        } catch (userError) {
          console.error(`Error fetching user for businessId ${offer.businessId}:`, userError);
        }
      }

      return {
        _id: offer._id.toString(),
        itemName: offer.itemType ?? 'N/A',
        category: offer.itemType ?? 'N/A',
        phoneNumber: offer.phoneNumber ?? "N/A",
        description: offer.description ?? "No description",
        serviceArea: offer.pickupLocation ?? "N/A",
        productsCollected: offer.itemType ? [offer.itemType] : [],
        quantity: offer.quantity ?? 0,
        unit: offer.unit ?? 'N/A',
        pickupLocation: offer.pickupLocation ?? 'N/A',
        status: offer.status || "rejected", // Ensure status is set correctly
        rejectionReason: offer.rejectionReason || "",
        type: "business",
        createdAt: offer.createdAt?.toISOString() || new Date(0).toISOString(),
        username: offer.fullName ?? "N/A",
        requesterName: requesterName,
      };
    });

    const businessListings = await Promise.all(businessListingsPromises);
    listings.push(...businessListings);

    // 🟢 Map NGO Offers (from 'ngoOffer.js')
    const ngoListingsPromises = rejectedNgo.map(async (ngo) => {
      let offeredToUserName = "N/A";
      if (ngo.ngoId) {
        try {
          const user = await User.findById(ngo.ngoId);
          if (user) {
            offeredToUserName = user.fullName || user.username || "N/A";
          }
        } catch (userError) {
          console.error(`Error fetching user for ngoId (offeredTo) ${ngo.ngoId}:`, userError);
        }
      }

      return {
        _id: ngo._id.toString(),
        itemName: ngo.itemName || ngo.title || "N/A",
        category: ngo.category || "N/A",
        phoneNumber: ngo.phoneNumber || "N/A",
        description: ngo.description || ngo.shortDescription || "No description",
        imageUrl: ngo.imageUrl || ngo.thumbnail || "",
        status: ngo.status || "rejected", // Ensure status is set correctly
        rejectionReason: ngo.rejectionReason || "",
        type: "ngo",
        createdAt: ngo.createdAt?.toISOString() || new Date(0).toISOString(),
        username: ngo.username || ngo.requesterName || ngo.fullName || "N/A",
        offeredTo: offeredToUserName,
      };
    });

    const ngoListings = await Promise.all(ngoListingsPromises);
    listings.push(...ngoListings);

    // 🟣 Sort newest first
    listings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ listings }, { status: 200 });
  } catch (error) {
    console.error("❌ Error fetching rejected products:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { message: "Failed to fetch rejected products", error: errorMessage },
      { status: 500 }
    );
  }
}