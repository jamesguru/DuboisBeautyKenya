import React, { useState, useEffect, useMemo } from "react";
import { userRequest } from "../requestMethods";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  FaWhatsapp,
  FaEnvelope,
  FaUser,
  FaCheckCircle,
  FaDownload,
  FaFilePdf,
  FaShieldAlt,
} from "react-icons/fa";

const AGE_OPTIONS = [
  { val: "20-30", label: "20–30 yrs" },
  { val: "30-40", label: "30–40 yrs" },
  { val: "50-60+", label: "50–60+ yrs" },
];

const SKIN_TYPE_OPTIONS = [
  { val: "dry", label: "Dry" },
  { val: "oily", label: "Oily" },
  { val: "normal", label: "Normal" },
  { val: "combo", label: "Combination" },
  { val: "sensitive", label: "Sensitive" },
];

const CONCERN_OPTIONS = [
  "Acne & Pimples",
  "Hyperpigmentation",
  "Dark Spots & Acne Marks",
  "Melasma / Stubborn Patches",
  "Dullness & Uneven Tone",
  "Large Pores & Texture",
  "Blackheads & Whiteheads",
  "Excess Oil & Shine",
  "Fine Lines & Aging",
  "Dryness & Irritation",
  "Dehydrated Skin",
  "Razor Bumps / Ingrown Hairs",
];

const RETINOL_PRECAUTIONS = [
  "Night (PM) use only: Apply a pea-sized amount to clean, dry skin before your moisturizer.",
  "Start slow: Begin 2–3 nights per week and build up gradually as your skin adjusts.",
  "Mandatory daytime sunscreen: Always apply Broad-Spectrum SPF 50+ every morning (Retinol increases sun sensitivity).",
  "Do not mix on the same night with strong exfoliating acids (AHA/BHA) or harsh scrubs.",
  "Avoid around the eyes, lips, and corners of the nose. Avoid Retinol if pregnant or breastfeeding.",
];

