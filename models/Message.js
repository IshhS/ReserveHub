import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  chatRoom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatRoom',
    required: true,
  },
  sender: {
    type: String, // Username of the sender
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  type: { // e.g., 'text', 'bid'
    type: String,
    enum: ['text', 'bid'],
    default: 'text',
  },
  bidAmount: { // Only applicable if type is 'bid'
    type: Number,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Message || mongoose.model('Message', MessageSchema);