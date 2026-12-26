import Bundle from "../models/bundle.model.js";
import Product from "../models/product.model.js";
import asyncHandler from "express-async-handler";

const USER_PRESET_IMAGES = [
  "https://res.cloudinary.com/dap91fhxh/image/upload/v1780237680/Gemini_Generated_Image_dukjb1dukjb1dukj_1_szohcf.png",
  "https://res.cloudinary.com/dap91fhxh/image/upload/v1780317002/Screenshot_from_2026-06-01_15-28-03_ynn9ap.png",
];

const DEFAULT_SEED_REVIEWS = [
  {
    name: "Wanjiku M.",
    location: "Westlands, Nairobi",
    rating: 5,
    comment:
      "I was nervous about switching routines, but the printed AM/PM timetable inside the green DB bag made it so simple. My skin feels softer and brighter after 3 weeks!",
    verified: true,
  },
  {
    name: "Achieng O.",
    location: "Kilimani, Nairobi",
    rating: 5,
    comment:
      "Loved the free hand cream bonus! Zero harsh stinging on my melanin skin and the WhatsApp team (0727632051) guided me on exactly how to layer my serum.",
    verified: true,
  },
  {
    name: "Faith K.",
    location: "Juja, Kiambu",
    rating: 4.5,
    comment:
      "Great value compared to buying each bottle separately. Doing the KSh 350 skin analysis first saved me from picking the wrong bundle.",
    verified: true,
  },
];