// Dynamically builds a 7-day active-ingredient timetable based on Age, Skin Type & Concerns
// Uses generic routine steps and active ingredients only (no brand or product names)
const generateCustomTimetable = ({ ageBracket, skinType, concerns }) => {
  const hasAcne = concerns.includes("Acne & Pimples");
  const hasHyper =
    concerns.includes("Hyperpigmentation") ||
    concerns.includes("Dark Spots & Acne Marks") ||
    concerns.includes("Melasma / Stubborn Patches");
  const hasMelasma = concerns.includes("Melasma / Stubborn Patches");
  const hasDullness = concerns.includes("Dullness & Uneven Tone");
  const hasAging = concerns.includes("Fine Lines & Aging");
  const hasDryness =
    concerns.includes("Dryness & Irritation") ||
    concerns.includes("Dehydrated Skin");
  const hasTexture =
    concerns.includes("Large Pores & Texture") ||
    concerns.includes("Blackheads & Whiteheads");
  const hasExcessOil = concerns.includes("Excess Oil & Shine");
  const hasRazorBumps = concerns.includes("Razor Bumps / Ingrown Hairs");

  const isSensitive = skinType === "sensitive";
  const isDry = skinType === "dry" || hasDryness;
  const isOily = skinType === "oily" || hasExcessOil;
  const isCombo = skinType === "combo";
  const isAbove30 = ageBracket === "30-40" || ageBracket === "50-60+";
  const isMature = ageBracket === "50-60+";

  // Cleanser
  const cleanserAM =
    isOily || ((hasAcne || hasRazorBumps) && !isSensitive)
      ? "Balancing Gel Cleanser"
      : isDry || isSensitive
      ? "Gentle Hydrating Cleanser"
      : isCombo
      ? "Low-pH Gel Cleanser"
      : "Gentle Cleanser";

  const cleanserPM =
    (hasAcne || hasTexture || hasRazorBumps || isOily) && !isSensitive
      ? "Purifying BHA / Salicylic Cleanser"
      : cleanserAM;

  // Moisturizer
  const moisturizerAM = isOily
    ? "Lightweight Oil-Free Gel Moisturizer"
    : isDry || isMature
    ? "Rich Ceramide Barrier Cream"
    : isCombo
    ? "Lightweight Moisturizer (richer on cheeks)"
    : "Hydrating Ceramide Moisturizer";

  const moisturizerPM =
    isMature || isDry
      ? "Rich Ceramide & Peptide Night Cream"
      : isOily
      ? "Lightweight Barrier Gel Cream"
      : "Barrier Repair Moisturizer";

  const spf = hasHyper || hasMelasma
    ? "Tinted or Broad-Spectrum SPF 50+ (Mandatory — reapply every 2–3 hrs outdoors)"
    : isOily
    ? "Matte Broad-Spectrum SPF 50+ (Mandatory)"
    : "Broad-Spectrum SPF 50+ (Mandatory)";

  // Morning Antioxidant
  const amAntioxidant = isSensitive
    ? "Soothing Niacinamide (5%) or Green Tea Serum"
    : hasHyper || hasDullness || !hasAcne
    ? "Vitamin C Antioxidant Serum (brightens & protects)"
    : "Niacinamide (10%) Oil-Control Serum";

  // Morning Secondary Targeted Active
  const amSecondary = hasMelasma
    ? "Tranexamic Acid or Alpha Arbutin (targets stubborn patches)"
    : hasHyper
    ? "Alpha Arbutin (fades hyperpigmentation & dark marks)"
    : isDry || isMature
    ? "Hyaluronic Acid (apply on damp skin)"
    : "Niacinamide (balances oil & refines pores)";

  // Night Renewal (Retinol automatically included for 30+)
  const useRetinol = isAbove30 || hasAging || hasTexture;

  const pmRetinolStep = isSensitive
    ? "Gentle Low-Strength Retinol (PM only, sandwich over moisturizer)"
    : isMature
    ? "Retinol + Peptide Support (PM only — cell renewal & firming)"
    : "Retinol (PM only — pea-sized amount, start 2–3 nights/week)";

  const pmRenewal = useRetinol
    ? pmRetinolStep
    : hasHyper
    ? "Alpha Arbutin + Niacinamide (even tone)"
    : "Hyaluronic Acid & Ceramides";

  // Exfoliation Night
  const pmExfoliate = isSensitive
    ? "Gentle Rest & Barrier Night (Ceramides only)"
    : hasRazorBumps
    ? "Gentle BHA / Salicylic Acid (prevents ingrown hairs — no Retinol tonight)"
    : hasAcne || isOily || hasTexture
    ? "Gentle BHA / Salicylic Acid Exfoliant (unclogs pores — no Retinol tonight)"
    : hasHyper || hasDullness
    ? "Gentle Lactic Acid or Mandelic Acid (fades pigment safely — no Retinol tonight)"
    : "Gentle AHA / Lactic Acid Exfoliant (no Retinol tonight)";

  // Targeted Treatment Night (Thursday)
  const pmTargeted = hasMelasma
    ? "Azelaic Acid (10%) or Tranexamic Acid (stubborn pigment)"
    : hasHyper
    ? "Azelaic Acid or Alpha Arbutin (fades hyperpigmentation)"
    : hasAcne
    ? "Azelaic Acid (calms breakouts & redness)"
    : hasRazorBumps
    ? "Soothing Niacinamide + Azelaic Acid (calms shave bumps)"
    : isMature
    ? "Peptide & Collagen Recovery Serum"
    : "Hyaluronic Acid (deep hydration)";

  return {
    useRetinol,
    rows: [
      {
        day: "MON",
        am: `${cleanserAM} -> ${amAntioxidant} -> ${spf}`,
        pm: `${cleanserPM} -> ${pmRenewal} -> ${moisturizerPM}`,
      },
      {
        day: "TUE",
        am: `${cleanserAM} -> ${amSecondary} -> ${moisturizerAM} -> ${spf}`,
        pm: `${cleanserPM} -> Hyaluronic Acid (hydration & barrier night) -> ${moisturizerPM}`,
      },
      {
        day: "WED",
        am: `${cleanserAM} -> ${amAntioxidant} -> ${spf}`,
        pm: `${cleanserPM} -> ${pmExfoliate} -> ${moisturizerPM}`,
      },
      {
        day: "THU",
        am: `${cleanserAM} -> ${amSecondary} -> ${moisturizerAM} -> ${spf}`,
        pm: `${cleanserPM} -> ${pmTargeted} -> ${moisturizerPM}`,
      },
      {
        day: "FRI",
        am: `${cleanserAM} -> ${amAntioxidant} -> ${spf}`,
        pm: `${cleanserPM} -> ${
          useRetinol ? pmRetinolStep : "Peptide & Hydration Serum"
        } -> ${moisturizerPM}`,
      },
      {
        day: "SAT",
        am: `${cleanserAM} -> Hydrating Serum (plumps skin) -> ${moisturizerAM} -> ${spf}`,
        pm: `${cleanserPM} -> Soothing Recovery (Ceramides & Peptides) -> ${moisturizerPM}`,
      },
      {
        day: "SUN",
        am: `${cleanserAM} -> ${moisturizerAM} -> ${spf}`,
        pm: `${cleanserPM} -> Rest & Barrier Night (no strong actives) -> ${moisturizerPM}`,
      },
    ],
  };
};

