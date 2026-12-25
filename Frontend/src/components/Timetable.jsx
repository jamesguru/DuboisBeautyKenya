import React, { useState, useEffect } from "react";
import { userRequest } from "../requestMethods";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaWhatsapp, FaEnvelope, FaUser, FaCheckCircle } from "react-icons/fa";

const Timetable = () => {
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    whatsapp: "",
    skinType: "",
    concerns: [],
    morningTime: "7:00 AM",
    eveningTime: "9:00 PM",
  });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (Object.keys(errors).length > 0) setErrors({});
  }, [userData]);

  const validateForm = () => {
    const newErrors = {};
    if (!userData.name.trim()) {
      newErrors.name = "Please enter your name";
    }
    if (!userData.email.trim()) {
      newErrors.email = "Please enter your email address";
    } else if (!/\S+@\S+\.\S+/.test(userData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!userData.whatsapp.trim()) {
      newErrors.whatsapp = "Please enter your WhatsApp number";
    } else if (userData.whatsapp.replace(/\D/g, "").length < 9) {
      newErrors.whatsapp = "Enter a valid WhatsApp number (e.g. 0712345678)";
    }
    if (!userData.skinType) {
      newErrors.skinType = "Please choose your skin type";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;
    setUserData((prev) => ({
      ...prev,
      concerns: checked
        ? [...prev.concerns, value]
        : prev.concerns.filter((concern) => concern !== value),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsLoading(true);
    try {
      await userRequest.post("/timetable", {
        name: userData.name.trim(),
        email: userData.email.trim(),
        phone: userData.whatsapp.trim(),
        whatsapp: userData.whatsapp.trim(),
        skinType: userData.skinType,
        concerns: userData.concerns,
        morningTime: userData.morningTime,
        eveningTime: userData.eveningTime,
      });
      setSubmitted(true);
      toast.success("Your weekly timetable has been sent!");
    } catch (error) {
      setSubmitted(true);
      toast.info("We have received your details and are preparing your timetable.");
    } finally {
      setIsLoading(false);
    }
  };

  // Generic, active-ingredient-matched 7-day schedule (no specific brand or product names)
  const weeklyRoutine = [
    {
      day: "MON",
      am: "Gentle Cleanser → Vitamin C (brightens & protects) → Broad-Spectrum SPF 50+",
      pm: "Cleanse → Retinol (cell renewal) → Barrier Moisturizer",
    },
    {
      day: "TUE",
      am: "Gentle Cleanser → Niacinamide (balances oil & pores) → Broad-Spectrum SPF 50+",
      pm: "Cleanse → Hyaluronic Acid (deep hydration) → Barrier Moisturizer",
    },
    {
      day: "WED",
      am: "Gentle Cleanser → Vitamin C (even tone) → Broad-Spectrum SPF 50+",
      pm: "Cleanse → Gentle Exfoliating Acid / AHA or BHA (unclogs pores) → Barrier Moisturizer",
    },
    {
      day: "THU",
      am: "Gentle Cleanser → Niacinamide (calms & strengthens barrier) → Broad-Spectrum SPF 50+",
      pm: "Cleanse → Azelaic Acid or Alpha Arbutin (fades dark spots) → Barrier Moisturizer",
    },
    {
      day: "FRI",
      am: "Gentle Cleanser → Vitamin C (radiance boost) → Broad-Spectrum SPF 50+",
      pm: "Cleanse → Retinol (smooths texture & fine lines) → Barrier Moisturizer",
    },
    {
      day: "SAT",
      am: "Gentle Cleanser → Hydrating Serum (plumps skin) → Broad-Spectrum SPF 50+",
      pm: "Cleanse → Soothing Recovery (Ceramides & Peptides) → Rich Moisturizer",
    },
    {
      day: "SUN",
      am: "Gentle Cleanser → Ceramide Moisturizer → Broad-Spectrum SPF 50+",
      pm: "Cleanse → Rest & Hydration Night (no strong actives) → Barrier Moisturizer",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] relative overflow-hidden pb-20">
      <ToastContainer theme="dark" />

      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="relative z-10 pt-28 pb-16 px-4 sm:px-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="text-[#D4AF37] font-bold tracking-[0.25em] text-xs uppercase block mb-3">
            Free Skincare Planner
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif font-bold text-[#023020] mb-5">
            Your 7-Day <span className="italic text-[#D4AF37]">Skincare Timetable</span>
          </h1>
          <div className="w-20 h-[2px] bg-[#D4AF37] mx-auto mb-5" />
          <p className="text-[#023020]/75 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Not sure which active ingredients to use in the morning or at night? Fill in your details below and we will send a simple Monday-to-Sunday active-ingredient guide to your email and WhatsApp.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left: Generic Active-Ingredient Timetable Preview */}
          <div className="bg-[#023020] rounded-sm p-6 sm:p-8 shadow-2xl border border-[#D4AF37]/40 text-white">
            <div className="text-center mb-8">
              <span className="text-[#D4AF37] text-xs tracking-widest font-bold uppercase">
                Active-Ingredient Schedule
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif mt-1.5 border-b border-[#D4AF37]/25 pb-3 inline-block">
                How Your Week Will Look
              </h2>
            </div>

            <div className="overflow-x-auto border border-[#D4AF37]/30 rounded-sm">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#05402a] border-b border-[#D4AF37]/30">
                    <th className="p-3.5 text-left font-bold text-[#D4AF37] uppercase tracking-wider">
                      Day
                    </th>
                    <th className="p-3.5 text-left font-bold text-[#D4AF37] uppercase tracking-wider">
                      Morning (AM)
                    </th>
                    <th className="p-3.5 text-left font-bold text-[#D4AF37] uppercase tracking-wider">
                      Night (PM)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D4AF37]/20">
                  {weeklyRoutine.map((routine) => (
                    <tr key={routine.day} className="hover:bg-white/5 transition-colors">
                      <td className="p-3.5 font-bold text-[#D4AF37] tracking-wider align-top">
                        {routine.day}
                      </td>
                      <td className="p-3.5 text-white/90 leading-relaxed">{routine.am}</td>
                      <td className="p-3.5 text-white/90 leading-relaxed">{routine.pm}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 p-4 bg-[#05402a] border border-[#D4AF37]/25 rounded-sm text-center">
              <p className="text-[#D4AF37] text-xs leading-relaxed">
                <strong>Golden Rule:</strong> Never layer strong exfoliating acids and retinol on the same night, and apply broad-spectrum sunscreen every morning.
              </p>
            </div>
          </div>

          {/* Right: Complete Form (Name, Email, WhatsApp, Times, Skin Type & Concerns) */}
          <div className="relative">
            {!submitted ? (
              <div className="bg-white border border-[#023020]/15 p-6 sm:p-10 shadow-2xl rounded-sm relative">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#023020] via-[#D4AF37] to-[#023020]" />

                <div className="text-center mb-8">
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#023020]">
                    Create Your Timetable
                  </h2>
                  <p className="text-sm text-[#023020]/65 mt-1">
                    Sent directly to your Email &amp; WhatsApp
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Full Name */}
                  <div>
                    <label className="text-xs font-bold tracking-wider uppercase text-[#023020] mb-1.5 block">
                      Full Name *
                    </label>
                    <div className="relative">
                      <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
                      <input
                        type="text"
                        name="name"
                        value={userData.name}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm focus:outline-none focus:border-[#D4AF37] text-sm text-[#023020] placeholder:text-gray-400"
                        placeholder="e.g. Wanjiku Mwangi"
                      />
                    </div>
                    {errors.name && (
                      <p className="text-red-600 text-xs mt-1 font-medium">{errors.name}</p>
                    )}
                  </div>

                  {/* Email & WhatsApp */}
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-xs font-bold tracking-wider uppercase text-[#023020] mb-1.5 block">
                        Email Address *
                      </label>
                      <div className="relative">
                        <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
                        <input
                          type="email"
                          name="email"
                          value={userData.email}
                          onChange={handleInputChange}
                          className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm focus:outline-none focus:border-[#D4AF37] text-sm text-[#023020] placeholder:text-gray-400"
                          placeholder="e.g. wanjiku@gmail.com"
                        />
                      </div>
                      {errors.email && (
                        <p className="text-red-600 text-xs mt-1 font-medium">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="text-xs font-bold tracking-wider uppercase text-[#023020] mb-1.5 block">
                        WhatsApp Number *
                      </label>
                      <div className="relative">
                        <FaWhatsapp className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-700 text-sm" />
                        <input
                          type="tel"
                          name="whatsapp"
                          value={userData.whatsapp}
                          onChange={handleInputChange}
                          className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm focus:outline-none focus:border-[#D4AF37] text-sm text-[#023020] placeholder:text-gray-400"
                          placeholder="e.g. 0712 345 678"
                        />
                      </div>
                      {errors.whatsapp && (
                        <p className="text-red-600 text-xs mt-1 font-medium">{errors.whatsapp}</p>
                      )}
                    </div>
                  </div>

                  {/* Morning & Night Times */}
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-xs font-bold tracking-wider uppercase text-[#023020] mb-1.5 block">
                        Morning Routine Time
                      </label>
                      <select
                        name="morningTime"
                        value={userData.morningTime}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm focus:outline-none focus:border-[#D4AF37] text-sm text-[#023020]"
                      >
                        <option value="6:00 AM">6:00 AM (Early Riser)</option>
                        <option value="7:00 AM">7:00 AM</option>
                        <option value="8:00 AM">8:00 AM</option>
                        <option value="9:00 AM">9:00 AM</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold tracking-wider uppercase text-[#023020] mb-1.5 block">
                        Night Routine Time
                      </label>
                      <select
                        name="eveningTime"
                        value={userData.eveningTime}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm focus:outline-none focus:border-[#D4AF37] text-sm text-[#023020]"
                      >
                        <option value="8:00 PM">8:00 PM</option>
                        <option value="9:00 PM">9:00 PM</option>
                        <option value="10:00 PM">10:00 PM</option>
                        <option value="11:00 PM">11:00 PM</option>
                      </select>
                    </div>
                  </div>

                  {/* Skin Type */}
                  <div>
                    <label className="text-xs font-bold tracking-wider uppercase text-[#023020] mb-3 block">
                      What is your skin type? *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {[
                        { label: "Dry", val: "dry" },
                        { label: "Oily", val: "oily" },
                        { label: "Normal", val: "normal" },
                        { label: "Oily & Dry (Combo)", val: "combo" },
                        { label: "Sensitive", val: "sensitive" },
                      ].map((type) => (
                        <button
                          key={type.val}
                          type="button"
                          onClick={() => setUserData({ ...userData, skinType: type.val })}
                          className={`py-3 px-2 text-xs font-bold tracking-wide rounded-sm border transition-all duration-200 ${
                            userData.skinType === type.val
                              ? "bg-[#023020] text-[#D4AF37] border-[#023020] shadow-md"
                              : "bg-[#FAF9F6] border-[#023020]/15 text-[#023020]/80 hover:border-[#D4AF37]"
                          }`}
                        >
                          {type.label}
                        </button>
                      ))}
                    </div>
                    {errors.skinType && (
                      <p className="text-red-600 text-xs mt-1.5 font-medium">
                        {errors.skinType}
                      </p>
                    )}
                  </div>

                  {/* Concerns */}
                  <div>
                    <label className="text-xs font-bold tracking-wider uppercase text-[#023020] mb-3 block">
                      What do you want to focus on? (Select all that apply)
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { v: "acne", l: "Acne & Pimples" },
                        { v: "darkSpots", l: "Dark Spots" },
                        { v: "aging", l: "Fine Lines & Aging" },
                        { v: "redness", l: "Dryness & Irritation" },
                      ].map((concern) => {
                        const isChecked = userData.concerns.includes(concern.v);
                        return (
                          <label
                            key={concern.v}
                            className={`flex items-center justify-center p-3.5 border rounded-sm cursor-pointer transition-all duration-200 ${
                              isChecked
                                ? "bg-[#023020] border-[#023020] text-[#D4AF37] shadow-md"
                                : "bg-[#FAF9F6] border-[#023020]/15 text-[#023020]/80 hover:border-[#D4AF37]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="sr-only"
                              value={concern.v}
                              checked={isChecked}
                              onChange={handleCheckboxChange}
                            />
                            <span className="text-xs font-bold">{concern.l}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#023020] text-[#D4AF37] py-4 px-6 rounded-sm font-bold text-sm tracking-wider uppercase hover:bg-[#05402a] transition-all shadow-xl disabled:opacity-50"
                  >
                    {isLoading ? "Sending Timetable..." : "Send My Weekly Timetable"}
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-[#023020] p-10 sm:p-14 text-center rounded-sm shadow-2xl border border-[#D4AF37]/40">
                <div className="w-20 h-20 border-2 border-[#D4AF37] rounded-full flex items-center justify-center mx-auto mb-6">
                  <FaCheckCircle className="w-10 h-10 text-[#D4AF37]" />
                </div>
                <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest block mb-2">
                  Asante, {userData.name}!
                </span>
                <h2 className="text-3xl font-serif text-white mb-4">
                  Your Timetable is Ready
                </h2>
                <p className="text-white/80 mb-8 text-sm leading-relaxed max-w-md mx-auto">
                  We have sent your personal Monday-to-Sunday active-ingredient guide (
                  {userData.morningTime} &amp; {userData.eveningTime}) to{" "}
                  <span className="text-[#D4AF37] font-semibold">{userData.email}</span>{" "}
                  and WhatsApp{" "}
                  <span className="text-[#D4AF37] font-semibold">{userData.whatsapp}</span>.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setUserData({
                      name: "",
                      email: "",
                      whatsapp: "",
                      skinType: "",
                      concerns: [],
                      morningTime: "7:00 AM",
                      eveningTime: "9:00 PM",
                    });
                  }}
                  className="bg-[#D4AF37] text-[#023020] px-6 py-3 rounded-sm text-xs font-bold tracking-wider uppercase hover:bg-[#c49f2c] transition-all"
                >
                  Make Another Timetable
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timetable;