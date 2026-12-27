import {
  ratingProduct,
  getALLproducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getBrands,
} from "../controller/product.controller.js";
import express from "express";
const router = express.Router();

router.put("/rating/:id", ratingProduct);
router.get("/brands", getBrands);
router.get("/", getALLproducts);
router.get("/find/:id", getProduct);
router.post("/", createProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;