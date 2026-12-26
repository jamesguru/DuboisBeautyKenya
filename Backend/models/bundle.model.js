import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      default: "Nairobi, KE",
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
    },
    verified: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const BundleSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    sku: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
    },
    // Optional YouTube "How-To" Video URL (watch, youtu.be, or shorts)
    videoUrl: {
      type: String,
      trim: true,
      default: "",
    },
    badge: {
      type: String,
      enum: ["BEST VALUE", "POPULAR", "PREMIUM", "NEW", "BEST SELLER", null],
      default: null,
    },
    originalPrice: {
      type: Number,
      required: true,
    },
    discountedPrice: {
      type: Number,
      required: true,
    },
    ageBracket: {
      type: String,
      enum: ["20-30", "30-40", "50-60+", "All Ages"],
      default: "All Ages",
    },
    bonusGift: {
      type: String,
      default: "FREE Luxury Hand Cream + Printed 2-3 Page AM/PM Routine Timetable",
    },
    stockLeft: {
      type: Number,
      default: 5,
    },
    sales: {
      type: Number,
      default: 0,
    },
    reviews: [ReviewSchema],
    averageRating: {
      type: Number,
      default: 4.5,
    },
    numReviews: {
      type: Number,
      default: 1,
    },
    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        title: String,
        desc: String,
        img: [String],
        originalPrice: Number,
        discountedPrice: Number,
        routineStep: String,
        quantity: {
          type: Number,
          default: 1,
        },
      },
    ],
    categories: {
      type: [String],
      default: [],
    },
    concern: {
      type: [String],
      default: ["Glow"],
    },
    skintype: {
      type: [String],
      default: [],
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    // true = Dubois Beauty Official | false = User / Community Created
    isPrebuilt: {
      type: Boolean,
      default: true,
    },
    creatorName: {
      type: String,
      trim: true,
      default: null,
    },
    customBundleProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

BundleSchema.pre("save", function (next) {
  if (!this.concern || this.concern.length === 0) {
    this.concern = ["Glow"];
  }
  next();
});

BundleSchema.methods.recalculateRating = function () {
  if (!this.reviews || this.reviews.length === 0) {
    this.numReviews = 1;
    this.averageRating = 4.5;
  } else {
    this.numReviews = this.reviews.length;
    const sum = this.reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    this.averageRating = Math.round((sum / this.reviews.length) * 10) / 10;
  }
};

const Bundle = mongoose.model("Bundle", BundleSchema);
export default Bundle;