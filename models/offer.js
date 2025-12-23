import mongoose from 'mongoose';

const OfferSchema = new mongoose.Schema({
  fullName: { // Corresponds to formData.fullName
    type: String,
    required: [true, 'Full name is required']
  },
  phoneNumber: { // Corresponds to formData.phoneNumber
    type: String,
    required: [true, 'Phone number is required']
  },
  itemType: { // Corresponds to formData.itemType
    type: String,
    required: [true, 'Item type is required']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: 1
  },
  unit: { // Corresponds to formData.unit
    type: String,
    required: [true, 'Unit is required']
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  pickupLocation: { // Corresponds to formData.pickupLocation
    type: String,
    required: [true, 'Pickup location is required']
  },
  businessId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Business ID is required']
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
  businessStatus: { // FIX: Added businessStatus field
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending',
    index: true,
  },
  rejectionReason: {
    type: String,
  },
});

// Check if the model is already defined to prevent overwriting
const Offer = mongoose.models.Offer || mongoose.model('Offer', OfferSchema);

export default Offer;