const normalizeConcerns = (concern) => {
  if (Array.isArray(concern)) {
    const cleaned = concern.map((c) => String(c).trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : ["Glow"];
  }
  if (typeof concern === "string" && concern.trim().length > 0) {
    return concern
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
  }
  return ["Glow"];
};

// CREATE OFFICIAL BUNDLE (Admin)
const createBundle = asyncHandler(async (req, res) => {
  const {
    name,
    sku,
    description,
    image,
    videoUrl,
    badge,
    originalPrice,
    discountedPrice,
    ageBracket,
    bonusGift,
    stockLeft,
    products,
    categories,
    concern,
    skintype,
    isPrebuilt = true,
    creatorName,
  } = req.body;

  if (products && products.length > 0) {
    for (let product of products) {
      const productExists = await Product.findById(product.productId);
      if (!productExists) {
        res.status(400);
        throw new Error(`Product with ID ${product.productId} not found`);
      }
    }
  }

  const newBundle = new Bundle({
    name,
    sku,
    description,
    image: image || USER_PRESET_IMAGES[0],
    videoUrl: videoUrl?.trim() || "",
    badge: badge || null,
    originalPrice: Number(originalPrice),
    discountedPrice: Number(discountedPrice),
    ageBracket: ageBracket || "All Ages",
    bonusGift:
      bonusGift ||
      "FREE Luxury Hand Cream + Printed 2-3 Page AM/PM Routine Timetable",
    stockLeft: stockLeft !== undefined ? Number(stockLeft) : 5,
    products: products || [],
    categories: categories || [],
    concern: normalizeConcerns(concern),
    skintype: Array.isArray(skintype)
      ? skintype.filter(Boolean)
      : skintype
      ? [skintype]
      : [],
    isPrebuilt,
    creatorName: isPrebuilt ? null : creatorName || null,
    createdBy: isPrebuilt ? null : req.user?._id,
  });

  const savedBundle = await newBundle.save();
  res.status(201).json(savedBundle);
});

// UPDATE BUNDLE
const updateBundle = asyncHandler(async (req, res) => {
  const updateData = { ...req.body };

  if ("concern" in updateData) {
    updateData.concern = normalizeConcerns(updateData.concern);
  }
  if ("videoUrl" in updateData) {
    updateData.videoUrl = updateData.videoUrl?.trim() || "";
  }

  const updatedBundle = await Bundle.findByIdAndUpdate(
    req.params.id,
    { $set: updateData },
    { new: true }
  ).populate("products.productId");

  if (!updatedBundle) {
    res.status(404);
    throw new Error("Bundle not found");
  }

  res.status(200).json(updatedBundle);
});

// DELETE BUNDLE
const deleteBundle = asyncHandler(async (req, res) => {
  const bundle = await Bundle.findByIdAndDelete(req.params.id);

  if (!bundle) {
    res.status(404);
    throw new Error("Bundle not found");
  }

  res.status(200).json({ message: "Bundle deleted successfully" });
});

// GET SINGLE BUNDLE
const getBundle = asyncHandler(async (req, res) => {
  const bundle = await Bundle.findById(req.params.id)
    .populate("products.productId")
    .populate("customBundleProducts");

  if (!bundle) {
    res.status(404);
    throw new Error("Bundle not found");
  }

  res.status(200).json(bundle);
});

// GET ALL BUNDLES
const getAllBundles = asyncHandler(async (req, res) => {
  const { type, category, concern: skinConcern, skintype, ageBracket, search } =
    req.query;

  let filter = {};

  if (type === "prebuilt") {
    filter.isPrebuilt = true;
  } else if (type === "custom") {
    filter.isPrebuilt = false;
  }

  if (category) filter.categories = { $in: [category] };
  if (skinConcern) filter.concern = { $in: [skinConcern] };
  if (skintype) filter.skintype = { $in: [skintype] };
  if (ageBracket) filter.ageBracket = ageBracket;

  if (search) {
    filter.$or = [
      { name: { $regex: search,$options: "i" } },
      { description: { $regex: search,$options: "i" } },
      { sku: { $regex: search,$options: "i" } },
      { creatorName: { $regex: search,$options: "i" } },
    ];
  }

  const bundles = await Bundle.find(filter)
    .populate("products.productId")
    .populate("customBundleProducts")
    .sort({ createdAt: -1 });

  res.status(200).json(bundles);
});

// CREATE USER / COMMUNITY CUSTOM BUNDLE
const createCustomBundle = asyncHandler(async (req, res) => {
  const {
    name,
    creatorName,
    description,
    image,
    videoUrl,
    ageBracket,
    skintype,
    concern,
    productIds,
    selectedStepMap,
  } = req.body;

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    res.status(400);
    throw new Error("At least one product is required to create a custom ritual");
  }

  const products = await Product.find({ _id: { $in: productIds } });

  if (products.length === 0) {
    res.status(400);
    throw new Error("Selected products were not found");
  }

  const originalPrice = products.reduce(
    (total, product) =>
      total + Number(product.originalPrice || product.discountedPrice || 0),
    0
  );

  const discountedPrice = products.reduce(
    (total, product) =>
      total + Number(product.discountedPrice || product.originalPrice || 0),
    0
  );

  const bundleProducts = products.map((product) => ({
    productId: product._id,
    title: product.title,
    desc: product.desc,
    img: product.img,
    originalPrice: product.originalPrice || product.discountedPrice || 0,
    discountedPrice: product.discountedPrice || product.originalPrice || 0,
    routineStep: selectedStepMap?.[product._id.toString()] || "",
    quantity: 1,
  }));

  const resolvedCreator =
    creatorName?.trim() ||
    req.user?.name ||
    req.user?.username ||
    "Dubois Community Member";

  const resolvedImage =
    image && image.trim().length > 0
      ? image.trim()
      : USER_PRESET_IMAGES[Math.floor(Math.random() * USER_PRESET_IMAGES.length)];

  const rawConcerns =
    Array.isArray(concern) && concern.length > 0
      ? concern
      : [...new Set(products.flatMap((p) => p.concern || []))];

  const resolvedSkinTypes =
    Array.isArray(skintype) && skintype.length > 0
      ? skintype
      : [...new Set(products.flatMap((p) => p.skintype || []))];

  const newBundle = new Bundle({
    name: name?.trim() || `${resolvedCreator}'s Custom Ritual`,
    description:
      description?.trim() ||
      `Custom skincare ritual curated by ${resolvedCreator} for glowing, healthy skin.`,
    image: resolvedImage,
    videoUrl: videoUrl?.trim() || "",
    badge: "NEW",
    originalPrice,
    discountedPrice,
    ageBracket: ageBracket || "All Ages",
    products: bundleProducts,
    isPrebuilt: false,
    creatorName: resolvedCreator,
    createdBy: req.user?._id || req.user?.id || undefined,
    categories: [...new Set(products.flatMap((p) => p.categories || []))],
    concern: normalizeConcerns(rawConcerns),
    skintype: resolvedSkinTypes,
  });

  const savedBundle = await newBundle.save();
  res.status(201).json(savedBundle);
});

// GET USER'S CUSTOM BUNDLES
const getUserCustomBundles = asyncHandler(async (req, res) => {
  const userId = req.user?._id || req.user?.id;
  const bundles = await Bundle.find({
    isPrebuilt: false,
    createdBy: userId,
  })
    .populate("products.productId")
    .sort({ createdAt: -1 });

  res.status(200).json(bundles);
});

