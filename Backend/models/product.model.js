import mongoose from "mongoose";

// Helper to turn a product title into a clean SEO URL slug
const makeSlug = (text = "") =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const ProductSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    desc: {
      type: String,
      required: true,
    },
    whatinbox: {
      type: String,
    },
    img: {
      type: [String],
      required: true,
    },
    video: {
      type: String,
    },
    wholesalePrice: {
      type: Number,
    },
    wholesaleMinimumQuantity: {
      type: Number,
    },
    categories: {
      type: [String],
    },
    concern: {
      type: [String],
    },
    brand: {
      type: String,
    },
    skintype: {
      type: [String],
    },
    originalPrice: {
      type: Number,
    },
    discountedPrice: {
      type: Number,
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    ratings: [
      {
        star: { type: String },
        name: { type: String },
        comment: { type: String },
        postedBy: { type: String },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Auto-generate a unique slug before saving
ProductSchema.pre("save", async function (next) {
  if (!this.isModified("title") && this.slug) return next();

  const baseSlug = makeSlug(this.title);
  let slug = baseSlug;
  let counter = 1;

  const ProductModel = this.constructor;
  while (await ProductModel.findOne({ slug, _id: { $ne: this._id } })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  this.slug = slug;
  next();
});

ProductSchema.index({ "$**": "text" });

const Product = mongoose.model("Product", ProductSchema);
export default Product;