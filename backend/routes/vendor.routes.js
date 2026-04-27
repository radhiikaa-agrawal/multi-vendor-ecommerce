import express from "express";
import { registerVendor, getVendorProfile, updateVendorProfile, getVendorDashboard, getVendorProducts, getVendorOrders, getAllVendors } from "../controllers/vendor.controller.js";
import { protect, isVendor } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getAllVendors);
router.post("/register", protect, registerVendor);
router.get("/profile", protect, isVendor, getVendorProfile);
router.put("/profile", protect, isVendor, updateVendorProfile);
router.get("/dashboard", protect, isVendor, getVendorDashboard);
router.get("/products", protect, isVendor, getVendorProducts);
router.get("/orders", protect, isVendor, getVendorOrders);

export default router;
