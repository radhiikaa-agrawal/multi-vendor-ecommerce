import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    storeName: { type: String, required: true, trim: true },
    storeDescription: { type: String, default: "" },
    logo: { type: String, default: "" },
    banner: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    isApproved: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    totalEarnings: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    totalProducts: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
    categories: [String],
    socialLinks: {
      website: String,
      instagram: String,
      facebook: String,
    },
  },
  { timestamps: true }
);

const Vendor = mongoose.model("Vendor", vendorSchema);
export default Vendor;
