import User from "../models/user.model.js";
import Vendor from "../models/vendor.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";

export const getAdminDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "customer" });
    const totalVendors = await Vendor.countDocuments({ isApproved: true });
    const pendingVendors = await Vendor.countDocuments({ isApproved: false });
    const totalProducts = await Product.countDocuments({ isActive: true });
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyRevenue = await Order.aggregate([
      { $match: { paymentStatus: "paid", createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, revenue: { $sum: "$totalAmount" }, orders: { $sum: 1 } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const topProducts = await Product.find({ isActive: true }).sort({ soldCount: -1 }).limit(5).populate("vendorId", "storeName");
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(10).populate("customerId", "name email");

    res.json({
      success: true,
      stats: { totalUsers, totalVendors, pendingVendors, totalProducts, totalOrders, totalRevenue: totalRevenue[0]?.total || 0 },
      monthlyRevenue,
      topProducts,
      recentOrders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const filter = {};
    if (role) filter.role = role;
    if (search) filter.$or = [{ name: { $regex: search, $options: "i" } }, { email: { $regex: search, $options: "i" } }];
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).select("-password -refreshToken").sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
    res.json({ success: true, users, pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.role === "admin") return res.status(400).json({ success: false, message: "Cannot deactivate admin" });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? "activated" : "deactivated"}`, user: user.toJSON() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllVendorsAdmin = async (req, res) => {
  try {
    const { page = 1, limit = 20, approved } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const filter = {};
    if (approved !== undefined) filter.isApproved = approved === "true";
    const total = await Vendor.countDocuments(filter);
    const vendors = await Vendor.find(filter).populate("userId", "name email").sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
    res.json({ success: true, vendors, pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const approveVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true }).populate("userId", "name email");
    if (!vendor) return res.status(404).json({ success: false, message: "Vendor not found" });
    res.json({ success: true, message: "Vendor approved", vendor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const rejectVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, { isApproved: false, isActive: false }, { new: true });
    if (!vendor) return res.status(404).json({ success: false, message: "Vendor not found" });
    res.json({ success: true, message: "Vendor rejected" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllOrdersAdmin = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const filter = {};
    if (status) filter.orderStatus = status;
    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter).populate("customerId", "name email").sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
    res.json({ success: true, orders, pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProductAdmin = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Product deleted by admin" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
