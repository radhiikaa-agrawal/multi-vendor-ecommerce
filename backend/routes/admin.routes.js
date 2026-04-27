import express from "express";
import { getAdminDashboard, getAllUsers, toggleUserStatus, getAllVendorsAdmin, approveVendor, rejectVendor, getAllOrdersAdmin, deleteProductAdmin } from "../controllers/admin.controller.js";
import { protect, isAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect, isAdmin);

router.get("/dashboard", getAdminDashboard);
router.get("/users", getAllUsers);
router.put("/users/:id/toggle-status", toggleUserStatus);
router.get("/vendors", getAllVendorsAdmin);
router.put("/vendors/:id/approve", approveVendor);
router.put("/vendors/:id/reject", rejectVendor);
router.get("/orders", getAllOrdersAdmin);
router.delete("/products/:id", deleteProductAdmin);

export default router;
