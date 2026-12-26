import Clinic from "../models/clinic.model.js";
import asyncHandler from "express-async-handler";

// CREATE CLINIC ASSESSMENT
const createClinicAssessment = asyncHandler(async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      age,
      ageBracket,
      skinType,
      washTest,
      sensitivity,
      concerns,
      currentRoutine,
      allergies,
      isPregnantOrBreastfeeding,
      usingPrescriptionCreams,
      notes,
      goals,
      environment,
      stressLevel,
      diet,
      images,
      photos,
      fee,
    } = req.body;

    const imageList =
      Array.isArray(images) && images.length > 0
        ? images
        : Array.isArray(photos)
        ? photos
        : [];

    const newAssessment = new Clinic({
      user: req.user?._id || null,
      name,
      email,
      phone,
      age: age ? parseInt(age) : undefined,
      ageBracket: ageBracket || "",
      skinType,
      washTest: washTest || "",
      sensitivity: sensitivity || "",
      concerns: Array.isArray(concerns) ? concerns : [],
      currentRoutine: currentRoutine || notes || "",
      allergies: allergies || "",
      isPregnantOrBreastfeeding: isPregnantOrBreastfeeding || "no",
      usingPrescriptionCreams: usingPrescriptionCreams || "",
      notes: notes || "",
      goals: goals || "",
      environment: environment || "",
      stressLevel: stressLevel || "",
      diet: diet || "",
      fee: fee ? Number(fee) : 350,
      images: imageList,
      status: "pending",
    });

    const savedAssessment = await newAssessment.save();

    res.status(201).json({
      success: true,
      message: "Skin assessment submitted successfully",
      data: savedAssessment,
    });
  } catch (error) {
    console.error("Assessment creation error:", error);
    res.status(500);
    throw new Error("Failed to create skin assessment: " + error.message);
  }
});

// GET ALL CLINIC ASSESSMENTS (Admin)
const getAllClinicAssessments = asyncHandler(async (req, res) => {
  const assessments = await Clinic.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: assessments.length,
    data: assessments,
  });
});

// GET ASSESSMENT BY ID
const getClinicAssessmentById = asyncHandler(async (req, res) => {
  const assessment = await Clinic.findById(req.params.id).populate(
    "user",
    "name email"
  );

  if (!assessment) {
    res.status(404);
    throw new Error("Assessment not found");
  }

  res.status(200).json({
    success: true,
    data: assessment,
  });
});

// UPDATE ASSESSMENT STATUS (Admin)
const updateAssessmentStatus = asyncHandler(async (req, res) => {
  const { status, expertNotes, recommendations, assignedExpert, analysisResults } =
    req.body;

  const assessment = await Clinic.findById(req.params.id);

  if (!assessment) {
    res.status(404);
    throw new Error("Assessment not found");
  }

  const updateData = { status };
  if (expertNotes !== undefined) updateData.expertNotes = expertNotes;
  if (recommendations !== undefined) updateData.recommendations = recommendations;
  if (assignedExpert !== undefined) updateData.assignedExpert = assignedExpert;
  if (analysisResults !== undefined) updateData.analysisResults = analysisResults;

  const updatedAssessment = await Clinic.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true, runValidators: true }
  ).populate("user", "name email");

  res.status(200).json({
    success: true,
    message: "Assessment updated successfully",
    data: updatedAssessment,
  });
});

// DELETE ASSESSMENT (Admin)
const deleteAssessment = asyncHandler(async (req, res) => {
  const assessment = await Clinic.findById(req.params.id);

  if (!assessment) {
    res.status(404);
    throw new Error("Assessment not found");
  }

  await Clinic.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: "Assessment deleted successfully",
  });
});

// GET USER'S ASSESSMENTS (for logged-in users)
const getUserAssessments = asyncHandler(async (req, res) => {
  if (!req.user) {
    res.status(401);
    throw new Error("Not authorized");
  }

  const assessments = await Clinic.find({ user: req.user._id }).sort({
    createdAt: -1,
  });

  res.status(200).json({
    success: true,
    count: assessments.length,
    data: assessments,
  });
});

export {
  createClinicAssessment,
  getAllClinicAssessments,
  getClinicAssessmentById,
  updateAssessmentStatus,
  deleteAssessment,
  getUserAssessments,
};