import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/user.model.js";
import Vendor from "./models/vendor.model.js";
import Product from "./models/product.model.js";

dotenv.config();

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding products...");

    // 1. Find the demo vendor user
    const vendorUser = await User.findOne({ email: "vendor@demo.com" });
    if (!vendorUser) {
      console.error("❌ Vendor user not found! Run seed.js first.");
      process.exit(1);
    }

    // 2. Ensure Vendor profile exists
    let vendor = await Vendor.findOne({ userId: vendorUser._id });
    if (!vendor) {
      vendor = await Vendor.create({
        userId: vendorUser._id,
        storeName: "Demo Electronics & More",
        storeDescription: "Your one-stop shop for premium gadgets and apparel.",
        isApproved: true,
        categories: ["Electronics", "Fashion", "Books"],
      });
      console.log("✅ Created Vendor profile for demo user.");
    } else {
      vendor.isApproved = true;
      await vendor.save();
    }

    // 3. Clear existing products
    await Product.deleteMany({});
    console.log("Cleared existing products.");

    // 4. Create dummy products
    const dummyProducts = [
      {
        vendorId: vendor._id,
        name: "Wireless Noise-Cancelling Headphones",
        description: "Premium over-ear headphones with active noise cancellation and 30-hour battery life.",
        price: 15000,
        discountPrice: 12999,
        category: "Electronics",
        stock: 50,
        images: ["https://placehold.co/600x500/2a2a4e/6366f1?text=Headphones"],
        isFeatured: true,
        ratings: 4.8,
        numReviews: 120,
      },
      {
        vendorId: vendor._id,
        name: "Mechanical Gaming Keyboard",
        description: "RGB backlit mechanical keyboard with tactile blue switches and aluminum frame.",
        price: 8500,
        discountPrice: 7000,
        category: "Electronics",
        stock: 35,
        images: ["https://placehold.co/600x500/2a2a4e/ec4899?text=Keyboard"],
        isFeatured: true,
        ratings: 4.5,
        numReviews: 85,
      },
      {
        vendorId: vendor._id,
        name: "Men's Classic Leather Jacket",
        description: "Genuine leather jacket with a timeless design, perfect for any casual outing.",
        price: 12000,
        category: "Fashion",
        stock: 15,
        images: ["https://placehold.co/600x500/2a2a4e/10b981?text=Leather+Jacket"],
        isFeatured: false,
        ratings: 4.2,
        numReviews: 42,
      },
      {
        vendorId: vendor._id,
        name: "The Great Gatsby - Hardcover",
        description: "A beautiful hardcover edition of F. Scott Fitzgerald's classic novel.",
        price: 1200,
        category: "Books",
        stock: 100,
        images: ["https://placehold.co/600x500/2a2a4e/f59e0b?text=Book"],
        isFeatured: false,
        ratings: 4.9,
        numReviews: 310,
      },
      {
        vendorId: vendor._id,
        name: "4K Ultra HD Smart TV - 55 inch",
        description: "Stunning 4K resolution with built-in smart features and voice control.",
        price: 45000,
        discountPrice: 39999,
        category: "Electronics",
        stock: 10,
        images: ["https://placehold.co/600x500/2a2a4e/3b82f6?text=Smart+TV"],
        isFeatured: true,
        ratings: 4.7,
        numReviews: 215,
      },
      {
        vendorId: vendor._id,
        name: "Women's Running Shoes",
        description: "Lightweight and breathable running shoes designed for maximum comfort and performance.",
        price: 5500,
        discountPrice: 4800,
        category: "Sports",
        stock: 60,
        images: ["https://placehold.co/600x500/2a2a4e/8b5cf6?text=Running+Shoes"],
        isFeatured: true,
        ratings: 4.6,
        numReviews: 150,
      }
    ];

    await Product.insertMany(dummyProducts);
    
    // Update vendor product count
    vendor.totalProducts = dummyProducts.length;
    await vendor.save();

    console.log("✅ Successfully seeded 6 dummy products!");
    process.exit();
  } catch (error) {
    console.error("❌ Error seeding products:", error);
    process.exit(1);
  }
};

seedProducts();
