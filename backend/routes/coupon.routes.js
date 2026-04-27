import express from "express";
import { validateCoupon, createCoupon, getAllCoupons, deleteCoupon } from "../controllers/coupon.controller.js";
import { protect, isAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/validate", protect, validateCoupon);
router.post("/", protect, isAdmin, createCoupon);
router.get("/", protect, isAdmin, getAllCoupons);
router.delete("/:id", protect, isAdmin, deleteCoupon);

export default router;