const Timetable = () => {
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    whatsapp: "",
    ageBracket: "30-40",
    skinType: "",
    concerns: [],
    morningTime: "7:00 AM",
    eveningTime: "9:00 PM",
  });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfDoc, setPdfDoc] = useState(null);

  useEffect(() => {
    if (Object.keys(errors).length > 0) setErrors({});
  }, [userData]);

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  const { rows: customRoutine, useRetinol } = useMemo(
    () =>
      generateCustomTimetable({
        ageBracket: userData.ageBracket,
        skinType: userData.skinType || "normal",
        concerns: userData.concerns,
      }),
    [userData.ageBracket, userData.skinType, userData.concerns]
  );

  const validateForm = () => {
    const newErrors = {};
    if (!userData.name.trim()) newErrors.name = "Please enter your name";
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
    if (!userData.skinType) newErrors.skinType = "Please choose your skin type";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (value) => {
    setUserData((prev) => ({
      ...prev,
      concerns: prev.concerns.includes(value)
        ? prev.concerns.filter((c) => c !== value)
        : [...prev.concerns, value],
    }));
  };

  const buildBrandedPdf = (data, routineRows, includesRetinol) => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    // Forest green header bar
    doc.setFillColor(2, 48, 32);
    doc.rect(0, 0, 210, 40, "F");
    doc.setFillColor(212, 175, 55);
    doc.rect(0, 40, 210, 2.5, "F");

    doc.setTextColor(212, 175, 55);
    doc.setFont("times", "bold");
    doc.setFontSize(26);
    doc.text("DB", 14, 21);

    doc.setTextColor(255, 255, 255);
    doc.setFont("times", "bold");
    doc.setFontSize(18);
    doc.text("DUBOIS BEAUTY", 34, 19);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(243, 226, 162);
    doc.text("Custom 7-Day Active-Ingredient Skincare Timetable", 34, 27);

    // Client Profile Box
    doc.setFillColor(250, 249, 246);
    doc.setDrawColor(212, 175, 55);
    doc.roundedRect(14, 48, 182, 28, 2, 2, "FD");

    doc.setTextColor(2, 48, 32);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(`Prepared For: ${data.name}`, 20, 56);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(`Age Range: ${data.ageBracket} yrs`, 20, 63);
    doc.text(`Skin Type: ${data.skinType.toUpperCase()}`, 20, 69);
    doc.text(`AM: ${data.morningTime}   |   PM: ${data.eveningTime}`, 102, 56);
    doc.text(
      `Focus: ${
        data.concerns.length > 0
          ? data.concerns.join(", ")
          : "General Glow & Protection"
      }`,
      102,
      63,
      { maxWidth: 88 }
    );
    doc.text(`WhatsApp: ${data.whatsapp}`, 102, 72);

    // 7-Day Custom Table
    autoTable(doc, {
      startY: 82,
      head: [["Day", "Morning (AM) — Always with Sunscreen", "Night (PM)"]],
      body: routineRows.map((r) => [r.day, r.am, r.pm]),
      theme: "grid",
      headStyles: {
        fillColor: [2, 48, 32],
        textColor: [212, 175, 55],
        fontStyle: "bold",
        fontSize: 9,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [28, 40, 32],
        cellPadding: 3.5,
      },
      alternateRowStyles: {
        fillColor: [246, 243, 234],
      },
      columnStyles: {
        0: { cellWidth: 16, fontStyle: "bold", textColor: [2, 48, 32] },
        1: { cellWidth: 83 },
        2: { cellWidth: 83 },
      },
      margin: { left: 14, right: 14 },
    });

    let currentY = doc.lastAutoTable.finalY + 8;

    // Retinol Precautions Box (for 30+ / Retinol plans)
    if (includesRetinol) {
      doc.setFillColor(255, 248, 230);
      doc.setDrawColor(212, 175, 55);
      doc.roundedRect(14, currentY, 182, 40, 2, 2, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(122, 74, 0);
      doc.text(
        "RETINOL SAFETY & APPLICATION PRECAUTIONS (30+ ROUTINE):",
        20,
        currentY + 7
      );
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(40, 35, 20);
      let lineY = currentY + 13;
      RETINOL_PRECAUTIONS.forEach((tip) => {
        doc.text(`• ${tip}`, 20, lineY, { maxWidth: 170 });
        lineY += 5.2;
      });
      currentY += 46;
    }

    // General Rules Box
    if (currentY < 252) {
      doc.setFillColor(237, 243, 239);
      doc.setDrawColor(2, 48, 32);
      doc.roundedRect(14, currentY, 182, 22, 2, 2, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(2, 48, 32);
      doc.text("DAYTIME SUNSCREEN & GENERAL RULES:", 20, currentY + 6.5);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(
        "• Apply 2 full finger-lengths of Broad-Spectrum SPF 50+ every morning and reapply if outdoors.",
        20,
        currentY + 12.5
      );
      doc.text(
        "• Patch test any new active ingredient on your jawline or inner arm for 24–48 hours before full use.",
        20,
        currentY + 18
      );
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(92, 107, 97);
    doc.text(
      "Dubois Beauty • WhatsApp: 0727632051 • Skin Analysis (KSh 350): duboisbeauty.co.ke/skin-clinic",
      105,
      287,
      { align: "center" }
    );

    return doc;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsLoading(true);
    try {
      const doc = buildBrandedPdf(userData, customRoutine, useRetinol);
      const blob = doc.output("blob");
      const url = URL.createObjectURL(blob);
      setPdfDoc(doc);
      setPdfUrl(url);

      try {
        await userRequest.post("/timetable", {
          name: userData.name.trim(),
          email: userData.email.trim(),
          phone: userData.whatsapp.trim(),
          whatsapp: userData.whatsapp.trim(),
          ageBracket: userData.ageBracket,
          skinType: userData.skinType,
          concerns: userData.concerns,
          morningTime: userData.morningTime,
          eveningTime: userData.eveningTime,
          includesRetinol: useRetinol,
          routine: customRoutine,
        });
        toast.success("Your custom DB PDF is ready & sent to your email!");
      } catch {
        toast.success("Your custom branded DB PDF is ready below!");
      }

      setSubmitted(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!pdfDoc) return;
    const safeName = userData.name.trim().replace(/\s+/g, "_") || "Client";
    pdfDoc.save(`Dubois_Beauty_Timetable_${safeName}.pdf`);
  };

  const handleSendToWhatsApp = async () => {
    if (!pdfDoc) return;
    const safeName = userData.name.trim().replace(/\s+/g, "_") || "Client";
    const pdfBlob = pdfDoc.output("blob");
    const pdfFile = new File([pdfBlob], `Dubois_Beauty_Timetable_${safeName}.pdf`, {
      type: "application/pdf",
    });

    if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
      try {
        await navigator.share({
          title: "My Dubois Beauty Custom Skincare Timetable",
          text: `Hi! Here is my custom Dubois Beauty 7-Day Skincare Timetable (${userData.ageBracket} yrs, ${userData.skinType}).`,
          files: [pdfFile],
        });
        return;
      } catch {
        // Fallback below
      }
    }

    const cleaned = userData.whatsapp.replace(/\D/g, "");
    const phone = cleaned.startsWith("0")
      ? `254${cleaned.slice(1)}`
      : cleaned.startsWith("254")
      ? cleaned
      : `254${cleaned}`;

    const retinolNote = useRetinol
      ? `\n\n*Retinol Precautions:* Use at night only (2–3x/week to start), never mix with exfoliating acids on the same night, and apply SPF 50+ every morning.`
      : "";

    const message = encodeURIComponent(
      `✨ *DUBOIS BEAUTY — Custom 7-Day Timetable*\n` +
        `Prepared for: ${userData.name}\n` +
        `Age: ${userData.ageBracket} yrs | Skin: ${userData.skinType}\n` +
        `AM: ${userData.morningTime} | PM: ${userData.eveningTime}\n\n` +
        customRoutine
          .map((r) => `*${r.day}*\nAM: ${r.am}\nPM: ${r.pm}`)
          .join("\n\n") +
        retinolNote +
        `\n\nNeed help? Chat with Dubois Beauty: 0727632051`
    );

    window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] relative overflow-hidden pb-20">
      <ToastContainer theme="dark" />
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="relative z-10 pt-28 pb-16 px-4 sm:px-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="text-[#D4AF37] font-bold tracking-[0.25em] text-xs uppercase block mb-3">
            Custom Skincare Planner
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif font-bold text-[#023020] mb-5">
            Your Custom 7-Day{" "}
            <span className="italic text-[#D4AF37]">Timetable</span>
          </h1>
          <div className="w-20 h-[2px] bg-[#D4AF37] mx-auto mb-5" />
          <p className="text-[#023020]/75 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Tailored by age, skin type, and conditions like hyperpigmentation, acne, melasma, and razor bumps—with night-only Retinol guidance for 30+ routines and mandatory daytime sunscreen.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left: Live Custom Timetable + Retinol Precautions */}
          <div className="space-y-6">
            <div className="bg-[#023020] rounded-sm p-6 sm:p-8 shadow-2xl border border-[#D4AF37]/40 text-white">
              <div className="text-center mb-6">
                <span className="text-[#D4AF37] text-xs tracking-widest font-bold uppercase">
                  Live Preview • {userData.ageBracket} yrs •{" "}
                  {(userData.skinType || "Normal").toUpperCase()}
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif mt-1.5 border-b border-[#D4AF37]/25 pb-3 inline-block">
                  Your Tailored Weekly Plan
                </h2>
              </div>

              <div className="overflow-x-auto border border-[#D4AF37]/30 rounded-sm">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-[#05402a] border-b border-[#D4AF37]/30">
                      <th className="p-3 text-left font-bold text-[#D4AF37] uppercase tracking-wider">
                        Day
                      </th>
                      <th className="p-3 text-left font-bold text-[#D4AF37] uppercase tracking-wider">
                        Morning (AM)
                      </th>
                      <th className="p-3 text-left font-bold text-[#D4AF37] uppercase tracking-wider">
                        Night (PM)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4AF37]/20">
                    {customRoutine.map((routine) => (
                      <tr
                        key={routine.day}
                        className="hover:bg-white/5 transition-colors"
                      >
                        <td className="p-3 font-bold text-[#D4AF37] tracking-wider align-top">
                          {routine.day}
                        </td>
                        <td className="p-3 text-white/90 leading-relaxed">
                          {routine.am}
                        </td>
                        <td className="p-3 text-white/90 leading-relaxed">
                          {routine.pm}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Retinol Safety & Application Precautions Box */}
              {useRetinol && (
                <div className="mt-6 p-5 bg-[#FFF8E6] text-[#2A220F] border-2 border-[#D4AF37] rounded-sm space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#7A4A00] flex items-center gap-2">
                    <FaShieldAlt className="text-[#D4AF37]" />
                    Retinol Precautions (30+ Night Routine)
                  </h3>
                  <ul className="space-y-1.5 text-[11.5px] leading-relaxed list-disc pl-4">
                    {RETINOL_PRECAUTIONS.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Right: Form OR Live Branded PDF Preview */}
          <div className="relative">
            {!submitted ? (
              <div className="bg-white border border-[#023020]/15 p-6 sm:p-10 shadow-2xl rounded-sm relative">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#023020] via-[#D4AF37] to-[#023020]" />

                <div className="text-center mb-8">
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#023020]">
                    Build My Timetable
                  </h2>
                  <p className="text-sm text-[#023020]/65 mt-1">
                    Instant branded DB PDF preview &amp; download
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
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
                        className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm focus:outline-none focus:border-[#D4AF37] text-sm text-[#023020]"
                        placeholder="e.g. Wanjiku Mwangi"
                      />
                    </div>
                    {errors.name && (
                      <p className="text-red-600 text-xs mt-1">{errors.name}</p>
                    )}
                  </div>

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
                          className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm focus:outline-none focus:border-[#D4AF37] text-sm text-[#023020]"
                          placeholder="e.g. wanjiku@gmail.com"
                        />
                      </div>
                      {errors.email && (
                        <p className="text-red-600 text-xs mt-1">
                          {errors.email}
                        </p>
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
                          className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm focus:outline-none focus:border-[#D4AF37] text-sm text-[#023020]"
                          placeholder="e.g. 0712 345 678"
                        />
                      </div>
                      {errors.whatsapp && (
                        <p className="text-red-600 text-xs mt-1">
                          {errors.whatsapp}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Age Range */}
                  <div>
                    <label className="text-xs font-bold tracking-wider uppercase text-[#023020] mb-2.5 block">
                      Your Age Range *{" "}
                      <span className="text-[#D4AF37] normal-case font-medium">
                        (30+ automatically includes night Retinol guidance)
                      </span>
                    </label>
                    <div className="grid grid-cols-3 gap-2.5">
                      {AGE_OPTIONS.map((age) => (
                        <button
                          key={age.val}
                          type="button"
                          onClick={() =>
                            setUserData({ ...userData, ageBracket: age.val })
                          }
                          className={`py-2.5 px-2 text-xs font-bold rounded-sm border transition-all ${
                            userData.ageBracket === age.val
                              ? "bg-[#023020] text-[#D4AF37] border-[#023020] shadow-md"
                              : "bg-[#FAF9F6] border-[#023020]/15 text-[#023020]/80 hover:border-[#D4AF37]"
                          }`}
                        >
                          {age.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Skin Type */}
                  <div>
                    <label className="text-xs font-bold tracking-wider uppercase text-[#023020] mb-2.5 block">
                      What is your skin type? *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {SKIN_TYPE_OPTIONS.map((type) => (
                        <button
                          key={type.val}
                          type="button"
                          onClick={() =>
                            setUserData({ ...userData, skinType: type.val })
                          }
                          className={`py-2.5 px-2 text-xs font-bold rounded-sm border transition-all ${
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
                      <p className="text-red-600 text-xs mt-1.5">
                        {errors.skinType}
                      </p>
                    )}
                  </div>

                  {/* Expanded Conditions / Concerns */}
                  <div>
                    <label className="text-xs font-bold tracking-wider uppercase text-[#023020] mb-2.5 block">
                      Conditions / Focus Areas (Select all that apply)
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      {CONCERN_OPTIONS.map((concern) => {
                        const isChecked = userData.concerns.includes(concern);
                        return (
                          <button
                            key={concern}
                            type="button"
                            onClick={() => handleCheckboxChange(concern)}
                            className={`p-3 border rounded-sm text-xs font-bold transition-all text-left sm:text-center ${
                              isChecked
                                ? "bg-[#023020] border-[#023020] text-[#D4AF37] shadow-md"
                                : "bg-[#FAF9F6] border-[#023020]/15 text-[#023020]/80 hover:border-[#D4AF37]"
                            }`}
                          >
                            {concern}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* AM / PM Times */}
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

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#023020] text-[#D4AF37] py-4 px-6 rounded-sm font-bold text-sm tracking-wider uppercase hover:bg-[#05402a] transition-all shadow-xl flex items-center justify-center gap-2"
                  >
                    <FaFilePdf />
                    {isLoading
                      ? "Generating Custom PDF..."
                      : "Generate & Preview My Custom PDF"}
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-white border-2 border-[#D4AF37]/50 p-6 sm:p-8 rounded-sm shadow-2xl space-y-5">
                <div className="flex items-center gap-2.5 border-b border-[#023020]/10 pb-4">
                  <FaCheckCircle className="text-emerald-700 text-xl" />
                  <div>
                    <h2 className="text-xl font-serif font-bold text-[#023020]">
                      Your Custom DB PDF is Ready
                    </h2>
                    <p className="text-xs text-[#023020]/60">
                      Tailored for {userData.name} ({userData.ageBracket} yrs,{" "}
                      {userData.skinType})
                    </p>
                  </div>
                </div>

                {pdfUrl && (
                  <div className="w-full h-[460px] border border-[#023020]/20 rounded-sm overflow-hidden bg-[#FAF9F6]">
                    <iframe
                      src={pdfUrl}
                      title="Dubois Beauty Custom Timetable PDF Preview"
                      className="w-full h-full"
                    />
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    onClick={handleDownloadPdf}
                    className="bg-[#023020] text-[#D4AF37] py-3.5 px-5 rounded-sm font-bold text-xs tracking-wider uppercase hover:bg-[#05402a] transition flex items-center justify-center gap-2 shadow"
                  >
                    <FaDownload /> Download PDF
                  </button>
                  <button
                    onClick={handleSendToWhatsApp}
                    className="bg-emerald-700 text-white py-3.5 px-5 rounded-sm font-bold text-xs tracking-wider uppercase hover:bg-emerald-800 transition flex items-center justify-center gap-2 shadow"
                  >
                    <FaWhatsapp className="text-sm" /> Send to My WhatsApp
                  </button>
                </div>

                <button
                  onClick={() => {
                    setSubmitted(false);
                    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
                    setPdfUrl(null);
                    setPdfDoc(null);
                  }}
                  className="w-full py-2.5 border border-[#023020]/20 text-[#023020] rounded-sm text-xs font-bold uppercase tracking-wider hover:border-[#D4AF37]"
                >
                  Edit Details / Make Another Timetable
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