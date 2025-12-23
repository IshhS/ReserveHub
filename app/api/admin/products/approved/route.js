import dbConnect from "C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js";
import ResaleItem from "C:/Users/Ishit/Desktop/reservehub/models/ResaleItem.js";
import ScrapRequest from "C:/Users/Ishit/Desktop/reservehub/models/ScrapRequest.js";
import Business from "C:/Users/Ishit/Desktop/reservehub/models/offer.js"; // Business offers
import NgoOffer from "C:/Users/Ishit/Desktop/reservehub/models/ngoOffer.js"; // NGO offers
import User from "C:/Users/Ishit/Desktop/reservehub/models/User.js";
import { NextResponse } from "next/server";

export async function GET() {
  await dbConnect();

  try {
    // Fetch approved data in parallel
    const [approvedResale, approvedScrap, allBusiness, allNgo] = await Promise.all([
      ResaleItem.find({ status: "approved" }),
      ScrapRequest.find({ status: "approved" }),
      Business.find({}), // Fetch ALL business offers to filter by status later
      NgoOffer.find({}), // Fetch ALL NGO offers to filter by status later
    ]);

    // Filter business and NGO offers by 'approved' status
    const approvedBusiness = allBusiness.filter(offer => offer.status === "approved");
    const approvedNgo = allNgo.filter(ngo => ngo.status === "approved");

    const listings = [];

    // 🟢 Map Resale Items
    approvedResale.forEach((item) => {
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
    approvedScrap.forEach((item) => {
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
    const businessListingsPromises = approvedBusiness.map(async (offer) => {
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
        status: offer.status || "approved",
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
    const ngoListingsPromises = approvedNgo.map(async (ngo) => {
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
        status: ngo.status || "approved",
        dealerStatus: "pending",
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
    console.error("❌ Error fetching approved products:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { message: "Failed to fetch approved products", error: errorMessage },
      { status: 500 }
    );
  }
}