import mongoose from 'mongoose';

const ScrapRequestSchema = new mongoose.Schema({
  userId: { // The ID of the user making the request
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required for the scrap request.'],
  },
  dealerId: { // The ID of the scrap dealer receiving the request
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Assuming dealers are also Users
    required: [true, 'Dealer ID is required for the scrap request.'],
  },
  userName: { // For easier display without populating User
    type: String,
    required: [true, 'User name is required.'],
  },
  dealerName: { // For easier display without populating User
    type: String,
    required: [true, 'Dealer name is required.'],
  },
  fullName: { // The full name of the user making the request
    type: String,
    required: [true, 'Full name is required.'],
    maxlength: [100, 'Full Name cannot be more than 100 characters'],
  },
  phoneNumber: { // The phone number of the user making the request
    type: String,
    required: [true, 'Phone number is required.'],
    maxlength: [20, 'Phone Number cannot be more than 20 characters'],
  },
  itemType: { // e.g., Plastic, Metal, Paper
    type: String,
    required: [true, 'Please specify the type of scrap item.'],
  },
  itemCategory: { // NEW: To categorize the request type (scrap, resale, business, ngo)
    type: String,
    enum: ['scrap', 'resale', 'business', 'ngo'],
    default: 'scrap', // Assuming most requests are scrap by default, adjust as needed
    required: [true, 'Item category is required.'],
  },
  quantity: {
    type: Number,
    required: [true, 'Please provide the quantity.'],
    min: [1, 'Quantity must be at least 1.'],
  },
  unit: { // e.g., kg, piece, liter
    type: String,
    required: [true, 'Please provide the unit of quantity.'],
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters'],
  },
  pickupLocation: {
    type: String,
    required: [true, 'Please provide the pickup location.'],
  },
  imageUrl: {
    type: String,
    default: '',
  },
  status: { // e.g., pending, approved, rejected, accepted, completed, claimed
    type: String,
    enum: ['pending', 'approved', 'rejected', 'accepted', 'completed', 'claimed'],
    default: 'pending',
    index: true,
  },
  dealerStatus: { // NEW: Status from the scrap dealer's perspective
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending', // Removed default to make it truly optional until assigned
    index: true,
    // This field will be set to 'pending' when an admin approves and assigns the request to a dealer.
    // It will then be updated by the dealer's actions (accept/reject).
    // It's optional because a request might not yet be assigned to a dealer.
  },
  stage: { // NEW: To track the current stage of the request
    type: String,
    enum: ['admin', 'scrapDealer', 'customer', 'closed'],
    default: 'admin', // Every new request starts at the 'admin' stage
    index: true,
  },
  approvedByAdmin: { // NEW: To track admin approval
    type: Boolean,
    default: false,
  },
  approvedByScrapDealer: { // NEW: To track scrap dealer approval
    type: Boolean,
    default: false,
  },
  rejectionReason: {
    type: String,
  },
  requestedAt: {
    type: Date,
    default: Date.now,
  },
}, { bufferTimeoutMS: 30000 });
export default mongoose.models.ScrapRequest || mongoose.model('ScrapRequest', ScrapRequestSchema);