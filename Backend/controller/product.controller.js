import mongoose from "mongoose";
import Product from "../models/product.model.js";
import asyncHandler from "express-async-handler";

// Helper to generate a unique slug even on findByIdAndUpdate
const generateUniqueSlug = async (title, excludeId = null) => {
  const baseSlug = title
    .toString()
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  let slug = baseSlug;
  let counter = 1;

  while (
    await Product.findOne({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  ) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// CREATE PRODUCT
const createProduct = asyncHandler(async (req, res) => {
  const newProduct = new Product(req.body);
  const savedProduct = await newProduct.save();

  if (savedProduct) {
    res.status(201).json(savedProduct);
  } else {
    res.status(400);
    throw new Error("Product was not created");
  }
});

// UPDATE PRODUCT (auto-regenerates unique slug if title changes)
const updateProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid product ID");
  }

  const updateData = { ...req.body };

  if (updateData.title) {
    updateData.slug = await generateUniqueSlug(updateData.title, req.params.id);
  }

  const updatedProduct = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: updateData },
    { new: true }
  );

  if (!updatedProduct) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.status(200).json(updatedProduct);
});

// DELETE PRODUCT
const deleteProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid product ID");
  }

  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.status(200).json({ message: "Product deleted successfully" });
});

// GET SINGLE PRODUCT (supports BOTH MongoDB _id and SEO slug)
const getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;

  let product;
  if (mongoose.Types.ObjectId.isValid(id)) {
    product = await Product.findById(id);
  }
  if (!product) {
    product = await Product.findOne({ slug: id });
  }

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.status(200).json(product);
});

// GET ALL PRODUCTS (Pagination + Search + Multi-Filter + Sort)
const getALLproducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 24,
    search,
    category,
    brand,
    concern,
    skintype,
    inStock,
    minPrice,
    maxPrice,
    sort = "newest",
    paginate = "true",
  } = req.query;

  const filter = {};

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [
      { title: regex },
      { desc: regex },
      { brand: regex },
      { categories: regex },
      { concern: regex },
      { skintype: regex },
    ];
  }

  if (category && category.trim()) {
    filter.categories = { $in: [new RegExp(category.trim(), "i")] };
  }

  if (brand && brand.trim()) {
    filter.brand = new RegExp(`^${brand.trim()}$`, "i");
  }

  if (concern && concern.trim()) {
    filter.concern = { $in: [new RegExp(concern.trim(), "i")] };
  }

  if (skintype && skintype.trim()) {
    filter.skintype = { $in: [new RegExp(skintype.trim(), "i")] };
  }

  if (inStock === "true") filter.inStock = true;
  if (inStock === "false") filter.inStock = false;

  if (minPrice || maxPrice) {
    filter.discountedPrice = {};
    if (minPrice) filter.discountedPrice.$gte = Number(minPrice);
    if (maxPrice) filter.discountedPrice.$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 };
  if (sort === "asc" || sort === "price_asc") {
    sortOption = { discountedPrice: 1, originalPrice: 1 };
  } else if (sort === "desc" || sort === "price_desc") {
    sortOption = { discountedPrice: -1, originalPrice: -1 };
  } else if (sort === "name_asc") {
    sortOption = { title: 1 };
  }

  if (paginate === "false") {
    const allProducts = await Product.find(filter).sort(sortOption);
    return res.status(200).json(allProducts);
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 24));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limitNum),
    Product.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limitNum));

  res.status(200).json({
    products,
    total,
    page: pageNum,
    limit: limitNum,
    totalPages,
    hasMore: pageNum < totalPages,
  });
});

// GET UNIQUE BRANDS
const getBrands = asyncHandler(async (req, res) => {
  const brands = await Product.distinct("brand", {
    brand: { $exists: true, $ne: "" },
  });
  res.status(200).json(brands.sort((a, b) => a.localeCompare(b)));
});

// RATING PRODUCT
const ratingProduct = asyncHandler(async (req, res) => {
  const { star, name, comment, postedBy } = req.body;

  if (!star) {
    res.status(400);
    throw new Error("Star rating is required");
  }

  const updated = await Product.findByIdAndUpdate(
    req.params.id,
    {
      $push: { ratings: { star, name, comment, postedBy } },
    },
    { new: true }
  );

  if (!updated) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.status(201).json({
    message: "Product was rated successfully",
    ratings: updated.ratings,
  });
});

export {
  ratingProduct,
  getALLproducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getBrands,
};