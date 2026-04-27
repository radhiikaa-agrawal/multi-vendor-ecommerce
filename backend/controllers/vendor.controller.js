import Vendor from "../models/vendor.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import User from "../models/user.model.js";

export const registerVendor = async (req, res) => {
  try {
    const existingVendor = await Vendor.findOne({ userId: req.user._id });
    if (existingVendor) {
      return res.status(400).json({ success: false, message: "You already have a vendor profile" });
    }
    const vendor = await Vendor.create({ userId: req.user._id, ...req.body });
    await User.findByIdAndUpdate(req.user._id, { role: "vendor" });
    res.status(201).json({ success: true, message: "Vendor application submitted. Awaiting admin approval.", vendor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getVendorProfile = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id }).populate("userId", "name email avatar");
    if (!vendor) return res.status(404).json({ success: false, message: "Vendor profile not found" });
    res.json({ success: true, vendor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateVendorProfile = async (req, res) => {
  try {
    const vendor = await Vendor.findOneAndUpdate({ userId: req.user._id }, req.body, { new: true });
    if (!vendor) return res.status(404).json({ success: false, message: "Vendor not found" });
    res.json({ success: true, message: "Profile updated", vendor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getVendorDashboard = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: "Vendor not found" });

    const totalProducts = await Product.countDocuments({ vendorId: vendor._id, isActive: true });
    const orders = await Order.find({ "items.vendorId": vendor._id });
    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter((o) => o.paymentStatus === "paid")
      .reduce((acc, o) => {
        const items = o.items.filter((i) => i.vendorId.toString() === vendor._id.toString());
        return acc + items.reduce((s, i) => s + i.price * i.quantity, 0);
      }, 0);

    const recentOrders = await Order.find({ "items.vendorId": vendor._id })
      .sort({ createdAt: -1 }).limit(5).populate("customerId", "name email");

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyRevenue = await Order.aggregate([
      { $match: { "items.vendorId": vendor._id, paymentStatus: "paid", createdAt: { $gte: sixMonthsAgo } } },
      { $unwind: "$items" },
      { $match: { "items.vendorId": vendor._id } },
      { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.json({ success: true, stats: { totalProducts, totalOrders, totalRevenue, rating: vendor.rating }, recentOrders, monthlyRevenue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getVendorProducts = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: "Vendor not found" });
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments({ vendorId: vendor._id });
    const products = await Product.find({ vendorId: vendor._id }).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
    res.json({ success: true, products, pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getVendorOrders = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Order.countDocuments({ "items.vendorId": vendor._id });
    const orders = await Order.find({ "items.vendorId": vendor._id })
      .populate("customerId", "name email phone").sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
    res.json({ success: true, orders, pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllVendors = async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Vendor.countDocuments({ isApproved: true, isActive: true });
    const vendors = await Vendor.find({ isApproved: true, isActive: true })
      .select("-totalEarnings").populate("userId", "name avatar").skip(skip).limit(Number(limit));
    res.json({ success: true, vendors, pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
