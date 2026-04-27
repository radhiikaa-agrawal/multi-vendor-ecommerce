import express from "express";
import { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getCategories, getFeaturedProducts } from "../controllers/product.controller.js";
import { protect, isVendor, isAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/categories", getCategories);
router.get("/featured", getFeaturedProducts);
router.get("/:id", getProduct);
router.post("/", protect, isVendor, createProduct);
router.put("/:id", protect, isVendor, updateProduct);
router.delete("/:id", protect, deleteProduct);

export default router;
