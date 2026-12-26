import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaCamera,
  FaCheckCircle,
  FaCreditCard,
  FaLock,
  FaSpinner,
  FaTimes,
  FaTrashAlt,
  FaCalendarAlt,
  FaUserMd,
  FaWhatsapp,
  FaShieldAlt,
} from "react-icons/fa";
import { paymentRequest, userRequest } from "../requestMethods";

const ASSESSMENT_FEE_KES = 350;
const CLOUDINARY_CLOUD_NAME = "dap91fhxh";
const CLOUDINARY_UPLOAD_PRESET = "uploads";

const SkinClinic = () => {
  const user = useSelector((state) => state.user);
  const currentUser = user?.currentUser;

  const formatKenyanPhone = (raw = "") => {
    let cleaned = String(raw).replace(/\D/g, "");
    if (cleaned.startsWith("0")) cleaned = "254" + cleaned.slice(1);
    if (cleaned.length > 12) cleaned = cleaned.slice(0, 12);
    return cleaned;
  };

  const [formData, setFormData] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    phone: formatKenyanPhone(currentUser?.phone || ""),
    ageBracket: "20-30",
    washTest: "",
    skinType: "combination",
    sensitivity: "no",
    concerns: ["Dark Spots & Hyperpigmentation"],
    currentRoutine: "",
    allergies: "",
    isPregnantOrBreastfeeding: "no",
    usingPrescriptionCreams: "",
    notes: "",
  });

  const [photos, setPhotos] = useState([]); // { name, file, preview }
  const [uploadedUrls, setUploadedUrls] = useState([]);
  const [phoneError, setPhoneError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState("");

  // Pesapal Payment Iframe States
  const [showPaymentIframe, setShowPaymentIframe] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [isIframeLoading, setIsIframeLoading] = useState(true);
  const [currentReferenceId, setCurrentReferenceId] = useState(null);
  const [submissionComplete, setSubmissionComplete] = useState(false);
  const [paymentPaid, setPaymentPaid] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || currentUser.name || "",
        email: prev.email || currentUser.email || "",
        phone: prev.phone || formatKenyanPhone(currentUser.phone || ""),
      }));
    }
  }, [currentUser]);

  // Poll Pesapal payment status every 3 seconds
  useEffect(() => {
    let intervalId;

    if (showPaymentIframe && currentReferenceId) {
      intervalId = setInterval(async () => {
        try {
          const response = await userRequest.get(
            `/pesapal/status?trackingId=${currentReferenceId}&reference=${currentReferenceId}`
          );

          if (response.data?.status === "COMPLETED") {
            clearInterval(intervalId);
            setShowPaymentIframe(false);
            setPaymentUrl("");
            setPaymentPaid(true);
            toast.success(`Payment of KES ${ASSESSMENT_FEE_KES} confirmed!`);
          }
        } catch (error) {
          console.error("Error checking Pesapal status:", error);
        }
      }, 3000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [showPaymentIframe, currentReferenceId]);

  const validatePhoneNumber = (phone) => {
    const cleanedPhone = String(phone).replace(/\D/g, "");
    const kenyanRegex = /^(254|0)(7[0-9]|1[0-1])[0-9]{7}$/;

    if (!cleanedPhone) {
      return { isValid: false, message: "Kenyan phone number is required" };
    }
    if (!kenyanRegex.test(cleanedPhone)) {
      return {
        isValid: false,
        message: "Enter a valid Kenyan phone number (e.g. 254712345678)",
      };
    }

    let formatted = cleanedPhone;
    if (cleanedPhone.startsWith("0")) {
      formatted = "254" + cleanedPhone.substring(1);
    }
    return { isValid: true, formatted };
  };

  const handlePhoneChange = (e) => {
    const formatted = formatKenyanPhone(e.target.value);
    const check = validatePhoneNumber(formatted);
    setPhoneError(check.isValid ? "" : check.message);
    setFormData((prev) => ({ ...prev, phone: formatted }));
  };

  const washTestOptions = [
    {
      id: "Shiny all over (Oily)",
      label: "Shiny all over",
      mappedSkinType: "oily",
    },
    {
      id: "Forehead & nose shiny only (Combination)",
      label: "Shiny on forehead & nose only",
      mappedSkinType: "combination",
    },
    {
      id: "Tight, rough or flaky (Dry)",
      label: "Tight, rough or flaky",
      mappedSkinType: "dry",
    },
    {
      id: "Balanced & comfortable (Normal)",
      label: "Balanced & comfortable",
      mappedSkinType: "normal",
    },
  ];

  const sensitivityOptions = [
    { id: "no", label: "No, rarely reacts" },
    { id: "sometimes", label: "Sometimes stings/itches" },
    { id: "yes", label: "Yes, very sensitive" },
  ];

  const ageOptions = [
    { id: "20-30", label: "20 – 30 yrs" },
    { id: "30-40", label: "30 – 40 yrs" },
    { id: "50-60+", label: "50 – 60+ yrs" },
  ];

  const skinTypeOptions = [
    { id: "dry", label: "Dry" },
    { id: "oily", label: "Oily" },
    { id: "combination", label: "Combination" },
    { id: "normal", label: "Normal" },
    { id: "sensitive", label: "Sensitive" },
  ];

  const concernOptions = [
    "Dark Spots & Hyperpigmentation",
    "Acne, Pimples & Breakouts",
    "Small Texture Bumps / Closed Comedones",
    "Excess Oil & Large Pores",
    "Dullness & Uneven Tone",
    "Dryness & Flaking",
    "Fine Lines & Aging",
    "Razor Bumps / Ingrown Hairs",
    "Sensitivity & Barrier Damage",
  ];

  const handleWashTestSelect = (option) => {
    setFormData((prev) => ({
      ...prev,
      washTest: option.id,
      skinType: prev.sensitivity === "yes" ? "sensitive" : option.mappedSkinType,
    }));
  };

  const toggleConcern = (label) => {
    setFormData((prev) => {
      const exists = prev.concerns.includes(label);
      if (exists && prev.concerns.length === 1) return prev;
      return {
        ...prev,
        concerns: exists
          ? prev.concerns.filter((c) => c !== label)
          : [...prev.concerns, label],
      };
    });
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (photos.length + files.length > 3) {
      toast.error("You can upload a maximum of 3 clear photos.");
      return;
    }

    files.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a valid image file.`);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 10MB. Please choose a smaller photo.`);
        return;
      }

      setPhotos((prev) => [
        ...prev,
        {
          name: file.name,
          file,
          preview: URL.createObjectURL(file),
        },
      ]);
    });

    e.target.value = "";
  };

  const removePhoto = (index) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadToCloudinary = async (file) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: data,
      }
    );

    const json = await res.json();
    if (!res.ok || !json.secure_url) {
      throw new Error(json.error?.message || "Cloudinary photo upload failed.");
    }
    return json.secure_url;
  };

  const initiatePesapalPayment = async (referenceId, formattedPhone) => {
    const paymentData = {
      email: formData.email.trim(),
      reference: referenceId,
      phone: formattedPhone,
      first_name: formData.name.trim().split(" ")[0],
      last_name: formData.name.trim().split(" ").slice(1).join(" ") || "Client",
      amount: ASSESSMENT_FEE_KES,
      description: `Dubois Beauty Skin Photo Assessment - ${formData.name.trim()}`,
    };

    const paymentResponse = await paymentRequest.post("/payment", paymentData);
    if (paymentResponse.data) {
      setPaymentUrl(paymentResponse.data);
      setShowPaymentIframe(true);
      setIsIframeLoading(true);
    } else {
      toast.info(
        "Assessment saved! You can complete the KES 350 payment anytime below."
      );
    }
  };

  const handlePayAndSubmitAssessment = async (e) => {
    e.preventDefault();

    const phoneValidation = validatePhoneNumber(formData.phone);
    if (!phoneValidation.isValid) {
      setPhoneError(phoneValidation.message);
      toast.error(phoneValidation.message);
      return;
    }

    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error("Please enter your full name and email address.");
      return;
    }

    if (photos.length === 0) {
      toast.error("Please upload at least 1 clear photo of your skin.");
      return;
    }

    setIsProcessing(true);

    try {
      const formattedPhone = phoneValidation.formatted;

      setStatusText(`Uploading ${photos.length} photo(s)...`);
      const cloudinaryUrls = await Promise.all(
        photos.map((item) => uploadToCloudinary(item.file))
      );
      setUploadedUrls(cloudinaryUrls);

      setStatusText("Submitting your skin assessment request...");
      const clinicPayload = {
        userId: currentUser?._id || "",
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formattedPhone,
        ageBracket: formData.ageBracket,
        washTest: formData.washTest,
        skinType: formData.skinType,
        sensitivity: formData.sensitivity,
        concerns: formData.concerns,
        currentRoutine: formData.currentRoutine.trim(),
        allergies: formData.allergies.trim(),
        isPregnantOrBreastfeeding: formData.isPregnantOrBreastfeeding,
        usingPrescriptionCreams: formData.usingPrescriptionCreams.trim(),
        notes: formData.notes.trim(),
        photos: cloudinaryUrls,
        images: cloudinaryUrls,
        fee: ASSESSMENT_FEE_KES,
      };

      const clinicRes = await userRequest.post("/clinic", clinicPayload);
      const referenceId =
        clinicRes.data?._id ||
        clinicRes.data?.data?._id ||
        `CL-${Date.now()}`;

      setCurrentReferenceId(referenceId);
      setSubmissionComplete(true);
      toast.success(
        "Skin assessment request submitted! Opening KES 350 payment..."
      );

      try {
        setStatusText("Opening Pesapal payment...");
        await initiatePesapalPayment(referenceId, formattedPhone);
      } catch (payError) {
        console.error("Pesapal launch warning:", payError);
        toast.info(
          "Your photos were submitted! Tap 'Pay KES 350 Now' to complete payment."
        );
      }
    } catch (error) {
      console.error("Skin assessment submission error:", error);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Could not submit your skin assessment. Please try again."
      );
    } finally {
      setIsProcessing(false);
      setStatusText("");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <ToastContainer position="top-right" autoClose={3500} theme="light" />

      {/* PESAPAL PAYMENT IFRAME MODAL */}
      {showPaymentIframe && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-[#023020]/60 backdrop-blur-md">
          <div className="bg-white rounded-sm shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col border-2 border-[#D4AF37] overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[#023020]/10 bg-[#023020] text-white">
              <h3 className="text-xs font-bold text-[#D4AF37] uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-ping" />
                Complete Assessment Fee — KES {ASSESSMENT_FEE_KES}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowPaymentIframe(false);
                  setPaymentUrl("");
                  setIsIframeLoading(true);
                }}
                className="text-white/70 hover:text-[#D4AF37] p-1.5"
              >
                <FaTimes className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-3 bg-[#FAF9F6] relative">
              {isIframeLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/95 z-10">
                  <div className="text-center">
                    <FaSpinner className="animate-spin text-[#023020] text-4xl mb-3 mx-auto" />
                    <p className="text-xs uppercase tracking-widest text-[#023020]/60 font-bold">
                      Connecting to M-Pesa / Card Gateway...
                    </p>
                  </div>
                </div>
              )}
              <iframe
                src={paymentUrl}
                className="w-full h-full rounded-sm bg-white shadow-sm border border-[#023020]/10"
                title="Pesapal Skin Assessment Payment"
                sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
                onLoad={() => setIsIframeLoading(false)}
                style={{ display: isIframeLoading ? "none" : "block" }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto space-y-10">
        {/* Page Header */}
        <div className="text-center">
          <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-2">
            Dubois Beauty Skin Clinic
          </span>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-[#023020] mb-3">
            Personal Skin Photo Assessment
          </h1>
          <p className="text-sm md:text-base text-[#023020]/70 max-w-2xl mx-auto">
            Upload up to 3 clear photos of your skin in natural daylight and answer 6 quick questions so our specialist can send you the right routine on the very first reply.
          </p>
        </div>

        {/* Free Timetable Comparison Strip */}
        <div className="bg-[#023020] text-white rounded-sm p-5 md:p-6 border-b-4 border-[#D4AF37] shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-[0.2em] block mb-1">
              Want a Free Instant Chart Instead?
            </span>
            <p className="text-xs md:text-sm text-white/85">
              Our automated <strong>7-Day Skincare Timetable</strong> is{" "}
              <strong>100% Free</strong>. The{" "}
              <strong>KES {ASSESSMENT_FEE_KES}</strong> fee below is only for a
              personal human review of your uploaded skin photos.
            </p>
          </div>
          <Link
            to="/skincare-timetable"
            className="shrink-0 inline-flex items-center gap-2 px-5 py-3 bg-white/10 border border-[#D4AF37] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#D4AF37] hover:text-[#023020] transition-colors"
          >
            <FaCalendarAlt />
            <span>Use Free Timetable</span>
          </Link>
        </div>

        {submissionComplete ? (
          <div className="bg-white rounded-sm shadow-xl border-2 border-[#D4AF37] p-8 md:p-12 text-center space-y-6">
            <div className="w-16 h-16 bg-[#023020] text-[#D4AF37] rounded-full flex items-center justify-center mx-auto shadow-lg">
              <FaCheckCircle className="text-3xl" />
            </div>

            <div>
              <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.25em] block mb-1">
                {paymentPaid
                  ? `KES ${ASSESSMENT_FEE_KES} Payment Verified`
                  : "Assessment Request Submitted"}
              </span>
              <h2 className="text-3xl font-serif font-bold text-[#023020]">
                Photos Received, {formData.name}!
              </h2>
              <p className="text-sm text-[#023020]/75 max-w-lg mx-auto mt-2 leading-relaxed">
                {paymentPaid
                  ? `Thank you for completing your KES ${ASSESSMENT_FEE_KES} payment. Our skincare specialist will send your results to ${formData.phone} (WhatsApp) and ${formData.email} within 24 hours.`
                  : `Your skin assessment request (Ref: ${currentReferenceId}) has been received. Complete your KES ${ASSESSMENT_FEE_KES} fee below to finalize specialist review.`}
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {!paymentPaid && (
                <button
                  type="button"
                  onClick={() =>
                    initiatePesapalPayment(
                      currentReferenceId,
                      formatKenyanPhone(formData.phone)
                    )
                  }
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#D4AF37] text-[#023020] rounded-sm text-xs font-extrabold uppercase tracking-wider hover:bg-[#c49f2c] transition-colors shadow"
                >
                  <FaCreditCard size={14} />
                  <span>Pay KES {ASSESSMENT_FEE_KES} Now</span>
                </button>
              )}

              <a
                href={`https://wa.me/254727632051?text=${encodeURIComponent(
                  `Hi Dubois Beauty! I submitted my Skin Photo Assessment (Ref: ${currentReferenceId}).\nName: ${formData.name}\nAge: ${formData.ageBracket} yrs\nWash Test: ${formData.washTest || formData.skinType}\nSensitivity: ${formData.sensitivity}\nConcerns: ${formData.concerns.join(", ")}\nPregnant/Breastfeeding: ${formData.isPregnantOrBreastfeeding}\nPhotos:\n${uploadedUrls.join("\n")}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-emerald-700 text-white rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-emerald-800 transition-colors shadow"
              >
                <FaWhatsapp size={15} />
                <span>Confirm on WhatsApp</span>
              </a>

              <Link
                to="/skincare-timetable"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition-colors shadow"
              >
                <FaCalendarAlt />
                <span>Create Free 7-Day Timetable</span>
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handlePayAndSubmitAssessment}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start"
          >
            {/* Left 2 Columns */}
            <div className="lg:col-span-2 bg-white rounded-sm shadow-xl border border-[#023020]/10 p-6 md:p-8 space-y-8">
              {/* Step 1: Upload Skin Photos */}
              <div>
                <h2 className="text-lg font-serif font-bold text-[#023020] mb-1 flex items-center gap-2">
                  <FaCamera className="text-[#D4AF37]" /> 1. Upload Clear Skin Photos (1–3 Photos) *
                </h2>
                <p className="text-xs text-[#023020]/65 mb-4">
                  Take photos in bright natural light with no makeup or filters so we can see texture and dark spots clearly.
                </p>

                <label className="block border-2 border-dashed border-[#023020]/25 hover:border-[#D4AF37] bg-[#FAF9F6] rounded-sm p-6 text-center cursor-pointer transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <FaCamera className="text-2xl text-[#D4AF37] mx-auto mb-2" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[#023020] block">
                    Tap to Select Skin Photos (Max 3)
                  </span>
                  <span className="text-[11px] text-[#023020]/55 mt-1 block">
                    JPG, PNG, or WEBP • Up to 10MB each
                  </span>
                </label>

                {photos.length > 0 && (
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    {photos.map((photo, idx) => (
                      <div
                        key={idx}
                        className="relative h-28 rounded-sm overflow-hidden border border-[#023020]/15 group"
                      >
                        <img
                          src={photo.preview}
                          alt={`Skin upload ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(idx)}
                          className="absolute top-1.5 right-1.5 bg-red-700 text-white p-1.5 rounded-sm text-[10px] hover:bg-red-800"
                          title="Remove photo"
                        >
                          <FaTrashAlt />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Step 2: Contact Details */}
              <div>
                <h2 className="text-lg font-serif font-bold text-[#023020] mb-4 pb-2 border-b border-[#023020]/10">
                  2. Where Should We Send Your Results?
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="e.g. Amina Hassan"
                      className="w-full px-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      WhatsApp / Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      placeholder="254712345678"
                      className={`w-full px-3.5 py-3 bg-[#FAF9F6] border rounded-sm text-sm text-[#023020] focus:outline-none ${
                        phoneError
                          ? "border-red-400"
                          : "border-[#023020]/20 focus:border-[#D4AF37]"
                      }`}
                    />
                    {phoneError && (
                      <p className="text-[11px] text-red-600 mt-1">{phoneError}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="amina@gmail.com"
                      className="w-full px-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: 6-Question Standardized Intake */}
              <div className="space-y-6">
                <h2 className="text-lg font-serif font-bold text-[#023020] pb-2 border-b border-[#023020]/10">
                  3. Quick 6-Question Skin Intake
                </h2>

                {/* Q1: 1-Hour Wash Test */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1">
                    Q1. 1-Hour Wash Test
                  </label>
                  <p className="text-[11px] text-[#023020]/60 mb-2.5">
                    After washing your face and applying nothing for 1 hour, how does your skin feel?
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {washTestOptions.map((opt) => {
                      const active = formData.washTest === opt.id;
                      return (
                        <button
                          type="button"
                          key={opt.id}
                          onClick={() => handleWashTestSelect(opt)}
                          className={`p-3 rounded-sm border text-left text-xs font-bold transition-all ${
                            active
                              ? "bg-[#023020] border-[#023020] text-[#D4AF37]"
                              : "bg-[#FAF9F6] border-[#023020]/15 text-[#023020] hover:border-[#D4AF37]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Q2: Sensitivity */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-2">
                    Q2. Sensitivity — Do new products usually sting, burn, or itch?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {sensitivityOptions.map((opt) => {
                      const active = formData.sensitivity === opt.id;
                      return (
                        <button
                          type="button"
                          key={opt.id}
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              sensitivity: opt.id,
                              skinType: opt.id === "yes" ? "sensitive" : prev.skinType,
                            }))
                          }
                          className={`py-2.5 px-3 rounded-sm border text-xs font-bold transition-all ${
                            active
                              ? "bg-[#023020] border-[#023020] text-[#D4AF37]"
                              : "bg-[#FAF9F6] border-[#023020]/15 text-[#023020] hover:border-[#D4AF37]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Confirm Skin Type */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-2">
                    Best Match Skin Type (Auto-filled from Q1/Q2, editable)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {skinTypeOptions.map((st) => {
                      const active = formData.skinType === st.id;
                      return (
                        <button
                          type="button"
                          key={st.id}
                          onClick={() =>
                            setFormData({ ...formData, skinType: st.id })
                          }
                          className={`py-2.5 px-3 rounded-sm border text-xs font-bold uppercase tracking-wider transition-all ${
                            active
                              ? "bg-[#023020] border-[#023020] text-[#D4AF37]"
                              : "bg-[#FAF9F6] border-[#023020]/15 text-[#023020] hover:border-[#D4AF37]"
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Q3: Main Goal / Concerns */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-2">
                    Q3. What bothers you most right now? (Select all that apply)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {concernOptions.map((label) => {
                      const active = formData.concerns.includes(label);
                      return (
                        <button
                          type="button"
                          key={label}
                          onClick={() => toggleConcern(label)}
                          className={`p-3 rounded-sm border flex items-center justify-between text-left transition-all ${
                            active
                              ? "bg-[#023020] border-[#023020] text-[#D4AF37]"
                              : "bg-[#FAF9F6] border-[#023020]/15 text-[#023020] hover:border-[#D4AF37]"
                          }`}
                        >
                          <span className="text-xs font-bold">{label}</span>
                          {active && <FaCheckCircle className="shrink-0 ml-2" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Q4: Current Routine & Hair Oils */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                    Q4. What are you currently using on your face (or hair oils touching your forehead)?
                  </label>
                  <textarea
                    rows={3}
                    value={formData.currentRoutine}
                    onChange={(e) =>
                      setFormData({ ...formData, currentRoutine: e.target.value })
                    }
                    placeholder="List any cleansers, creams, serums, soaps, or hair oils you currently use..."
                    className="w-full px-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Q5: Age Range */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-2">
                    Q5. Your Age Range
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {ageOptions.map((age) => {
                      const active = formData.ageBracket === age.id;
                      return (
                        <button
                          type="button"
                          key={age.id}
                          onClick={() =>
                            setFormData({ ...formData, ageBracket: age.id })
                          }
                          className={`py-2.5 px-3 rounded-sm border text-xs font-bold transition-all ${
                            active
                              ? "bg-[#023020] border-[#023020] text-[#D4AF37]"
                              : "bg-[#FAF9F6] border-[#023020]/15 text-[#023020] hover:border-[#D4AF37]"
                          }`}
                        >
                          {age.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Q6: Safety Check */}
                <div className="bg-[#FFF8E6] border border-[#D4AF37] rounded-sm p-4 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#7A4A00]">
                    <FaShieldAlt className="text-[#D4AF37]" />
                    <span>Q6. Safety Check (Before Recommending Actives)</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#023020] mb-2">
                      Are you currently pregnant or breastfeeding?
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: "no", label: "No" },
                        { id: "yes", label: "Yes" },
                        { id: "prefer_not_to_say", label: "Prefer not to say" },
                      ].map((opt) => (
                        <button
                          type="button"
                          key={opt.id}
                          onClick={() =>
                            setFormData({
                              ...formData,
                              isPregnantOrBreastfeeding: opt.id,
                            })
                          }
                          className={`px-4 py-2 rounded-sm border text-xs font-bold transition-all ${
                            formData.isPregnantOrBreastfeeding === opt.id
                              ? "bg-[#023020] border-[#023020] text-[#D4AF37]"
                              : "bg-white border-[#023020]/20 text-[#023020]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#023020] mb-1">
                        Using any prescription creams?
                      </label>
                      <input
                        type="text"
                        value={formData.usingPrescriptionCreams}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            usingPrescriptionCreams: e.target.value,
                          })
                        }
                        placeholder="e.g. None, tretinoin, steroid cream..."
                        className="w-full px-3 py-2.5 bg-white border border-[#023020]/20 rounded-sm text-xs text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#023020] mb-1">
                        Any known skincare allergies?
                      </label>
                      <input
                        type="text"
                        value={formData.allergies}
                        onChange={(e) =>
                          setFormData({ ...formData, allergies: e.target.value })
                        }
                        placeholder="e.g. None, fragrance, benzoyl peroxide..."
                        className="w-full px-3 py-2.5 bg-white border border-[#023020]/20 rounded-sm text-xs text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>
                </div>

                {/* Extra Notes */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                    Any Extra Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    placeholder="When did the bumps/spots start, or anything else we should know?"
                    className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: KES 350 Assessment Checkout Card */}
            <div className="bg-white rounded-sm shadow-xl border border-[#023020]/15 p-6 md:p-7 space-y-5 lg:sticky lg:top-28">
              <div className="flex items-center gap-3 pb-4 border-b border-[#023020]/10">
                <div className="w-11 h-11 rounded-sm bg-[#023020] text-[#D4AF37] flex items-center justify-center shrink-0">
                  <FaUserMd className="text-lg" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] block">
                    Specialist Review
                  </span>
                  <h3 className="font-serif font-bold text-lg text-[#023020]">
                    Assessment Summary
                  </h3>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-[#023020]/80">
                <li className="flex items-start gap-2">
                  <FaCheckCircle className="text-emerald-700 mt-0.5 shrink-0" />
                  <span>1-on-1 review of your uploaded skin photos</span>
                </li>
                <li className="flex items-start gap-2">
                  <FaCheckCircle className="text-emerald-700 mt-0.5 shrink-0" />
                  <span>Custom AM & PM treatment plan sent via WhatsApp & Email</span>
                </li>
                <li className="flex items-start gap-2">
                  <FaCheckCircle className="text-emerald-700 mt-0.5 shrink-0" />
                  <span>Results delivered within 24 hours</span>
                </li>
              </ul>

              <div className="bg-[#023020] text-white p-4 rounded-sm space-y-2 text-xs">
                <div className="flex justify-between text-white/75">
                  <span>Photos Attached</span>
                  <span className="font-bold text-white">{photos.length} / 3</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-white/15">
                  <span className="font-bold uppercase tracking-wider text-[#D4AF37]">
                    Assessment Fee
                  </span>
                  <span className="text-2xl font-bold text-white">
                    KES {ASSESSMENT_FEE_KES}
                  </span>
                </div>
              </div>

              <img
                src="https://res.cloudinary.com/dap91fhxh/image/upload/v1780758763/images_elzno3.jpg"
                alt="Pesapal M-Pesa and Card Payment"
                className="w-full rounded-sm border border-[#023020]/10"
              />

              <button
                type="submit"
                disabled={isProcessing || !!phoneError}
                className="w-full bg-[#D4AF37] text-[#023020] py-4 px-5 rounded-sm font-extrabold text-xs uppercase tracking-wider hover:bg-[#c49f2c] transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    <span>{statusText || "Submitting..."}</span>
                  </>
                ) : (
                  <>
                    <FaCreditCard />
                    <span>Submit Photos & Pay KES {ASSESSMENT_FEE_KES}</span>
                  </>
                )}
              </button>

              <div className="text-center text-[11px] text-[#023020]/60 flex items-center justify-center gap-1.5">
                <FaLock className="text-[#D4AF37]" />
                <span>Secure M-Pesa & Card Checkout via Pesapal</span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default SkinClinic;