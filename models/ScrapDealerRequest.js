import mongoose from 'mongoose';

const ScrapDealerRequestSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required.'],
  },
  dealerName: { // NEW: Field to store the name of the selected dealer
    type: String,
    required: [true, 'Dealer Name is required.'],
  },
  fullName: {
    type: String,
    required: [true, 'Full Name is required.'],
    match: [/^[a-zA-Z\s]+$/, 'Full Name can only contain letters and spaces.'],
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone Number is required.'],
    match: [/^\d{10}$/, 'Phone Number must be 10 digits.'],
  },
  itemType: {
    type: String,
    required: [true, 'Item Type is required.'],
    enum: ['Plastic', 'Metal', 'Electronics', 'Paper', 'Other'], // Updated categories
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required.'],
    min: [1, 'Quantity must be at least 1.'],
  },
  unit: {
    type: String,
    required: [true, 'Unit is required.'],
    enum: ['kg', 'pieces', 'liters', 'bundles', 'other'],
  },
  description: {
    type: String,
    required: [true, 'Description is required.'],
    maxlength: [500, 'Description cannot be more than 500 characters.'],
  },
  pickupLocation: {
    type: String,
    required: [true, 'Pickup Location is required.'],
  },
  preferredDate: {
    type: Date,
    required: [true, 'Preferred Date is required.'],
  },
  preferredTime: {
    type: String, // Storing as string (hh:mm AM/PM)
    required: [true, 'Preferred Time is required.'],
  },
  imageUrl: { // Storing image as a URL or path for now
    type: String,
    required: false, // Optional
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.ScrapDealerRequest || mongoose.model('ScrapDealerRequest', ScrapDealerRequestSchema);