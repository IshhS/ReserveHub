import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Please provide a username'],
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password should be at least 6 characters'],
  },
  role: {
    type: String,
    enum: ['Customer', 'Dealer', 'Business', 'NGO', 'Admin'], // 'Business' is correctly listed here
    required: [true, 'Please specify user role'],
  },
  phoneNumber: {
    type: String,
    trim: true,
  },
  location: {
    type: String,
    trim: true,
  },
  coordinates: {
    type: String,
    trim: true,
  },
  // Business specific fields
  name: {
    type: String,
    trim: true,
  },
  contactPerson: {
    type: String,
    trim: true,
  },
  contactEmail: {
    type: String,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid contact email'],
  },
  serviceArea: {
    type: String,
    trim: true,
  },
  productsCollected: {
    type: [String],
    default: [],
  },
  description: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  status: { type: String, enum: ['pending', 'verified', 'deactivated'], default: 'pending' },
  uploadedFiles: [
    {
      filename: { type: String, required: true },
      url: { type: String, required: true },
      uploadedAt: { type: Date, default: Date.now }
    }
  ],
});

// Add any methods or middleware here if needed

export default mongoose.models.User || mongoose.model('User', userSchema);