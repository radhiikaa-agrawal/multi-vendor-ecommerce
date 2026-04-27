import Review from "../models/review.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";

export const createReview = async (req, res) => {
  try {
    const { productId, rating, title, comment } = req.body;

    const existing = await Review.findOne({ productId, customerId: req.user._id });
    if (existing) return res.status(400).json({ success: false, message: "You already reviewed this product" });

    // Check verified purchase
    const purchasedOrder = await Order.findOne({
      customerId: req.user._id,
      "items.productId": productId,
      orderStatus: "delivered",
    });

    const review = await Review.create({
      productId,
      customerId: req.user._id,
      rating,
      title,
      comment,
      isVerifiedPurchase: !!purchasedOrder,
    });

    // Update product average rating
    const reviews = await Review.find({ productId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Product.findByIdAndUpdate(productId, { ratings: avgRating.toFixed(1), numReviews: reviews.length });

    const populated = await review.populate("customerId", "name avatar");
    res.status(201).json({ success: true, message: "Review added", review: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Review.countDocuments({ productId: req.params.productId });
    const reviews = await Review.find({ productId: req.params.productId })
      .populate("customerId", "name avatar").sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
    res.json({ success: true, reviews, pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: "Review not found" });
    if (review.customerId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }
    await Review.findByIdAndDelete(req.params.id);
    const reviews = await Review.find({ productId: review.productId });
    const avgRating = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
    await Product.findByIdAndUpdate(review.productId, { ratings: avgRating.toFixed(1), numReviews: reviews.length });
    res.json({ success: true, message: "Review deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
