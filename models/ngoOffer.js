import mongoose from 'mongoose';

const NgoOfferSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Full name is required']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required']
  },
  itemType: { // What type of item is being offered to the NGO
    type: String,
    required: [true, 'Item type is required']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: 1
  },
  unit: {
    type: String,
    required: [true, 'Unit is required']
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  pickupLocation: { // Where the NGO can pick up the item
    type: String,
    required: [true, 'Pickup location is required']
  },
  ngoId: { // Reference to the NGO (User model)
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'NGO ID is required']
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    index: true,
  },
  ngoStatus: { // NEW: Add ngoStatus field
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending',
    index: true,
  },
  rejectionReason: {
    type: String,
  },
});

const NgoOffer = mongoose.models.NgoOffer || mongoose.model('NgoOffer', NgoOfferSchema);

export default NgoOffer;