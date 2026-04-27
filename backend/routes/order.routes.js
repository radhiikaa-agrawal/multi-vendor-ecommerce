import express from "express";
import { createOrder, getMyOrders, getOrderById, updateOrderStatus, cancelOrder, createStripeSession } from "../controllers/order.controller.js";
import { protect, isAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/my-orders", protect, getMyOrders);
router.get("/:id", protect, getOrderById);
router.put("/:id/status", protect, isAdmin, updateOrderStatus);
router.put("/:id/cancel", protect, cancelOrder);
router.post("/stripe/session", protect, createStripeSession);

export default router;
