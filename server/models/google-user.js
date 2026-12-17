
const mongoose = require("mongoose");

const googleUserSchema = new mongoose.Schema(
  {
    googleId: { type: String, required: true, unique: true},
    name: { type: String, required: true, trim: true},
    email: { type: String, required: true, lowercase: true, trim: true},
    profileImage: { type: String, default: ""},
    authProvider: { type: String, enum: ["google"], default: "google"},
    mobile: { type: String, default: null},
    address: { type: String, default: null},
    country: { type: String, default: 'India'},
    village: { type: String, default: null},
    district: { type: String, default: null},
    state: { type: String, default: null},
    pincode: { type: String, default: null},
    role: { type: String, enum: ["farmer", "buyer"], default: 'farmer'},
    isVerified: { type: Boolean, default: true},
  },
  {timestamps: true}
);

googleUserSchema.index( { email: 1 }, { unique: true });

module.exports = mongoose.model("GoogleUser", googleUserSchema);
