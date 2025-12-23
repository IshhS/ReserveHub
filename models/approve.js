import mongoose from 'mongoose';

const ApprovalSchema = new mongoose.Schema({
  // Reference to the item that was approved or rejected
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true,
  },
  // Specifies which model the itemId refers to (e.g., 'ResaleItem', 'ScrapRequest')
  itemModel: {
    type: String,
    required: true,
    enum: ['ResaleItem', 'ScrapRequest', 'Offer', 'NgoOffer'], // Add other models that can be approved
  },
  // Reference to the user (e.g., Admin) who performed the approval/rejection
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Assuming the 'User' model represents administrators
    required: true,
  },
  // The action taken (e.g., 'approved', 'rejected')
  action: {
    type: String,
    enum: ['approved', 'rejected'],
    required: true,
  },
  // Optional reason for the action, particularly useful for rejections
  reason: {
    type: String,
  },
  // Timestamp of when the approval/rejection action occurred
  approvedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true, // Automatically adds createdAt and updatedAt fields
  bufferTimeoutMS: 30000
});

// This prevents Mongoose from overwriting the model if it's already defined
const Approval = mongoose.models.Approval || mongoose.model('Approval', ApprovalSchema);

export default Approval;