// ADD PRODUCT TO CUSTOM BUNDLE
const addProductToBundle = asyncHandler(async (req, res) => {
  const { bundleId, productId } = req.params;

  const bundle = await Bundle.findById(bundleId);
  const product = await Product.findById(productId);

  if (!bundle) {
    res.status(404);
    throw new Error("Bundle not found");
  }

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  if (
    !bundle.isPrebuilt &&
    bundle.createdBy &&
    req.user &&
    bundle.createdBy.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to modify this bundle");
  }

  const existingProduct = bundle.products.find(
    (p) => p.productId.toString() === productId
  );

  if (existingProduct) {
    res.status(400);
    throw new Error("Product already in bundle");
  }

  bundle.products.push({
    productId: product._id,
    title: product.title,
    desc: product.desc,
    img: product.img,
    originalPrice: product.originalPrice,
    discountedPrice: product.discountedPrice || product.originalPrice,
    quantity: 1,
  });

  bundle.originalPrice += product.originalPrice || 0;
  bundle.discountedPrice +=
    product.discountedPrice || product.originalPrice || 0;

  if (product.categories) {
    bundle.categories = [...new Set([...bundle.categories, ...product.categories])];
  }
  if (product.concern && product.concern.length > 0) {
    bundle.concern = normalizeConcerns([...bundle.concern, ...product.concern]);
  }
  if (product.skintype) {
    bundle.skintype = [...new Set([...bundle.skintype, ...product.skintype])];
  }

  await bundle.save();
  await bundle.populate("products.productId");

  res.status(200).json(bundle);
});

// REMOVE PRODUCT FROM BUNDLE
const removeProductFromBundle = asyncHandler(async (req, res) => {
  const { bundleId, productId } = req.params;
  const bundle = await Bundle.findById(bundleId);

  if (!bundle) {
    res.status(404);
    throw new Error("Bundle not found");
  }

  if (
    !bundle.isPrebuilt &&
    bundle.createdBy &&
    req.user &&
    bundle.createdBy.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to modify this bundle");
  }

  const productIndex = bundle.products.findIndex(
    (p) => p.productId.toString() === productId
  );

  if (productIndex === -1) {
    res.status(404);
    throw new Error("Product not found in bundle");
  }

  const removedProduct = bundle.products[productIndex];
  bundle.products.splice(productIndex, 1);

  bundle.originalPrice -= removedProduct.originalPrice || 0;
  bundle.discountedPrice -=
    removedProduct.discountedPrice || removedProduct.originalPrice || 0;

  await bundle.save();
  await bundle.populate("products.productId");

  res.status(200).json(bundle);
});

// ADD CUSTOMER REVIEW & RATING
const addBundleReview = asyncHandler(async (req, res) => {
  const { name, location, rating, comment, userId } = req.body;
  const bundle = await Bundle.findById(req.params.id);

  if (!bundle) {
    res.status(404);
    throw new Error("Bundle not found");
  }

  if (!rating || rating < 1 || rating > 5) {
    res.status(400);
    throw new Error("Please provide a star rating between 1 and 5");
  }

  if (!comment || comment.trim().length < 5) {
    res.status(400);
    throw new Error("Please write a short comment about your experience");
  }

  const review = {
    user: req.user?._id || req.user?.id || req.userId || userId || undefined,
    name:
      name?.trim() ||
      req.user?.name ||
      req.user?.username ||
      "Verified Client",
    location: location?.trim() || "Kenya",
    rating: Number(rating),
    comment: comment.trim(),
    verified: true,
  };

  bundle.reviews.unshift(review);
  bundle.recalculateRating();
  await bundle.save();

  res.status(201).json({
    message: "Thank you for reviewing this bundle!",
    averageRating: bundle.averageRating,
    numReviews: bundle.numReviews,
    reviews: bundle.reviews,
  });
});

// DELETE REVIEW (Admin Moderation)
const deleteBundleReview = asyncHandler(async (req, res) => {
  const { id, reviewId } = req.params;
  const bundle = await Bundle.findById(id);

  if (!bundle) {
    res.status(404);
    throw new Error("Bundle not found");
  }

  bundle.reviews = bundle.reviews.filter((r) => r._id.toString() !== reviewId);
  bundle.recalculateRating();
  await bundle.save();

  res.status(200).json({
    message: "Review removed",
    averageRating: bundle.averageRating,
    numReviews: bundle.numReviews,
    reviews: bundle.reviews,
  });
});

// SEED INITIAL MARKETING RATINGS (Admin Only)
const seedInitialReviews = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const targets =
    id === "all"
      ? await Bundle.find({ isPrebuilt: true })
      : [await Bundle.findById(id)].filter(Boolean);

  if (targets.length === 0) {
    res.status(404);
    throw new Error("No matching bundles found to seed");
  }

  let updatedCount = 0;
  for (const b of targets) {
    if (!b.reviews || b.reviews.length === 0) {
      b.reviews = DEFAULT_SEED_REVIEWS.map((r) => ({ ...r }));
      b.recalculateRating();
      await b.save();
      updatedCount++;
    }
  }

  res.status(200).json({
    message: `Seeded starter marketing reviews on ${updatedCount} bundle(s).`,
    updatedCount,
  });
});

export {
  createBundle,
  updateBundle,
  deleteBundle,
  getBundle,
  getAllBundles,
  createCustomBundle,
  getUserCustomBundles,
  addProductToBundle,
  removeProductFromBundle,
  addBundleReview,
  deleteBundleReview,
  seedInitialReviews,
};