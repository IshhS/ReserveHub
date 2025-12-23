import dbConnect from "C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js";
//import Business from "C:/Users/Ishit/Desktop/reservehub/models/offer.js"; /// Business offers
import Offer from "C:/Users/Ishit/Desktop/reservehub/models/offer.js";
import User from "C:/Users/Ishit/Desktop/reservehub/models/user.js";
import ScrapRequest from "C:/Users/Ishit/Desktop/reservehub/models/scrapRequest.js";
import ResaleItem from "C:/Users/Ishit/Desktop/reservehub/models/resaleitem.js";
import NgoOffer from "C:/Users/Ishit/Desktop/reservehub/models/NgoOffer.js";
import { NextResponse } from "next/server";

export default async function handler(req, res) {
  await dbConnect();

  try {
    // Fetch scrap requests
    const scrapRequests = await ScrapRequest.find({}).lean();

    // Fetch resale items
    const resaleItems = await ResaleItem.find({}).lean();

    // Fetch offers (business)
    const offers = await Offer.find({}).lean();

    // Fetch NGO offers
    const ngoOffers = await NgoOffer.find({}).lean();

    // Optionally fetch users if needed for receiver info
    const users = await User.find({}).lean();

    // Return all data separately
    res.status(200).json({
      success: true,
      scrapRequests,
      resaleItems,
      offers,
      ngoOffers,
      users,
    });
  } catch (error) {
    console.error('Error fetching product status:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
}