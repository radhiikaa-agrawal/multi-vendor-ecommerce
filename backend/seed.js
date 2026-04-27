import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/user.model.js";

dotenv.config();

const seedDemoAccounts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    // Clear existing users with demo emails
    await User.deleteMany({ email: { $in: ["admin@demo.com", "vendor@demo.com", "customer@demo.com"] } });

    const salt = await bcrypt.genSalt(10);
    
    const demoUsers = [
      {
        name: "Admin User",
        email: "admin@demo.com",
        password: await bcrypt.hash("admin123", salt),
        role: "admin",
      },
      {
        name: "Vendor Store",
        email: "vendor@demo.com",
        password: await bcrypt.hash("vendor123", salt),
        role: "vendor",
      },
      {
        name: "Jane Doe",
        email: "customer@demo.com",
        password: await bcrypt.hash("customer123", salt),
        role: "customer",
      }
    ];

    await User.insertMany(demoUsers);
    console.log("✅ Demo accounts successfully seeded!");
    process.exit();
  } catch (error) {
    console.error("Error seeding data:", error);
    process.exit(1);
  }
};

seedDemoAccounts();
