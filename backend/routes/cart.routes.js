import express from "express";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Cart is managed on the frontend (localStorage) and sent with order creation.
// This route handles server-side cart validation.
router.post("/validate", protect, async (req, res) => {
  try {
    const { items } = req.body;
    const Product = (await import("../models/product.model.js")).default;
    const validated = [];
    for (const item of items) {
      const product = await Product.findById(item.productId).populate("vendorId", "storeName isApproved");
      if (!product || !product.isActive) {
        return res.status(400).json({ success: false, message: `Product not available: ${item.name}` });
      }
      if (!product.vendorId.isApproved) {
        return res.status(400).json({ success: false, message: `Vendor not approved for: ${product.name}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Only ${product.stock} left in stock for ${product.name}` });
      }
      validated.push({ ...item, price: product.discountPrice || product.price, name: product.name, image: product.images[0] });
    }
    res.json({ success: true, items: validated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
