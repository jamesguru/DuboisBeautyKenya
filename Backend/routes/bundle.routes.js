import express from "express";
import {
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
} from "../controller/bundle.controller.js";


const router = express.Router();

router.post("/", createBundle);
router.put("/:id",updateBundle);
router.delete("/:id", deleteBundle);
router.get("/", getAllBundles);
router.get("/:id", getBundle);

router.post("/custom", createCustomBundle);
router.get("/custom/my-bundles",  getUserCustomBundles);
router.post("/:bundleId/products/:productId",  addProductToBundle);
router.delete("/:bundleId/products/:productId", removeProductFromBundle);

router.post("/:id/reviews", addBundleReview);
router.delete("/:id/reviews/:reviewId", deleteBundleReview);
router.post("/:id/seed-reviews",seedInitialReviews);

export default router;