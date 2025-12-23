import mongoose from 'mongoose';

const ResaleItemSchema = new mongoose.Schema({
  itemName: { type: String, required: true },
  category: { type: String, required: true, index: true }, // Added index
  // NEW: Added price and negotiable fields
  price: { type: Number, required: true },
  negotiable: { type: Boolean, default: false },
  // NEW: Added condition field
  condition: { type: String, enum: ['New', 'Used - Like New', 'Used - Good', 'Used - Fair'], required: true },
  // NEW: Added pickupLocation field with index
  pickupLocation: { type: String, required: true, index: true },
  // NEW: Added optional details
  brand: { type: String },
  color: { type: String },
  weight: { type: Number },
  approxWeight: { type: String, enum: ['Light', 'Medium', 'Heavy'] },
  // NEW: Category-specific fields (optional)
  electronicsType: { type: String },
  model: { type: String },
  year: { type: Number },
  clothingSize: { type: String, enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
  dressType: { type: String, enum: ['Casual', 'Formal', 'Party', 'Ethnic', 'Sportswear'] },
  clothingMaterial: { type: String },
  suitcaseSize: { type: String, enum: ['Carry-on', 'Medium', 'Large', 'Extra Large'] },
  suitcaseMaterial: { type: String },

  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
  itemStatus: { type: String,enum: ['pending', 'sold','available'],default: 'available',index: true },
  
  rejectionReason: { type: String },
  imageUrl: { type: String }, // This covers your 'image' field
  description: { type: String },
  createdAt: { type: Date, default: Date.now },
  username: { type: String, index: true }, // Added index
  buyerUsername: { // NEW: To store the username of the buyer
    type: String,
    default: null,
  },
  inCartBy: { // NEW: To store the username of the user who has this item in their cart
    type: String,
    default: null,
  },
}, {
  timestamps: true, // Automatically adds createdAt and updatedAt fields
  bufferTimeoutMS: 30000
});

// This is the crucial part for Next.js hot reloading and preventing OverwriteModelError
// It checks if the model already exists before defining it.
export default mongoose.models.ResaleItem || mongoose.model('ResaleItem', ResaleItemSchema);