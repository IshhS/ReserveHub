import mongoose, { Schema, models, model, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  username: string;
  password: string;
  role: 'Customer' | 'Business' | 'ScrapDealer' | 'Admin' | 'NGO';
  matchPassword: (enteredPassword: string) => Promise<boolean>; // Add this line to the interface
}

const UserSchema = new Schema<IUser>({
  username: {
    type: String,
    required: [true, 'Please provide a username'],
    unique: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
  },
  role: {
    type: String,
    enum: ['Customer', 'Business', 'ScrapDealer', 'Admin', 'NGO'],
    required: [true, 'Please provide a role'],
  },
}, {
  timestamps: true, // Adds createdAt and updatedAt fields
});

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare password - THIS IS CRUCIAL FOR THE ERROR YOU'RE SEEING
UserSchema.methods.matchPassword = async function (enteredPassword: string) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = models.User || model<IUser>('User', UserSchema);

export default User;