import Product from "../models/product.model.js";
import Vendor from "../models/vendor.model.js";
import Review from "../models/review.model.js";

// @desc    Get all products (with filter, search, pagination)
// @route   GET /api/products
export const getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      minPrice,
      maxPrice,
      rating,
      sort,
      search,
      vendorId,
      featured,
    } = req.query;

    const filter = { isActive: true };

    if (category) filter.category = { $regex: category, $options: "i" };
    if (vendorId) filter.vendorId = vendorId;
    if (featured) filter.isFeatured = featured === "true";
    if (search) filter.$text = { $search: search };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (rating) filter.ratings = { $gte: Number(rating) };

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
      rating: { ratings: -1 },
      popular: { soldCount: -1 },
    };

    const sortBy = sortOptions[sort] || { createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort(sortBy)
      .skip(skip)
      .limit(Number(limit))
      .populate("vendorId", "storeName logo");

    res.json({
      success: true,
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
export const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "vendorId",
      "storeName logo rating totalRatings"
    );

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const reviews = await Review.find({ productId: req.params.id })
      .populate("customerId", "name avatar")
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ success: true, product, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create product (vendor only)
// @route   POST /api/products
export const createProduct = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) {
      return res.status(403).json({ success: false, message: "Vendor profile not found" });
    }
    if (!vendor.isApproved) {
      return res.status(403).json({ success: false, message: "Your vendor account is not approved yet" });
    }

    const product = await Product.create({
      ...req.body,
      vendorId: vendor._id,
    });

    await Vendor.findByIdAndUpdate(vendor._id, { $inc: { totalProducts: 1 } });

    res.status(201).json({ success: true, message: "Product created successfully", product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
export const updateProduct = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // Check ownership (admin can edit any product)
    if (req.user.role !== "admin" && product.vendorId.toString() !== vendor?._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to edit this product" });
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, message: "Product updated", product: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
export const deleteProduct = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (req.user.role !== "admin" && product.vendorId.toString() !== vendor?._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get product categories
// @route   GET /api/products/categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct("category", { isActive: true });
    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured
export const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({ isFeatured: true, isActive: true })
      .limit(8)
      .populate("vendorId", "storeName logo");
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
