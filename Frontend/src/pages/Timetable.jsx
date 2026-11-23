import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaCalendarAlt, FaSun, FaMoon, FaDownload, FaCheckCircle,
  FaShoppingBag, FaWhatsapp, FaRedo, FaShieldAlt, FaListOl,
  FaThumbtack, FaExclamationCircle, FaUserPlus, FaTimes,
  FaShareAlt, FaCopy, FaCheck, FaFacebookF
} from "react-icons/fa";
import { userRequest } from "../requestMethods";

const SkincareTimetable = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    skinType: "combination",
    concerns: ["darkSpots"],
    morningTime: "07:00 AM",
    eveningTime: "09:00 PM"
  });

  const [loading, setLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingStage, setLoadingStage] = useState("");
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [showPostDownloadModal, setShowPostDownloadModal] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const skinTypeOptions = [
    { id: "dry", label: "Dry Skin", desc: "Feels tight, flaky, or ashy" },
    { id: "oily", label: "Oily Skin", desc: "Shiny face & visible pores" },
    { id: "combination", label: "Combination", desc: "Oily forehead/nose, dry cheeks" },
    { id: "normal", label: "Normal", desc: "Balanced & calm" },
    { id: "sensitive", label: "Sensitive", desc: "Reacts easily to strong products" }
  ];

  const concernOptions = [
    { id: "darkSpots", label: "Dark Spots & Uneven Tone" },
    { id: "acne", label: "Acne & Pimples" },
    { id: "dryness", label: "Dry / Dehydrated Skin" },
    { id: "oiliness", label: "Too Much Shine / Oil" },
    { id: "aging", label: "Fine Lines & Aging" },
    { id: "redness", label: "Redness & Sensitive Skin" }
  ];

  // Format Kenyan phone numbers with 254 prefix
  const formatKenyanPhone = (raw = "") => {
    let cleaned = String(raw).replace(/\D/g, "");
    if (cleaned.startsWith("0")) cleaned = "254" + cleaned.slice(1);
    if (cleaned.length > 12) cleaned = cleaned.slice(0, 12);
    return cleaned;
  };

  const handlePhoneChange = (e) => {
    const formatted = formatKenyanPhone(e.target.value);
    setFormData((prev) => ({ ...prev, phone: formatted }));
  };

  const toggleConcern = (id) => {
    setFormData((prev) => {
      const exists = prev.concerns.includes(id);
      if (exists && prev.concerns.length === 1) return prev;
      return {
        ...prev,
        concerns: exists
          ? prev.concerns.filter((c) => c !== id)
          : [...prev.concerns, id]
      };
    });
  };

  // Run API request + guaranteed 5-second loading experience (without scrolling to top)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    setLoadingProgress(0);
    setLoadingStage("Analyzing your skin type & goals...");

    const stages = [
      { at: 1000, pct: 25, text: "Selecting clinically safe ingredients for your skin..." },
      { at: 2200, pct: 55, text: "Checking live stock availability in Dubois Beauty..." },
      { at: 3600, pct: 82, text: "Building your Monday–Sunday cheat sheet..." },
      { at: 4600, pct: 96, text: "Stamping Dubois Beauty official watermark..." }
    ];

    const timers = stages.map((s) =>
      setTimeout(() => {
        setLoadingProgress(s.pct);
        setLoadingStage(s.text);
      }, s.at)
    );

    const fiveSecondDelay = new Promise((resolve) => setTimeout(resolve, 5000));

    const payload = {
      ...formData,
      phone: formatKenyanPhone(formData.phone)
    };

    try {
      const [res] = await Promise.all([
        userRequest.post("/timetable", payload),
        fiveSecondDelay
      ]);

      setLoadingProgress(100);

      if (res.data?.success) {
        setResult(res.data);
        try {
          sessionStorage.setItem("dubois_last_timetable", JSON.stringify(res.data));
        } catch (storageErr) {
          // Ignore storage quota errors
        }
      } else {
        setErrorMsg("Could not generate timetable. Please try again.");
      }
    } catch (err) {
      console.error("Timetable generation error:", err);
      setErrorMsg(
        err.response?.data?.message || "Connection error. Please try again."
      );
    } finally {
      timers.forEach(clearTimeout);
      setLoading(false);
    }
  };

  // Redirect to /create-account with user details prefilled
  const handleGoToCreateAccount = () => {
    if (!result) return;
    setShowPostDownloadModal(false);
    navigate("/create-account", {
      state: {
        prefillName: result.client.name,
        prefillEmail: result.client.email,
        prefillPhone: formatKenyanPhone(result.client.phone),
        timetableId: result.timetableId
      }
    });
  };

  // Build clean share message & URL for social media or friends
  const getShareContent = () => {
    const shareUrl = window.location.href;
    if (!result) {
      return {
        title: "Free 7-Day Skincare Timetable — Dubois Beauty",
        text: "Create your own personalized 7-Day Skincare Routine Timetable for free on Dubois Beauty!",
        url: shareUrl
      };
    }

    const { client, routine } = result;
    const steps = routine.recommendedSteps;
    const summaryText = [
      `My 7-Day Skincare Routine by Dubois Beauty (${client.skinType.toUpperCase()} Skin):`,
      `• Morning (${routine.morningTime}): ${steps.cleanser?.title} -> ${steps.moisturizer?.title} -> ${steps.sunscreen?.title}`,
      `• Night (${routine.eveningTime}): ${steps.cleanser?.title} -> ${steps.serums?.[0]?.title || "Serum"} -> ${steps.moisturizer?.title}`,
      `Create your own free skincare timetable here: ${shareUrl}`
    ].join("\n");

    return {
      title: `${client.name}'s 7-Day Skincare Timetable — Dubois Beauty`,
      text: summaryText,
      url: shareUrl
    };
  };

  // Copy routine summary + link to clipboard
  const handleCopyShareText = async () => {
    const { text } = getShareContent();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 3000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 3000);
    }
  };

  // Native Web Share API (opens phone share sheet on iOS/Android, falls back to copy on desktop)
  const handleNativeShare = async () => {
    const { title, text, url } = getShareContent();
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch (err) {
        // User cancelled native share sheet
      }
    } else {
      handleCopyShareText();
    }
  };

  // Returns all clinically recommended products (showing Out of Stock if not in DB)
  const getAllRoutineProducts = () => {
    if (!result?.routine?.recommendedSteps) return [];
    const { cleanser, serums, moisturizer, sunscreen } = result.routine.recommendedSteps;
    const allSteps = [cleanser, ...(serums || []), moisturizer, sunscreen];

    return allSteps
      .filter((step) => step && step.product)
      .map((step, index) => ({
        ...step.product,
        key: step.product._id || `clinical-${index}`,
        roleLabel: step.step,
        usageTip: step.usage
      }));
  };

  // Build step-by-step application procedure
  const getApplicationProcedure = () => {
    if (!result?.routine?.recommendedSteps) return { morning: [], evening: [] };
    const { cleanser, serums, moisturizer, sunscreen } = result.routine.recommendedSteps;
    const serumNames =
      serums && serums.length > 0
        ? serums.map((s) => s.title).join(" or ")
        : "your targeted serum";

    return {
      morning: [
        {
          step: "01",
          title: `Wash Your Face (${cleanser?.title || "Cleanser"})`,
          detail:
            "Splash lukewarm water on your face. Gently massage a small drop for 45 seconds, rinse, and pat lightly with a clean towel so your skin stays slightly damp."
        },
        {
          step: "02",
          title: `Apply Serum (${serumNames})`,
          detail:
            "Put 2–3 drops on your fingertips and press gently onto your face and neck. Wait 30–60 seconds for it to absorb."
        },
        {
          step: "03",
          title: `Moisturize (${moisturizer?.title || "Moisturizer"})`,
          detail:
            "Smooth a pea-sized amount upward over your face and neck to lock in moisture."
        },
        {
          step: "04",
          title: `Sunscreen (${sunscreen?.title || "SPF 50+"})`,
          detail:
            "Squeeze two strips along your index and middle fingers (the 2-finger rule) and blend evenly. Apply every morning before stepping out!"
        }
      ],
      evening: [
        {
          step: "01",
          title: `Wash Off the Day (${cleanser?.title || "Cleanser"})`,
          detail:
            "Wash for a full 60 seconds to clear away city dust, sweat, and sunscreen. Wash twice if you wore makeup."
        },
        {
          step: "02",
          title: `Night Treatment (${serumNames})`,
          detail:
            "Apply 2–3 drops onto clean skin on the nights shown in your timetable above."
        },
        {
          step: "03",
          title: `Night Cream (${moisturizer?.title || "Moisturizer"})`,
          detail:
            "Apply a comfortable layer before bed so your skin repairs itself while you sleep."
        }
      ]
    };
  };

  // Loads for 5 seconds, generates PDF first, then prompts user to create account
  const handleDownloadWatermarkedPDF = () => {
    if (!result || pdfGenerating) return;

    const printWin = window.open("", "_blank", "width=1000,height=800");
    if (!printWin) {
      alert("Please allow pop-ups in your browser to download your PDF timetable.");
      return;
    }

    setPdfGenerating(true);

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Preparing Dubois Beauty Wall Chart...</title>
          <style>
            body {
              margin: 0;
              height: 100vh;
              background: #023020;
              color: #FAF9F6;
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              text-align: center;
            }
            .brand { font-family: Georgia, serif; font-size: 28px; color: #D4AF37; letter-spacing: 4px; margin-bottom: 10px; }
            .spinner {
              width: 48px; height: 48px;
              border: 3px solid rgba(212, 175, 55, 0.25);
              border-top-color: #D4AF37;
              border-radius: 50%;
              animation: spin 1s linear infinite;
              margin: 20px auto;
            }
            .bar-wrap { width: 280px; height: 6px; background: rgba(255,255,255,0.12); border-radius: 2px; overflow: hidden; margin-top: 14px; }
            .bar-fill { height: 100%; width: 0%; background: #D4AF37; animation: fillBar 5s linear forwards; }
            @keyframes spin { to { transform: rotate(360deg); } }
            @keyframes fillBar { to { width: 100%; } }
          </style>
        </head>
        <body>
          <div class="brand">DUBOIS BEAUTY</div>
          <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#D4AF37;">
            Printing Your Wall-Ready Skincare Chart...
          </div>
          <div class="spinner"></div>
          <div style="font-size:13px;opacity:0.85;">Please wait 5 seconds while we stamp your Dubois Beauty watermark</div>
          <div class="bar-wrap"><div class="bar-fill"></div></div>
        </body>
      </html>
    `);
    printWin.document.close();

    setTimeout(() => {
      setPdfGenerating(false);
      setShowPostDownloadModal(true);

      if (printWin.closed) return;

      const { client, routine } = result;
      const allProducts = getAllRoutineProducts();
      const procedure = getApplicationProcedure();

      const escapeHtml = (str = "") =>
        String(str)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");

      const scheduleRows = routine.weeklySchedule
        .map(
          (day) => `
          <tr>
            <td style="padding:8px 10px;border:1px solid #d6cfc2;background:#023020;color:#D4AF37;font-weight:700;width:105px;">
              ${escapeHtml(day.day)}
              <div style="font-size:8px;color:#fff;font-weight:400;margin-top:2px;">${escapeHtml(day.focus)}</div>
            </td>
            <td style="padding:8px 10px;border:1px solid #d6cfc2;font-size:10px;">
              <strong style="color:#023020;">AM (${escapeHtml(day.amTime)}):</strong> ${escapeHtml(day.am)}
            </td>
            <td style="padding:8px 10px;border:1px solid #d6cfc2;font-size:10px;">
              <strong style="color:#023020;">PM (${escapeHtml(day.pmTime)}):</strong> ${escapeHtml(day.pm)}
            </td>
          </tr>
        `
        )
        .join("");

      const productsHtml = allProducts
        .map(
          (p) => `
          <div style="border:1px solid #d6cfc2;padding:8px 10px;border-radius:3px;background:rgba(255,255,255,0.92);">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:8px;font-weight:700;color:#D4AF37;background:#023020;padding:2px 6px;text-transform:uppercase;">${escapeHtml(p.roleLabel)}</span>
              <span style="font-size:8px;font-weight:700;padding:2px 6px;border-radius:2px;${
                p.inStock
                  ? "background:#ecfdf5;color:#065f46;"
                  : "background:#fef2f2;color:#991b1b;"
              }">
                ${p.inStock ? "IN STOCK" : "OUT OF STOCK"}
              </span>
            </div>
            <div style="font-weight:700;color:#023020;font-size:11px;margin-top:4px;">${escapeHtml(p.title)}</div>
            <div style="font-size:10px;color:#023020;font-weight:700;margin-top:2px;">
              ${p.inStock && p.price > 0 ? `KES ${p.price.toLocaleString()}` : "Currently Out of Stock"}
            </div>
          </div>
        `
        )
        .join("");

      const procedureHtml = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:10px;">
          <div style="background:#FAF9F6;border:1px solid #d6cfc2;padding:10px;border-radius:3px;">
            <div style="font-weight:700;color:#023020;text-transform:uppercase;margin-bottom:6px;border-bottom:1px solid #D4AF37;padding-bottom:3px;">
              Morning Procedure (${escapeHtml(routine.morningTime)})
            </div>
            ${procedure.morning
              .map(
                (s) =>
                  `<div style="margin-bottom:5px;"><strong>${s.step}. ${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</div>`
              )
              .join("")}
          </div>
          <div style="background:#FAF9F6;border:1px solid #d6cfc2;padding:10px;border-radius:3px;">
            <div style="font-weight:700;color:#023020;text-transform:uppercase;margin-bottom:6px;border-bottom:1px solid #D4AF37;padding-bottom:3px;">
              Evening Procedure (${escapeHtml(routine.eveningTime)})
            </div>
            ${procedure.evening
              .map(
                (s) =>
                  `<div style="margin-bottom:5px;"><strong>${s.step}. ${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</div>`
              )
              .join("")}
          </div>
        </div>
      `;

      printWin.document.open();
      printWin.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Dubois Beauty — 7-Day Skincare Timetable (${escapeHtml(client.name)})</title>
            <style>
              @page { size: A4; margin: 10mm; }
              body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                color: #023020;
                margin: 0;
                padding: 0;
                position: relative;
              }
              .watermark-overlay {
                position: fixed;
                inset: 0;
                z-index: 9999;
                pointer-events: none;
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: center;
                gap: 70px;
                transform: rotate(-32deg) scale(1.25);
                opacity: 0.065;
              }
              .watermark-text {
                font-family: Georgia, serif;
                font-size: 32px;
                font-weight: 800;
                letter-spacing: 5px;
                color: #023020;
                white-space: nowrap;
              }
              .header {
                background: #023020;
                color: #fff;
                padding: 16px 22px;
                border-bottom: 4px solid #D4AF37;
                display: flex;
                justify-content: space-between;
                align-items: center;
              }
              .wall-note {
                background: #FFFBEB;
                border: 1.5px dashed #D4AF37;
                padding: 8px 12px;
                margin-top: 10px;
                font-size: 10px;
                color: #023020;
                text-align: center;
              }
              .brand { font-family: Georgia, serif; font-size: 22px; color: #D4AF37; margin: 0; letter-spacing: 2px; }
              .sub { font-size: 9px; text-transform: uppercase; letter-spacing: 2.5px; color: rgba(255,255,255,0.85); margin-top: 3px; }
              .section-title {
                font-family: Georgia, serif;
                font-size: 14px;
                font-weight: 700;
                color: #023020;
                border-bottom: 2px solid #D4AF37;
                padding-bottom: 3px;
                margin: 12px 0 8px;
              }
              table { width: 100%; border-collapse: collapse; }
              .prod-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
              @media print {
                body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              }
            </style>
          </head>
          <body>
            <div class="watermark-overlay">
              ${Array.from({ length: 18 })
                .map(() => `<span class="watermark-text">DUBOIS BEAUTY</span>`)
                .join("")}
            </div>

            <div class="header">
              <div>
                <h1 class="brand">DUBOIS BEAUTY</h1>
                <div class="sub">Official Wall-Ready Skincare Timetable</div>
              </div>
              <div style="text-align:right;font-size:10px;color:#D4AF37;line-height:1.5;">
                <div><strong>VIP Client:</strong> ${escapeHtml(client.name)}</div>
                <div><strong>Skin Type:</strong> ${escapeHtml(client.skinType.toUpperCase())}</div>
                <div><strong>Date:</strong> ${new Date().toLocaleDateString("en-KE")}</div>
              </div>
            </div>

            <div class="wall-note">
              <strong>PRO TIP: PIN THIS TO YOUR BEDROOM WALL OR MIRROR!</strong><br/>
              Because staring at expensive bottles on your dresser won't clear your skin by Bluetooth, and "I'll remember my routine after 11 PM" is the biggest lie we all tell ourselves. Stick it up, follow the steps, and let the glow happen!
            </div>

            <div class="section-title">Monday – Sunday Simple Routine</div>
            <table>
              <tbody>${scheduleRows}</tbody>
            </table>

            <div class="section-title">Your Recommended Routine Products</div>
            <div class="prod-grid">${productsHtml}</div>

            <div class="section-title">How To Apply (Step-by-Step Procedure)</div>
            ${procedureHtml}

            <div style="margin-top:12px;text-align:center;font-size:9px;color:#555;">
              Dubois Beauty Kenya • Nairobi CBD • WhatsApp Restocks & Orders: +254 727 632051
            </div>

            <script>
              window.onload = function() {
                setTimeout(function() { window.print(); }, 250);
              };
            </script>
          </body>
        </html>
      `);
      printWin.document.close();
    }, 5000);
  };

  const allRoutineProducts = getAllRoutineProducts();
  const applicationProcedure = getApplicationProcedure();
  const inStockCount = allRoutineProducts.filter((p) => p.inStock).length;
  const sharePayload = getShareContent();

  return (
    <div className="min-h-screen bg-[#FAF9F6] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-10">
          <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-2">
            Simple • Foolproof • Free
          </span>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-[#023020] mb-3">
            Your 7-Day Skincare Timetable
          </h1>
          <p className="text-sm md:text-base text-[#023020]/70 max-w-2xl mx-auto">
            No confusing 12-step routines. Fill in 4 quick boxes below to get a crystal-clear Monday–Sunday chart you can download, share with a friend, or pin straight to your wall.
          </p>
        </div>

        {/* 5-SECOND GENERATION LOADING OVERLAY */}
        {loading ? (
          <div className="bg-[#023020] text-white rounded-sm shadow-2xl border border-[#D4AF37]/40 p-10 md:p-16 text-center max-w-2xl mx-auto">
            <span className="text-[#D4AF37] text-xs font-bold tracking-[0.3em] uppercase block mb-2">
              Dubois Beauty Lab
            </span>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-white mb-6">
              Building {formData.name || "Your"}’s Simple Routine
            </h2>

            <div className="w-14 h-14 mx-auto mb-6 border-2 border-[#D4AF37]/30 border-t-[#D4AF37] rounded-full animate-spin"></div>

            <p className="text-sm text-[#D4AF37] font-semibold mb-4">
              {loadingStage}
            </p>

            <div className="w-full max-w-md mx-auto h-2 bg-white/10 rounded-sm overflow-hidden">
              <div
                className="h-full bg-[#D4AF37] transition-all duration-700 ease-out"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
            <p className="text-[11px] text-white/55 mt-3 uppercase tracking-wider">
              {loadingProgress}% Complete
            </p>
          </div>
        ) : !result ? (
          /* SIMPLE 4-STEP FORM VIEW */
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-sm shadow-xl border border-[#023020]/10 p-6 md:p-10 space-y-8"
          >
            {errorMsg && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs font-bold rounded-sm">
                {errorMsg}
              </div>
            )}

            {/* Step 1: Personal Info */}
            <div>
              <h2 className="text-lg font-serif font-bold text-[#023020] mb-4 pb-2 border-b border-[#023020]/10">
                1. Who Is This Chart For?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Njeri Mwangi"
                    className="w-full px-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. njeri@gmail.com"
                    className="w-full px-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                    WhatsApp / Phone (254...)
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    placeholder="e.g. 254712345678"
                    className="w-full px-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Skin Type */}
            <div>
              <h2 className="text-lg font-serif font-bold text-[#023020] mb-4 pb-2 border-b border-[#023020]/10">
                2. Tap Your Skin Type
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {skinTypeOptions.map((type) => {
                  const active = formData.skinType === type.id;
                  return (
                    <button
                      type="button"
                      key={type.id}
                      onClick={() => setFormData({ ...formData, skinType: type.id })}
                      className={`p-4 rounded-sm border text-left transition-all ${
                        active
                          ? "bg-[#023020] border-[#023020] text-white shadow-md"
                          : "bg-[#FAF9F6] border-[#023020]/15 text-[#023020] hover:border-[#D4AF37]"
                      }`}
                    >
                      <div className={`font-bold text-sm ${active ? "text-[#D4AF37]" : "text-[#023020]"}`}>
                        {type.label}
                      </div>
                      <div className={`text-[11px] mt-1 ${active ? "text-white/80" : "text-[#023020]/60"}`}>
                        {type.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Skin Concerns */}
            <div>
              <h2 className="text-lg font-serif font-bold text-[#023020] mb-4 pb-2 border-b border-[#023020]/10">
                3. What Do You Want To Fix? (Pick 1–2)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {concernOptions.map((item) => {
                  const selected = formData.concerns.includes(item.id);
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => toggleConcern(item.id)}
                      className={`p-3.5 rounded-sm border flex items-center justify-between text-left transition-all ${
                        selected
                          ? "bg-[#023020] border-[#023020] text-[#D4AF37]"
                          : "bg-[#FAF9F6] border-[#023020]/15 text-[#023020] hover:border-[#D4AF37]"
                      }`}
                    >
                      <span className="text-xs font-bold">{item.label}</span>
                      {selected && <FaCheckCircle className="shrink-0 ml-2" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Routine Times */}
            <div>
              <h2 className="text-lg font-serif font-bold text-[#023020] mb-4 pb-2 border-b border-[#023020]/10">
                4. When Do You Usually Wash Your Face?
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                    <FaSun className="text-[#D4AF37]" /> Morning Wake-Up Time
                  </label>
                  <select
                    value={formData.morningTime}
                    onChange={(e) => setFormData({ ...formData, morningTime: e.target.value })}
                    className="w-full px-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020]"
                  >
                    <option value="06:00 AM">06:00 AM</option>
                    <option value="06:30 AM">06:30 AM</option>
                    <option value="07:00 AM">07:00 AM</option>
                    <option value="07:30 AM">07:30 AM</option>
                    <option value="08:00 AM">08:00 AM</option>
                    <option value="09:00 AM">09:00 AM</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                    <FaMoon className="text-[#D4AF37]" /> Evening Bedtime Routine
                  </label>
                  <select
                    value={formData.eveningTime}
                    onChange={(e) => setFormData({ ...formData, eveningTime: e.target.value })}
                    className="w-full px-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020]"
                  >
                    <option value="07:30 PM">07:30 PM</option>
                    <option value="08:00 PM">08:00 PM</option>
                    <option value="08:30 PM">08:30 PM</option>
                    <option value="09:00 PM">09:00 PM</option>
                    <option value="09:30 PM">09:30 PM</option>
                    <option value="10:00 PM">10:00 PM</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#023020] text-[#D4AF37] py-4 px-6 rounded-sm font-bold text-sm uppercase tracking-widest hover:bg-[#05402a] transition-all shadow-lg flex items-center justify-center gap-3"
            >
              <FaCalendarAlt />
              <span>Create My Simple 7-Day Timetable</span>
            </button>
          </form>
        ) : (
          /* INSTANT RESULT VIEW */
          <div className="space-y-8">
            
            {/* Top Action Bar */}
            <div className="bg-white p-4 sm:p-5 rounded-sm shadow-md border border-[#023020]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <FaCheckCircle className="text-emerald-700 text-xl shrink-0" />
                <div>
                  <h3 className="font-serif font-bold text-[#023020] text-lg">
                    Your Timetable Is Ready, {result.client.name}!
                  </h3>
                  <p className="text-xs text-[#023020]/65">
                    Download your watermarked PDF, share with a friend, or save it in your account.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                <button
                  onClick={handleDownloadWatermarkedPDF}
                  disabled={pdfGenerating}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#D4AF37] text-[#023020] rounded-sm font-bold text-xs uppercase tracking-wider hover:bg-[#c49f2c] disabled:opacity-60 transition-colors shadow"
                >
                  <FaDownload className={pdfGenerating ? "animate-bounce" : ""} />
                  <span>{pdfGenerating ? "Preparing PDF (5s)..." : "Download PDF"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#023020] text-[#D4AF37] rounded-sm font-bold text-xs uppercase tracking-wider hover:bg-[#05402a] transition-colors shadow"
                >
                  <FaShareAlt />
                  <span>Share</span>
                </button>

                <button
                  onClick={() => setResult(null)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-[#023020]/20 text-[#023020] rounded-sm font-bold text-xs uppercase tracking-wider hover:border-[#023020] transition-colors"
                >
                  <FaRedo />
                  <span>Edit</span>
                </button>
              </div>
            </div>

            {/* SHARE WITH A FRIEND OR ON SOCIAL MEDIA BAR */}
            <div className="bg-white rounded-sm p-5 md:p-6 shadow-md border border-[#023020]/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div>
                <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-[0.2em] block mb-0.5">
                  Glow Together
                </span>
                <h4 className="font-serif font-bold text-lg text-[#023020]">
                  Share Your Skincare Timetable With a Friend or on Social Media
                </h4>
                <p className="text-xs text-[#023020]/65 mt-0.5">
                  Send your routine summary to your bestie on WhatsApp or invite friends to build theirs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                {/* Share to Friend on WhatsApp */}
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(sharePayload.text)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 text-white rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-emerald-800 transition-colors shadow-xs"
                >
                  <FaWhatsapp className="text-sm" />
                  <span>WhatsApp a Friend</span>
                </a>

                {/* Share on X (Twitter) */}
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                    `I just created my personalized 7-Day Skincare Timetable on Dubois Beauty! Build yours for free:`
                  )}&url=${encodeURIComponent(sharePayload.url)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#023020] text-white rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition-colors"
                >
                  <span>Post on X</span>
                </a>

                {/* Share on Facebook */}
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                    sharePayload.url
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#1877F2] text-white rounded-sm text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
                >
                  <FaFacebookF />
                  <span>Facebook</span>
                </a>

                {/* Copy Routine & Link (for Instagram / TikTok / SMS) */}
                <button
                  type="button"
                  onClick={handleCopyShareText}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#FAF9F6] border border-[#023020]/20 text-[#023020] rounded-sm text-xs font-bold uppercase tracking-wider hover:border-[#023020] transition-colors"
                >
                  {copiedShare ? (
                    <>
                      <FaCheck className="text-emerald-700" />
                      <span className="text-emerald-800">Copied!</span>
                    </>
                  ) : (
                    <>
                      <FaCopy />
                      <span>Copy Routine</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* EMERGENCY GLOW PROTECTION CALLOUT */}
            <div className="bg-[#023020] text-white rounded-sm p-6 md:p-7 shadow-xl border-2 border-[#D4AF37] flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
              <div className="flex items-start gap-4 relative z-10">
                <div className="w-12 h-12 rounded-sm bg-[#D4AF37] text-[#023020] flex items-center justify-center shrink-0 mt-0.5 shadow-md animate-pulse">
                  <FaUserPlus className="text-xl" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4AF37] block mb-1">
                    Emergency Glow Protection
                  </span>
                  <h4 className="font-serif font-bold text-lg md:text-xl text-white">
                    Create Your Account Before Your Phone Gallery Eats This Routine!
                  </h4>
                  <p className="text-xs md:text-sm text-white/85 leading-relaxed mt-1 max-w-2xl">
                    Be honest with yourself: download your PDF first, then create your free <strong>Dubois Beauty</strong> account—otherwise by Wednesday this chart will vanish under 600 screenshots, M-Pesa messages, and auntie WhatsApp forwards, and you’ll be back to washing your face with body lotion!
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoToCreateAccount}
                className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2.5 px-6 py-4 bg-[#D4AF37] text-[#023020] rounded-sm font-extrabold text-xs uppercase tracking-wider hover:bg-[#e0bd48] transition-all shadow-lg animate-bounce"
              >
                <FaUserPlus className="text-sm" />
                <span>Create Free Account Now</span>
              </button>
            </div>

            {/* PIN TO YOUR WALL NOTE */}
            <div className="bg-amber-50/90 border-2 border-dashed border-[#D4AF37] rounded-sm p-5 md:p-6 shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-sm bg-[#023020] text-[#D4AF37] flex items-center justify-center shrink-0 mt-0.5 shadow">
                <FaThumbtack className="text-lg -rotate-12" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#023020] bg-[#D4AF37] px-2.5 py-0.5 rounded-sm inline-block mb-1.5">
                  Official Wall-Pinning Notice
                </span>
                <h4 className="font-serif font-bold text-lg text-[#023020]">
                  Download This & Pin It Straight to Your Bedroom Wall or Mirror!
                </h4>
                <p className="text-xs md:text-sm text-[#023020]/85 leading-relaxed mt-1">
                  Why? Because staring at expensive skincare bottles on your dresser will <strong>not</strong> clear your skin by Bluetooth, and <em>“I’ll remember my routine after 11 PM”</em> is the biggest lie we all tell ourselves. Stick it next to your mirror, follow the numbers, and let your future glowing self thank you!
                </p>
              </div>
            </div>

            {/* 1. WATERMARKED SIMPLE 7-DAY TIMETABLE CARD */}
            <div className="relative bg-white rounded-sm shadow-xl border border-[#023020]/15 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 z-10 overflow-hidden flex flex-wrap items-center justify-center gap-16 opacity-[0.045] -rotate-12 scale-125"
              >
                {Array.from({ length: 16 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="font-serif text-3xl md:text-4xl font-extrabold tracking-[0.25em] text-[#023020] whitespace-nowrap"
                  >
                    DUBOIS BEAUTY
                  </span>
                ))}
              </div>

              <div className="bg-[#023020] text-white p-6 md:p-8 border-b-4 border-[#D4AF37] relative z-20 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-1">
                    Dubois Beauty • Easy Wall Chart
                  </span>
                  <h2 className="text-2xl md:text-3xl font-serif font-bold text-white">
                    {result.client.name}’s 7-Day Skincare Cheat Sheet
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-3 py-1.5 bg-white/10 border border-[#D4AF37]/40 text-[#D4AF37] font-bold uppercase tracking-wider rounded-sm">
                    Skin: {result.client.skinType}
                  </span>
                  <span className="px-3 py-1.5 bg-white/10 border border-[#D4AF37]/40 text-white font-semibold rounded-sm">
                    AM: {result.routine.morningTime} • PM: {result.routine.eveningTime}
                  </span>
                </div>
              </div>

              <div className="p-6 md:p-8 relative z-20 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#023020] text-[#D4AF37] text-[11px] font-bold uppercase tracking-wider">
                      <th className="py-3.5 px-4">Day</th>
                      <th className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5">
                          <FaSun /> Morning ({result.routine.morningTime})
                        </span>
                      </th>
                      <th className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5">
                          <FaMoon /> Night ({result.routine.eveningTime})
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#023020]/10 text-sm">
                    {result.routine.weeklySchedule.map((item) => (
                      <tr key={item.day} className="hover:bg-[#FAF9F6]/80 transition-colors">
                        <td className="py-4 px-4 align-top w-40">
                          <div className="font-serif font-bold text-base text-[#023020]">
                            {item.day}
                          </div>
                          <span className="inline-block mt-1 px-2 py-0.5 bg-[#D4AF37]/20 text-[#023020] text-[10px] font-bold uppercase tracking-wider rounded-sm">
                            {item.focus}
                          </span>
                        </td>
                        <td className="py-4 px-4 align-top text-xs md:text-sm text-[#023020]/90 font-medium leading-relaxed">
                          {item.am}
                        </td>
                        <td className="py-4 px-4 align-top text-xs md:text-sm text-[#023020]/90 font-medium leading-relaxed">
                          {item.pm}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2. RECOMMENDED PRODUCTS (STRICT INVENTORY CHECK — SHOWS OUT OF STOCK IF MISSING) */}
            <div className="bg-white rounded-sm shadow-xl border border-[#023020]/15 p-6 md:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#023020]/10">
                <div>
                  <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest block">
                    Clinical Routine Checklist
                  </span>
                  <h3 className="text-2xl font-serif font-bold text-[#023020]">
                    Recommended Products & Live Stock Status
                  </h3>
                </div>

                <a
                  href={`https://wa.me/254727632051?text=${encodeURIComponent(
                    `Hi Dubois Beauty! I just generated my 7-Day Skincare Timetable (${result.client.skinType} skin) and want to check availability or pre-order my routine products.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition-colors shadow"
                >
                  <FaWhatsapp size={15} />
                  <span>Ask / Pre-Order on WhatsApp</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {allRoutineProducts.map((prod) => (
                  <div
                    key={prod.key}
                    className={`border rounded-sm overflow-hidden flex flex-col transition-all group ${
                      prod.inStock
                        ? "border-[#023020]/15 bg-[#FAF9F6] hover:border-[#D4AF37]"
                        : "border-red-200 bg-red-50/30"
                    }`}
                  >
                    <div className="h-44 bg-white overflow-hidden relative">
                      {prod.image ? (
                        <img
                          src={prod.image}
                          alt={prod.title}
                          className={`w-full h-full object-cover transition-transform duration-300 ${
                            prod.inStock ? "group-hover:scale-105" : "opacity-55 grayscale"
                          }`}
                        />
                      ) : (
                        <div className="w-full h-full bg-[#023020]/95 text-[#D4AF37] flex flex-col items-center justify-center p-4 text-center">
                          <span className="font-serif font-bold text-2xl">DB</span>
                          <span className="text-[9px] uppercase tracking-widest mt-1 text-white/75">
                            Clinical Formula
                          </span>
                        </div>
                      )}

                      <span className="absolute top-2 left-2 bg-[#023020] text-[#D4AF37] text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-sm">
                        {prod.roleLabel}
                      </span>

                      {!prod.inStock && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-3">
                          <span className="bg-red-700 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-sm shadow-lg flex items-center gap-1.5">
                            <FaExclamationCircle /> Out of Stock
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col">
                      <h4 className="font-serif font-bold text-base text-[#023020] line-clamp-2 mb-1">
                        {prod.title}
                      </h4>

                      {prod.inStock ? (
                        <p className="font-bold text-sm text-[#023020] mb-4">
                          KES {(prod.price || 0).toLocaleString()}
                        </p>
                      ) : (
                        <p className="font-bold text-xs text-red-700 uppercase tracking-wider mb-4">
                          Out of Stock — Restocking Soon
                        </p>
                      )}

                      {prod.inStock && prod._id ? (
                        <Link
                          to={`/product/${prod._id}`}
                          className="mt-auto w-full py-2.5 px-3 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition-colors flex items-center justify-center gap-1.5"
                        >
                          <FaShoppingBag size={11} />
                          <span>View & Buy</span>
                        </Link>
                      ) : (
                        <a
                          href={`https://wa.me/254727632051?text=${encodeURIComponent(
                            `Hi Dubois Beauty! My timetable recommended "${prod.title}" which is currently Out of Stock. Please notify me when it arrives!`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-auto w-full py-2.5 px-3 bg-white border border-red-300 text-red-800 rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-red-700 hover:text-white transition-colors flex items-center justify-center gap-1.5"
                        >
                          <FaWhatsapp size={12} />
                          <span>Request Restock Alert</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. STEP-BY-STEP PRODUCT APPLICATION PROCEDURE */}
            <div className="bg-white rounded-sm shadow-xl border border-[#023020]/15 overflow-hidden">
              <div className="bg-[#023020] text-white p-6 md:p-8 border-b-2 border-[#D4AF37]">
                <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.25em] flex items-center gap-2 mb-1">
                  <FaListOl /> Simple Usage Guide
                </span>
                <h3 className="text-2xl md:text-3xl font-serif font-bold text-white">
                  How To Apply These Products (Step-by-Step)
                </h3>
                <p className="text-xs md:text-sm text-white/75 mt-1">
                  Just follow 1, 2, 3 in order—no guesswork needed.
                </p>
              </div>

              <div className="p-6 md:p-8 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-[#FAF9F6] p-6 rounded-sm border border-[#023020]/10">
                    <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#023020]/15">
                      <h4 className="font-serif font-bold text-xl text-[#023020] flex items-center gap-2">
                        <FaSun className="text-[#D4AF37]" /> Morning Steps
                      </h4>
                      <span className="text-xs font-bold uppercase tracking-wider bg-[#023020] text-[#D4AF37] px-2.5 py-1 rounded-sm">
                        {result.routine.morningTime}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {applicationProcedure.morning.map((item) => (
                        <div key={item.step} className="flex items-start gap-3.5">
                          <div className="w-8 h-8 rounded-sm bg-[#023020] text-[#D4AF37] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {item.step}
                          </div>
                          <div>
                            <h5 className="font-bold text-sm text-[#023020]">
                              {item.title}
                            </h5>
                            <p className="text-xs text-[#023020]/75 leading-relaxed mt-1">
                              {item.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[#FAF9F6] p-6 rounded-sm border border-[#023020]/10">
                    <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#023020]/15">
                      <h4 className="font-serif font-bold text-xl text-[#023020] flex items-center gap-2">
                        <FaMoon className="text-[#D4AF37]" /> Night Steps
                      </h4>
                      <span className="text-xs font-bold uppercase tracking-wider bg-[#023020] text-[#D4AF37] px-2.5 py-1 rounded-sm">
                        {result.routine.eveningTime}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {applicationProcedure.evening.map((item) => (
                        <div key={item.step} className="flex items-start gap-3.5">
                          <div className="w-8 h-8 rounded-sm bg-[#023020] text-[#D4AF37] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {item.step}
                          </div>
                          <div>
                            <h5 className="font-bold text-sm text-[#023020]">
                              {item.title}
                            </h5>
                            <p className="text-xs text-[#023020]/75 leading-relaxed mt-1">
                              {item.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-[#023020] text-white p-6 rounded-sm border-l-4 border-[#D4AF37]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-3 flex items-center gap-2">
                    <FaShieldAlt />
                    Golden Glow Rules
                  </h4>
                  <ul className="grid md:grid-cols-2 gap-2.5 text-xs text-white/90">
                    {result.routine.dermatologistRules.map((rule, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#D4AF37] font-bold">•</span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* POST-DOWNLOAD POPUP MODAL ASKING USER TO CREATE ACCOUNT */}
      {showPostDownloadModal && result && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-sm shadow-2xl border-2 border-[#D4AF37] overflow-hidden">
            <div className="bg-[#023020] text-white p-6 flex justify-between items-start">
              <div>
                <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-[0.25em] block">
                  PDF Ready • One Quick Step Left
                </span>
                <h3 className="text-2xl font-serif font-bold mt-1">
                  Save Your Routine in a Free Account!
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPostDownloadModal(false)}
                className="text-white/70 hover:text-[#D4AF37] p-1"
                aria-label="Close modal"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-sm text-[#023020]/85 leading-relaxed">
                Nice work, <strong>{result.client.name}</strong>! Your watermarked PDF timetable has been generated.
              </p>
              <p className="text-xs text-[#023020]/75 leading-relaxed bg-[#FAF9F6] p-3.5 rounded-sm border border-[#023020]/10">
                Before your Downloads folder swallows it whole, create your free <strong>Dubois Beauty</strong> account—we’ve already pre-filled your details (<strong>{result.client.email}</strong>) so it takes 10 seconds!
              </p>

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleGoToCreateAccount}
                  className="w-full py-3.5 px-5 bg-[#D4AF37] text-[#023020] rounded-sm font-extrabold text-xs uppercase tracking-wider hover:bg-[#e0bd48] transition-all shadow-lg flex items-center justify-center gap-2 animate-bounce"
                >
                  <FaUserPlus />
                  <span>Yes, Create My Free Account</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPostDownloadModal(false)}
                  className="w-full py-2.5 px-4 text-[#023020]/60 hover:text-[#023020] text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Maybe Later (Keep Viewing Timetable)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkincareTimetable;