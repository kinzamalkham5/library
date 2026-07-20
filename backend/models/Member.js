const mongoose = require('mongoose');


const memberSchema = new mongoose.Schema(
  {
    membershipId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, required: [true, 'Phone number is required'], trim: true },
    address: { type: String, trim: true },
    membershipType: {
      type: String,
      enum: ['Student', 'Faculty', 'General'],
      default: 'General',
    },
    idProofType: { type: String, trim: true, default: 'National ID' },
    idProofNumber: { type: String, trim: true },
    photo: { type: String, trim: true },
    joinDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['Active', 'Inactive', 'Blocked'], default: 'Active' },
    maxBooksAllowed: { type: Number, default: 3 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Member', memberSchema);
