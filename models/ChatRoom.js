import mongoose from 'mongoose';

const ChatRoomSchema = new mongoose.Schema({
  participants: [{
    type: String, // Store usernames of participants
    required: true,
  }],
  itemRef: { // Reference to the item/request this chat is about
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'itemCategory', // This tells Mongoose to use the 'itemCategory' field to determine which model to reference
  },
  itemCategory: { // To differentiate between resale, scrap, business, ngo
    type: String,
    enum: ['ResaleItem', 'ScrapRequest', 'Offer', 'NgoOffer'], // MODIFIED: Use model names as enum values
    required: true,
  },
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Ensure unique chat rooms for a given item and set of participants
ChatRoomSchema.index({ itemRef: 1, participants: 1 }, { unique: true });

export default mongoose.models.ChatRoom || mongoose.model('ChatRoom', ChatRoomSchema);