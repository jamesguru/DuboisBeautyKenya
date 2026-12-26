import mongoose from "mongoose";

const ClinicSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
    },
    ageBracket: {
      type: String,
      enum: ["20-30", "30-40", "50-60+", ""],
      default: "",
    },
    skinType: {
      type: String,
    },
    // 6-Question Skin Clinic Intake Fields
    washTest: {
      type: String,
      default: "",
    },
    sensitivity: {
      type: String,
      default: "",
    },
    concerns: [
      {
        type: String,
      },
    ],
    currentRoutine: {
      type: String,
      default: "",
    },
    allergies: {
      type: String,
      default: "",
    },
    isPregnantOrBreastfeeding: {
      type: String,
      default: "no",
    },
    usingPrescriptionCreams: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    goals: {
      type: String,
    },
    environment: {
      type: String,
    },
    stressLevel: {
      type: String,
    },
    diet: {
      type: String,
    },
    fee: {
      type: Number,
      default: 350,
    },
    images: [
      {
        type: String,
        required: true,
      },
    ],
    status: {
      type: String,
      enum: ["pending", "under_review", "completed", "cancelled"],
      default: "pending",
    },
    expertNotes: {
      type: String,
    },
    recommendations: [
      {
        product: String,
        category: String,
        reason: String,
        keyIngredients: [String],
      },
    ],
    assignedExpert: {
      name: String,
      specialty: String,
      experience: String,
    },
    analysisResults: {
      skinType: String,
      skinToneAnalysis: String,
      melaninProtection: String,
      identifiedIssues: [String],
      improvements: [String],
      culturalConsiderations: [String],
      severity: String,
      timeline: String,
      specialTips: [String],
    },
    processingTime: {
      type: String,
      default: "24 hours",
    },
  },
  {
    timestamps: true,
  }
);

const Clinic = mongoose.model("Clinic", ClinicSchema);
export default Clinic;