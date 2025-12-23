const express = require('express');
const router = express.Router();

// Import your models
import Offer from "C:/Users/Ishit/Desktop/reservehub/models/offer.js";
import User from "C:/Users/Ishit/Desktop/reservehub/models/user.js";
import ScrapRequest from "C:/Users/Ishit/Desktop/reservehub/models/scrapRequest.js";
import ResaleItem from "C:/Users/Ishit/Desktop/reservehub/models/resaleitem.js";
import NgoOffer from "C:/Users/Ishit/Desktop/reservehub/models/NgoOffer.js";

// GET all products for a user by userId
router.get('/products/user/:userId', async (req, res) => {
  const userId = req.params.userId;

  try {
    // Fetch from all collections filtering by userId
    const resaleItems = await ResaleItem.find({ userId });
    const scrapRequests = await ScrapRequest.find({ userId });
    const offers = await Offer.find({ userId });
    const ngoOffers = await NgoOffer.find({ userId });

    // Normalize data to unified format
    const formatResale = resaleItems.map(item => ({
      _id: item._id,
      itemName: item.name,
      status: item.status,
      rejectionReason: item.rejectionReason,
      createdAt: item.createdAt,
      itemCategory: 'resale',
      description: item.description,
      quantity: item.quantity,
      contactInfo: item.contactInfo,
      approvedByAdmin: item.approvedByAdmin,
      receiverName: item.receiverName,
    }));

    const formatScrap = scrapRequests.map(item => ({
      _id: item._id,
      itemName: item.itemType,
      status: item.status,
      rejectionReason: item.rejectionReason,
      createdAt: item.requestedAt,
      itemCategory: 'scrap',
      description: item.description,
      quantity: item.quantity,
      contactInfo: item.contactInfo,
      approvedByAdmin: item.approvedByAdmin,
      approvedByScrapDealer: item.approvedByScrapDealer,
      receiverName: item.receiverName,
    }));

    const formatOffers = offers.map(item => ({
      _id: item._id,
      itemName: item.productName,
      status: item.status,
      rejectionReason: item.rejectionReason,
      createdAt: item.createdAt,
      itemCategory: 'business',
      description: item.description,
      quantity: item.quantity,
      contactInfo: item.contactInfo,
      approvedByAdmin: item.approvedByAdmin,
      approvedByBusiness: item.approvedByBusiness,
      receiverName: item.receiverName,
    }));

    const formatNgoOffers = ngoOffers.map(item => ({
      _id: item._id,
      itemName: item.productName,
      status: item.status,
      rejectionReason: item.rejectionReason,
      createdAt: item.createdAt,
      itemCategory: 'ngo',
      description: item.description,
      quantity: item.quantity,
      contactInfo: item.contactInfo,
      approvedByAdmin: item.approvedByAdmin,
      approvedByNgo: item.approvedByNgo,
      receiverName: item.receiverName,
    }));

    // Combine all
    const combined = [...formatResale, ...formatScrap, ...formatOffers, ...formatNgoOffers];

    res.json(combined);
  } catch (error) {
    console.error('Error fetching user products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;