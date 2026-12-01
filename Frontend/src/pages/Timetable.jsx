import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaCalendarAlt, FaSun, FaMoon, FaDownload, FaCheckCircle,
  FaShoppingBag, FaWhatsapp, FaRedo, FaShieldAlt, FaListOl,
  FaThumbtack, FaExclamationCircle, FaUserPlus, FaTimes,
  FaShareAlt, FaCopy, FaCheck, FaFacebookF, FaTint, FaFlask,
  FaHeart, FaUmbrellaBeach, FaClock
} from "react-icons/fa";
import { userRequest } from "../requestMethods";

// Explicit 4-step guide tailored by skin type so users know what to choose and why
const SKIN_TYPE_4_STEP_GUIDE = {
  oily: {
    label: "Oily Skin",
    overview:
      "Oily skin produces extra sebum that can clog pores and cause shine or breakouts. Your 4-step routine clears excess oil without stripping your skin.",
    steps: {
      1: {
        title: "Step 1: Cleansing (Deep Pore & Oil Control)",
        why: "Clears excess sebum, sweat, and pore buildup without leaving skin tight.",
        idealForYou: "Activated charcoal black soap or salicylic acid gel cleansers."
      },
      2: {
        title: "Step 2: Serums (Pore Refining & Shine Control)",
        why: "Unclogs blackheads, balances oil glands, and fades post-acne marks.",
        idealForYou: "Salicylic Acid (BHA) for pores and Niacinamide (5%–10%) for shine."
      },
      3: {
        title: "Step 3: Moisturizing (Oil-Free Lightweight Hydration)",
        why: "Skipping moisturizer makes oily skin produce even more oil. A light cream keeps it calm.",
        idealForYou: "Aloe Vera or lightweight Ceramide creams."
      },
      4: {
        title: "Step 4: Sun Protection (Daily SPF 50+ Shield)",
        why: "Stops UV rays from darkening pimple marks and thickening excess oil.",
        idealForYou: "Non-greasy, fast-absorbing SPF 50+ lotion every morning."
      }
    }
  },
  dry: {
    label: "Dry Skin",
    overview:
      "Dry skin lacks natural oils and water, causing tightness, flakiness, or dullness. Your 4-step routine locks in deep moisture and repairs your barrier.",
    steps: {
      1: {
        title: "Step 1: Cleansing (Gentle & Non-Stripping)",
        why: "Removes dirt and sunscreen while keeping your natural protective oils intact.",
        idealForYou: "Nourishing avocado cleansing oils or gentle hydrating washes."
      },
      2: {
        title: "Step 2: Serums (Deep Water-Binding Hydration)",
        why: "Pulls moisture deep into dehydrated skin so it looks plump and smooth.",
        idealForYou: "Hyaluronic Acid (3%) and Ceramide + Vitamin B5 serums."
      },
      3: {
        title: "Step 3: Moisturizing (Rich Barrier Repair)",
        why: "Seals in your serum and stops moisture from evaporating overnight.",
        idealForYou: "Ceramide + Centella repair creams."
      },
      4: {
        title: "Step 4: Sun Protection (Hydrating SPF 50+)",
        why: "Protects dry skin from sun-induced fine lines and moisture loss.",
        idealForYou: "Moisturizing Vitamin C + Hyaluronic or Aloe Vera SPF 50+."
      }
    }
  },
  combination: {
    label: "Combination Skin",
    overview:
      "Combination skin has an oily T-zone (forehead, nose, chin) and normal-to-dry cheeks. Your 4-step routine balances both zones effortlessly.",
    steps: {
      1: {
        title: "Step 1: Cleansing (Balanced Refresh)",
        why: "Lifts T-zone oil and daily dust while keeping cheeks soft and comfortable.",
        idealForYou: "Gentle cleansing oils or pH-balanced daily cleansers."
      },
      2: {
        title: "Step 2: Serums (Multi-Zone Tone & Pore Care)",
        why: "Refines T-zone pores while brightening and hydrating drier cheek areas.",
        idealForYou: "Niacinamide (5%–10%), Vitamin C, or Hyaluronic Acid serums."
      },
      3: {
        title: "Step 3: Moisturizing (Flexible Barrier Support)",
        why: "Gives even hydration across cheeks and T-zone without heavy pore clogging.",
        idealForYou: "Ceramide + Centella or Aloe Vera lightweight face creams."
      },
      4: {
        title: "Step 4: Sun Protection (Lightweight Daily SPF 50+)",
        why: "Protects uneven tone and keeps dark marks from getting darker.",
        idealForYou: "Lightweight, zero-white-cast SPF 50+ every morning."
      }
    }
  },
  normal: {
    label: "Normal Skin",
    overview:
      "Normal skin is naturally balanced. Your 4-step routine keeps your glow steady, prevents dark spots, and slows early aging.",
    steps: {
      1: {
        title: "Step 1: Cleansing (Daily Fresh Start)",
        why: "Clears sweat, dust, and sunscreen so your serum absorbs cleanly.",
        idealForYou: "Gentle daily cleansing oils or mild facial cleansers."
      },
      2: {
        title: "Step 2: Serums (Glow & Targeted Care)",
        why: "Boosts brightness, evens tone, and supports collagen renewal at night.",
        idealForYou: "Vitamin C / Niacinamide by day and Retinol or Hyaluronic Acid at night."
      },
      3: {
        title: "Step 3: Moisturizing (Daily Lock-In)",
        why: "Keeps your skin barrier resilient through changing weather.",
        idealForYou: "Aloe Vera or Ceramide daily face creams."
      },
      4: {
        title: "Step 4: Sun Protection (Essential Daily SPF 50+)",
        why: "The #1 step to prevent wrinkles and sun-induced dark spots.",
        idealForYou: "Broad-spectrum SPF 50+ every single morning."
      }
    }
  },
  sensitive: {
    label: "Sensitive Skin",
    overview:
      "Sensitive skin reacts easily to harsh scrubs or strong acids. Your 4-step routine focuses on calm, barrier-strengthening ingredients that soothe redness.",
    steps: {
      1: {
        title: "Step 1: Cleansing (Ultra-Gentle & Soothing)",
        why: "Cleanses without friction or harsh foam that triggers stinging or redness.",
        idealForYou: "Soothing avocado cleansing oils or gentle mild cleansers."
      },
      2: {
        title: "Step 2: Serums (Barrier Calming & Gentle Care)",
        why: "Repairs micro-damage and calms irritation instead of over-exfoliating.",
        idealForYou: "Ceramide + Vitamin B5 (5%) or Hyaluronic Acid serums."
      },
      3: {
        title: "Step 3: Moisturizing (Centella & Ceramide Shield)",
        why: "Rebuilds a delicate skin barrier and locks out environmental irritants.",
        idealForYou: "Ceramide + Centella Repair Cream or pure Aloe Vera cream."
      },
      4: {
        title: "Step 4: Sun Protection (Soothing SPF 50+)",
        why: "Sun exposure is a top trigger for redness and sensitivity flare-ups.",
        idealForYou: "Aloe Vera Soothing & Moisturizing Sun Cream SPF 50+."
      }
    }
  }
};

const CONCERN_SERUM_NOTES = {
  darkSpots:
    "For Dark Spots & Uneven Tone: Look for Niacinamide (5%–10% + TXA), Vitamin C, or Kojic Acid serums paired with daily morning SPF 50+.",
  acne:
    "For Acne & Pimples: Salicylic Acid Pore Refining Serum and Niacinamide unclog pores and calm breakouts.",
  dryness:
    "For Dry / Dehydrated Skin: Hyaluronic Acid (3%) and Ceramide B5 Serums pull water back into tight skin immediately after cleansing.",
  oiliness:
    "For Excess Shine / Oil: Niacinamide and Salicylic Acid serums regulate excess oil and visibly refine pores.",
  aging:
    "For Fine Lines & Aging: Retinol serums at night boost collagen renewal while Vitamin C and SPF 50+ protect firmness by day.",
  redness:
    "For Redness & Sensitive Skin: Ceramide B5 and Centella-based formulas calm irritation and strengthen your skin barrier."
};

const SkincareTimetable = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    skinType: "combination",
    concerns: ["darkSpots"],
    morningTime: "07:00 AM",
    eveningTime: "09:00 PM"
  });

  const [showCustomTimes, setShowCustomTimes] = useState(false);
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
    { id: "combination", label: "Combination", desc: "Oily T-zone, dry cheeks" },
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

  // Instant 1-click generation (no forced registration wall)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    setLoadingProgress(0);
    setLoadingStage("Matching Cleansers, Serums, Moisturizers & SPF...");

    const stages = [
      { at: 700, pct: 35, text: "Selecting serums for your skin type & goals..." },
      { at: 1500, pct: 70, text: "Checking live stock in Dubois Beauty..." },
      { at: 2300, pct: 95, text: "Building your 4-step Monday–Sunday chart..." }
    ];

    const timers = stages.map((s) =>
      setTimeout(() => {
        setLoadingProgress(s.pct);
        setLoadingStage(s.text);
      }, s.at)
    );

    const smoothDelay = new Promise((resolve) => setTimeout(resolve, 2800));

    const cleanName = formData.name.trim() || "Glow Getter";
    const payload = {
      name: cleanName,
      email: "guest@duboisbeauty.co.ke",
      phone: "",
      skinType: formData.skinType,
      concerns: formData.concerns,
      morningTime: formData.morningTime,
      eveningTime: formData.eveningTime
    };

    try {
      const [res] = await Promise.all([
        userRequest.post("/timetable", payload),
        smoothDelay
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

  // Redirect to /create-account with user name prefilled
  const handleGoToCreateAccount = () => {
    if (!result) return;
    setShowPostDownloadModal(false);
    navigate("/create-account", {
      state: {
        prefillName: result.client.name !== "Glow Getter" ? result.client.name : "",
        timetableId: result.timetableId
      }
    });
  };

  // Build clean share message & URL for social media or friends
  const getShareContent = () => {
    const shareUrl = window.location.href;
    if (!result) {
      return {
        title: "Free 4-Step 7-Day Skincare Timetable — Dubois Beauty",
        text: "Build your personalized 4-Step Skincare Routine Timetable for free on Dubois Beauty!",
        url: shareUrl
      };
    }

    const { client, routine } = result;
    const steps = routine.recommendedSteps;
    const summaryText = [
      `My 4-Step Skincare Routine by Dubois Beauty (${client.skinType.toUpperCase()} Skin):`,
      `1. Cleanse: ${steps.cleanser?.title}`,
      `2. Serum: ${steps.serums?.map((s) => s.title).join(" / ") || "Targeted Serum"}`,
      `3. Moisturize: ${steps.moisturizer?.title}`,
      `4. Sun Protection (AM): ${steps.sunscreen?.title}`,
      `Create your own free 4-step skincare timetable here: ${shareUrl}`
    ].join("\n");

    return {
      title: `${client.name}'s 4-Step Skincare Timetable — Dubois Beauty`,
      text: summaryText,
      url: shareUrl
    };
  };

  const handleCopyShareText = async () => {
    const { text } = getShareContent();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 3000);
    } catch (err) {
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

  const handleNativeShare = async () => {
    const { title, text, url } = getShareContent();
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch (err) {
        // User cancelled share sheet
      }
    } else {
      handleCopyShareText();
    }
  };

  // Returns all clinically recommended products organized by the 4 steps
  const getAllRoutineProducts = () => {
    if (!result?.routine?.recommendedSteps) return [];
    const { cleanser, serums, moisturizer, sunscreen } = result.routine.recommendedSteps;

    const structuredSteps = [
      cleanser && { ...cleanser, stepBadge: "Step 1 • Cleansing" },
      ...(serums || []).map((s) => ({ ...s, stepBadge: "Step 2 • Serum" })),
      moisturizer && { ...moisturizer, stepBadge: "Step 3 • Moisturizing" },
      sunscreen && { ...sunscreen, stepBadge: "Step 4 • Sun Protection" }
    ].filter((step) => step && step.product);

    return structuredSteps.map((step, index) => ({
      ...step.product,
      key: step.product._id || `clinical-${index}`,
      roleLabel: step.stepBadge,
      usageTip: step.usage
    }));
  };

  // Build explicit 4-step breakdown tailored to user's skin type + matched products
  const getFourStepSkinGuide = () => {
    if (!result) return null;
    const skinKey = (result.client.skinType || "combination").toLowerCase();
    const guide = SKIN_TYPE_4_STEP_GUIDE[skinKey] || SKIN_TYPE_4_STEP_GUIDE.combination;
    const steps = result.routine.recommendedSteps;

    return {
      ...guide,
      cards: [
        {
          number: "01",
          icon: <FaTint />,
          title: guide.steps[1].title,
          why: guide.steps[1].why,
          idealForYou: guide.steps[1].idealForYou,
          matchedProducts: steps.cleanser?.product ? [steps.cleanser.product] : []
        },
        {
          number: "02",
          icon: <FaFlask />,
          title: guide.steps[2].title,
          why: guide.steps[2].why,
          idealForYou: guide.steps[2].idealForYou,
          matchedProducts: (steps.serums || [])
            .map((s) => s.product)
            .filter(Boolean)
        },
        {
          number: "03",
          icon: <FaHeart />,
          title: guide.steps[3].title,
          why: guide.steps[3].why,
          idealForYou: guide.steps[3].idealForYou,
          matchedProducts: steps.moisturizer?.product ? [steps.moisturizer.product] : []
        },
        {
          number: "04",
          icon: <FaUmbrellaBeach />,
          title: guide.steps[4].title,
          why: guide.steps[4].why,
          idealForYou: guide.steps[4].idealForYou,
          matchedProducts: steps.sunscreen?.product ? [steps.sunscreen.product] : []
        }
      ]
    };
  };

  // Build step-by-step application procedure aligned with the 4 steps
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
          title: `Cleansing — ${cleanser?.title || "Cleanser"}`,
          detail:
            "Splash lukewarm water on your face. Gently massage a small amount for 45 seconds, rinse, and pat lightly with a clean towel so your skin stays slightly damp."
        },
        {
          step: "02",
          title: `Serums — ${serumNames}`,
          detail:
            "Apply 2–3 drops onto fingertips and press gently onto your face and neck. Wait 30–60 seconds so the active ingredients absorb cleanly."
        },
        {
          step: "03",
          title: `Moisturizing — ${moisturizer?.title || "Moisturizer"}`,
          detail:
            "Smooth a pea-sized amount upward over your face and neck to seal in hydration and protect your skin barrier."
        },
        {
          step: "04",
          title: `Sun Protection — ${sunscreen?.title || "SPF 50+"}`,
          detail:
            "Squeeze two strips along your index and middle fingers (the 2-finger rule) and blend evenly. Apply every morning before stepping outside!"
        }
      ],
      evening: [
        {
          step: "01",
          title: `Cleansing — ${cleanser?.title || "Cleanser"}`,
          detail:
            "Wash for a full 60 seconds to clear away city dust, sweat, and sunscreen. Wash twice if you wore makeup."
        },
        {
          step: "02",
          title: `Serums — ${serumNames}`,
          detail:
            "Apply 2–3 drops onto clean skin on the evenings shown in your timetable above."
        },
        {
          step: "03",
          title: `Moisturizing — ${moisturizer?.title || "Moisturizer"}`,
          detail:
            "Apply a comfortable layer before bed to lock in moisture while your skin repairs overnight. (Skip Step 4 Sun Protection at night.)"
        }
      ]
    };
  };

  // Generates watermarked wall-ready PDF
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
            .bar-fill { height: 100%; width: 0%; background: #D4AF37; animation: fillBar 2.5s linear forwards; }
            @keyframes spin { to { transform: rotate(360deg); } }
            @keyframes fillBar { to { width: 100%; } }
          </style>
        </head>
        <body>
          <div class="brand">DUBOIS BEAUTY</div>
          <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#D4AF37;">
            Printing Your 4-Step Wall-Ready Skincare Chart...
          </div>
          <div class="spinner"></div>
          <div style="font-size:13px;opacity:0.85;">Stamping your Dubois Beauty official chart...</div>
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
      const fourStepGuide = getFourStepSkinGuide();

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
            <td style="padding:7px 9px;border:1px solid #d6cfc2;background:#023020;color:#D4AF37;font-weight:700;width:100px;">
              ${escapeHtml(day.day)}
              <div style="font-size:8px;color:#fff;font-weight:400;margin-top:2px;">${escapeHtml(day.focus)}</div>
            </td>
            <td style="padding:7px 9px;border:1px solid #d6cfc2;font-size:9.5px;">
              <strong style="color:#023020;">AM (${escapeHtml(day.amTime)}):</strong> ${escapeHtml(day.am)}
            </td>
            <td style="padding:7px 9px;border:1px solid #d6cfc2;font-size:9.5px;">
              <strong style="color:#023020;">PM (${escapeHtml(day.pmTime)}):</strong> ${escapeHtml(day.pm)}
            </td>
          </tr>
        `
        )
        .join("");

      const fourStepsHtml = fourStepGuide
        ? fourStepGuide.cards
            .map(
              (c) => `
              <div style="border:1px solid #d6cfc2;padding:7px 9px;border-radius:3px;background:#FAF9F6;">
                <div style="font-weight:700;color:#023020;font-size:10px;">${escapeHtml(c.title)}</div>
                <div style="font-size:9px;color:#333;margin-top:2px;">${escapeHtml(c.why)}</div>
                <div style="font-size:8.5px;color:#023020;margin-top:3px;"><strong>Best For Your Skin:</strong> ${escapeHtml(
                  c.matchedProducts.map((p) => p.title).join(", ") || c.idealForYou
                )}</div>
              </div>
            `
            )
            .join("")
        : "";

      const productsHtml = allProducts
        .map(
          (p) => `
          <div style="border:1px solid #d6cfc2;padding:7px 9px;border-radius:3px;background:rgba(255,255,255,0.92);">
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
            <div style="font-weight:700;color:#023020;font-size:10.5px;margin-top:4px;">${escapeHtml(p.title)}</div>
            <div style="font-size:9.5px;color:#023020;font-weight:700;margin-top:2px;">
              ${p.inStock && p.price > 0 ? `KES ${p.price.toLocaleString()}` : "Currently Out of Stock"}
            </div>
          </div>
        `
        )
        .join("");

      const procedureHtml = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:9.5px;">
          <div style="background:#FAF9F6;border:1px solid #d6cfc2;padding:9px;border-radius:3px;">
            <div style="font-weight:700;color:#023020;text-transform:uppercase;margin-bottom:5px;border-bottom:1px solid #D4AF37;padding-bottom:3px;">
              Morning 4-Step Routine (${escapeHtml(routine.morningTime)})
            </div>
            ${procedure.morning
              .map(
                (s) =>
                  `<div style="margin-bottom:4px;"><strong>${s.step}. ${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</div>`
              )
              .join("")}
          </div>
          <div style="background:#FAF9F6;border:1px solid #d6cfc2;padding:9px;border-radius:3px;">
            <div style="font-weight:700;color:#023020;text-transform:uppercase;margin-bottom:5px;border-bottom:1px solid #D4AF37;padding-bottom:3px;">
              Evening 3-Step Routine (${escapeHtml(routine.eveningTime)})
            </div>
            ${procedure.evening
              .map(
                (s) =>
                  `<div style="margin-bottom:4px;"><strong>${s.step}. ${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</div>`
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
            <title>Dubois Beauty — 4-Step Skincare Timetable (${escapeHtml(client.name)})</title>
            <style>
              @page { size: A4; margin: 9mm; }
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
                padding: 14px 20px;
                border-bottom: 4px solid #D4AF37;
                display: flex;
                justify-content: space-between;
                align-items: center;
              }
              .wall-note {
                background: #FFFBEB;
                border: 1.5px dashed #D4AF37;
                padding: 7px 10px;
                margin-top: 8px;
                font-size: 9.5px;
                color: #023020;
                text-align: center;
              }
              .brand { font-family: Georgia, serif; font-size: 21px; color: #D4AF37; margin: 0; letter-spacing: 2px; }
              .sub { font-size: 8.5px; text-transform: uppercase; letter-spacing: 2.5px; color: rgba(255,255,255,0.85); margin-top: 2px; }
              .section-title {
                font-family: Georgia, serif;
                font-size: 13px;
                font-weight: 700;
                color: #023020;
                border-bottom: 2px solid #D4AF37;
                padding-bottom: 2px;
                margin: 10px 0 6px;
              }
              table { width: 100%; border-collapse: collapse; }
              .prod-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 7px; }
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
                <div class="sub">Official 4-Step Wall-Ready Skincare Timetable</div>
              </div>
              <div style="text-align:right;font-size:9.5px;color:#D4AF37;line-height:1.45;">
                <div><strong>Prepared For:</strong> ${escapeHtml(client.name)}</div>
                <div><strong>Skin Type:</strong> ${escapeHtml(client.skinType.toUpperCase())}</div>
                <div><strong>Date:</strong> ${new Date().toLocaleDateString("en-KE")}</div>
              </div>
            </div>

            <div class="wall-note">
              <strong>PRO TIP: PIN THIS TO YOUR BEDROOM WALL OR MIRROR!</strong><br/>
              Staring at skincare bottles on your dresser won't clear your skin by Bluetooth! Follow these 4 simple steps consistently and let the glow happen.
            </div>

            <div class="section-title">Your 4-Step Guide for ${escapeHtml(client.skinType.toUpperCase())} Skin</div>
            <div class="prod-grid">${fourStepsHtml}</div>

            <div class="section-title">Monday – Sunday 4-Step Routine</div>
            <table>
              <tbody>${scheduleRows}</tbody>
            </table>

            <div class="section-title">Your Matched Routine Products</div>
            <div class="prod-grid">${productsHtml}</div>

            <div class="section-title">How To Apply (Step-by-Step Procedure)</div>
            ${procedureHtml}

            <div style="margin-top:10px;text-align:center;font-size:8.5px;color:#555;">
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
    }, 2500);
  };

  const allRoutineProducts = getAllRoutineProducts();
  const applicationProcedure = getApplicationProcedure();
  const fourStepGuide = getFourStepSkinGuide();
  const sharePayload = getShareContent();

  return (
    <div className="min-h-screen bg-[#FAF9F6] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-10">
          <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-2">
            Free • 10 Seconds • 4-Step Routine
          </span>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-[#023020] mb-3">
            Your 7-Day Skincare Timetable
          </h1>
          <p className="text-sm md:text-base text-[#023020]/70 max-w-2xl mx-auto">
            Just tap your skin type and what you want to fix—we’ll instantly match the right <strong>1. Cleanser → 2. Serum → 3. Moisturizer → 4. Sunscreen</strong> for your skin.
          </p>
        </div>

        {/* LOADING OVERLAY */}
        {loading ? (
          <div className="bg-[#023020] text-white rounded-sm shadow-2xl border border-[#D4AF37]/40 p-10 md:p-14 text-center max-w-2xl mx-auto">
            <span className="text-[#D4AF37] text-xs font-bold tracking-[0.3em] uppercase block mb-2">
              Dubois Beauty Lab
            </span>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-white mb-6">
              Building Your 4-Step Routine
            </h2>

            <div className="w-14 h-14 mx-auto mb-6 border-2 border-[#D4AF37]/30 border-t-[#D4AF37] rounded-full animate-spin"></div>

            <p className="text-sm text-[#D4AF37] font-semibold mb-4">
              {loadingStage}
            </p>

            <div className="w-full max-w-md mx-auto h-2 bg-white/10 rounded-sm overflow-hidden">
              <div
                className="h-full bg-[#D4AF37] transition-all duration-500 ease-out"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
            <p className="text-[11px] text-white/55 mt-3 uppercase tracking-wider">
              {loadingProgress}% Complete
            </p>
          </div>
        ) : !result ? (
          /* FRICTIONLESS 2-TAP FORM VIEW */
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-sm shadow-xl border border-[#023020]/10 p-6 md:p-10 space-y-8"
          >
            {errorMsg && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs font-bold rounded-sm">
                {errorMsg}
              </div>
            )}

            {/* Step 1: Skin Type */}
            <div>
              <h2 className="text-lg font-serif font-bold text-[#023020] mb-4 pb-2 border-b border-[#023020]/10">
                1. Tap Your Skin Type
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

            {/* Step 2: Skin Concerns */}
            <div>
              <h2 className="text-lg font-serif font-bold text-[#023020] mb-4 pb-2 border-b border-[#023020]/10">
                2. What Do You Want To Fix? (Tap 1 or 2)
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

            {/* Optional Quick Personalization (Name & Times — Collapsed by default so beginners aren't slowed down) */}
            <div className="bg-[#FAF9F6] border border-[#023020]/10 rounded-sm p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020]/70 mb-1">
                    Your First Name (Optional — prints on your chart)
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Njeri (or leave blank)"
                    className="w-full sm:max-w-xs px-3 py-2 bg-white border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowCustomTimes(!showCustomTimes)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#023020]/75 hover:text-[#023020] self-start sm:self-end py-2"
                >
                  <FaClock className="text-[#D4AF37]" />
                  <span>
                    {showCustomTimes
                      ? "Hide Schedule Times"
                      : `Times: ${formData.morningTime} & ${formData.eveningTime} (Change)`}
                  </span>
                </button>
              </div>

              {showCustomTimes && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-[#023020]/10">
                  <div>
                    <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      <FaSun className="text-[#D4AF37]" /> Morning Routine Time
                    </label>
                    <select
                      value={formData.morningTime}
                      onChange={(e) => setFormData({ ...formData, morningTime: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#023020]/20 rounded-sm text-sm text-[#023020]"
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
                      <FaMoon className="text-[#D4AF37]" /> Evening Routine Time
                    </label>
                    <select
                      value={formData.eveningTime}
                      onChange={(e) => setFormData({ ...formData, eveningTime: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#023020]/20 rounded-sm text-sm text-[#023020]"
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
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#023020] text-[#D4AF37] py-4 px-6 rounded-sm font-bold text-sm uppercase tracking-widest hover:bg-[#05402a] transition-all shadow-lg flex items-center justify-center gap-3"
            >
              <FaCalendarAlt />
              <span>Show My 4-Step Skincare Timetable</span>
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
                    Your 4-Step Timetable Is Ready, {result.client.name}!
                  </h3>
                  <p className="text-xs text-[#023020]/65">
                    Tailored for <strong>{result.client.skinType.toUpperCase()}</strong> skin: 1. Cleansing → 2. Serums → 3. Moisturizing → 4. Sun Protection.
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
                  <span>{pdfGenerating ? "Preparing PDF..." : "Download PDF"}</span>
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
                  <span>Change Skin Type</span>
                </button>
              </div>
            </div>

            {/* EXPLICIT 4-STEP GUIDE FOR USER'S SKIN TYPE & CONCERNS */}
            {fourStepGuide && (
              <div className="bg-white rounded-sm shadow-xl border border-[#023020]/15 overflow-hidden">
                <div className="bg-[#023020] text-white p-6 md:p-8 border-b-2 border-[#D4AF37]">
                  <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.25em] block mb-1">
                    Personalized Product Guide • {fourStepGuide.label}
                  </span>
                  <h3 className="text-2xl md:text-3xl font-serif font-bold text-white">
                    Your 4-Step Routine Explained ({fourStepGuide.label})
                  </h3>
                  <p className="text-xs md:text-sm text-white/85 mt-2 leading-relaxed max-w-3xl">
                    {fourStepGuide.overview}
                  </p>
                </div>

                <div className="p-6 md:p-8 space-y-6">
                  {result.client.concerns?.length > 0 && (
                    <div className="bg-amber-50 border border-[#D4AF37] rounded-sm p-4 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#023020] bg-[#D4AF37] px-2 py-0.5 rounded-sm inline-block">
                        Why These Serums Fit Your Goals
                      </span>
                      {result.client.concerns.map((cId) =>
                        CONCERN_SERUM_NOTES[cId] ? (
                          <p key={cId} className="text-xs md:text-sm text-[#023020]/90 leading-relaxed">
                            • {CONCERN_SERUM_NOTES[cId]}
                          </p>
                        ) : null
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {fourStepGuide.cards.map((card) => (
                      <div
                        key={card.number}
                        className="bg-[#FAF9F6] border border-[#023020]/15 rounded-sm p-5 flex flex-col justify-between space-y-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#D4AF37] bg-[#023020] px-3 py-1 rounded-sm">
                              {card.icon}
                              <span>Step {card.number}</span>
                            </span>
                            <span className="text-[11px] font-bold text-[#023020]/60 uppercase">
                              {card.number === "04" ? "Morning Only" : "Morning & Night"}
                            </span>
                          </div>

                          <h4 className="font-serif font-bold text-lg text-[#023020]">
                            {card.title}
                          </h4>
                          <p className="text-xs text-[#023020]/80 leading-relaxed mt-1.5">
                            {card.why}
                          </p>
                          <p className="text-xs text-[#023020] mt-2">
                            <strong>What Fits {fourStepGuide.label}:</strong>{" "}
                            <span className="text-[#023020]/80">{card.idealForYou}</span>
                          </p>
                        </div>

                        {card.matchedProducts.length > 0 && (
                          <div className="pt-3 border-t border-[#023020]/10 space-y-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#023020]/60 block">
                              Matched Product(s) For You:
                            </span>
                            {card.matchedProducts.map((prod, idx) => (
                              <div
                                key={prod._id || idx}
                                className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-sm border border-[#023020]/10"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#023020] truncate">
                                    {prod.title}
                                  </div>
                                  <div className="text-[11px] font-semibold text-emerald-800">
                                    {prod.inStock && prod.price > 0
                                      ? `KES ${prod.price.toLocaleString()} • In Stock`
                                      : "Out of Stock"}
                                  </div>
                                </div>
                                {prod.inStock && prod._id && (
                                  <Link
                                    to={`/product/${prod._id}`}
                                    className="shrink-0 px-3 py-1.5 bg-[#023020] text-[#D4AF37] rounded-sm text-[10px] font-bold uppercase tracking-wider hover:bg-[#05402a]"
                                  >
                                    View
                                  </Link>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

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
                  Send your 4-step routine summary to your bestie on WhatsApp or invite friends to build theirs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(sharePayload.text)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 text-white rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-emerald-800 transition-colors shadow-xs"
                >
                  <FaWhatsapp className="text-sm" />
                  <span>WhatsApp a Friend</span>
                </a>

                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                    `I just created my personalized 4-Step Skincare Timetable on Dubois Beauty! Build yours for free:`
                  )}&url=${encodeURIComponent(sharePayload.url)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#023020] text-white rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition-colors"
                >
                  <span>Post on X</span>
                </a>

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
                    Your 4-Step Shopping List
                  </span>
                  <h3 className="text-2xl font-serif font-bold text-[#023020]">
                    Recommended Products & Live Stock Status
                  </h3>
                </div>

                <a
                  href={`https://wa.me/254727632051?text=${encodeURIComponent(
                    `Hi Dubois Beauty! I just generated my 4-Step Skincare Timetable (${result.client.skinType} skin) and want to check availability or order my routine products.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition-colors shadow"
                >
                  <FaWhatsapp size={15} />
                  <span>Ask / Order on WhatsApp</span>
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
                  How To Apply These 4 Steps (Thinnest to Thickest)
                </h3>
                <p className="text-xs md:text-sm text-white/75 mt-1">
                  Use all 4 steps in the morning, and Steps 1–3 at night.
                </p>
              </div>

              <div className="p-6 md:p-8 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-[#FAF9F6] p-6 rounded-sm border border-[#023020]/10">
                    <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#023020]/15">
                      <h4 className="font-serif font-bold text-xl text-[#023020] flex items-center gap-2">
                        <FaSun className="text-[#D4AF37]" /> Morning (4 Steps)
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
                        <FaMoon className="text-[#D4AF37]" /> Night (3 Steps)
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

            {/* PIN TO YOUR WALL & SAVE ACCOUNT CALLOUTS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-amber-50/90 border-2 border-dashed border-[#D4AF37] rounded-sm p-5 shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-sm bg-[#023020] text-[#D4AF37] flex items-center justify-center shrink-0 mt-0.5">
                  <FaThumbtack className="text-base -rotate-12" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-base text-[#023020]">
                    Pin This Chart Near Your Mirror!
                  </h4>
                  <p className="text-xs text-[#023020]/80 leading-relaxed mt-1">
                    Download the PDF and stick it on your mirror so you never guess which bottle goes first at 7 AM or 10 PM.
                  </p>
                </div>
              </div>

              <div className="bg-[#023020] text-white rounded-sm p-5 shadow-md border border-[#D4AF37] flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] block">
                    Save Permanently
                  </span>
                  <h4 className="font-serif font-bold text-base text-white">
                    Create a Free Dubois Account
                  </h4>
                  <p className="text-xs text-white/80 mt-0.5">
                    Keep your 4-step routine saved so it never gets lost in your gallery.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGoToCreateAccount}
                  className="shrink-0 px-4 py-3 bg-[#D4AF37] text-[#023020] rounded-sm font-extrabold text-xs uppercase tracking-wider hover:bg-[#e0bd48] transition-all"
                >
                  Save Routine
                </button>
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
                  PDF Ready • Save Your Chart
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
                Your watermarked 4-Step PDF timetable is ready! Create a free <strong>Dubois Beauty</strong> account to keep it saved anytime you log in.
              </p>

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleGoToCreateAccount}
                  className="w-full py-3.5 px-5 bg-[#D4AF37] text-[#023020] rounded-sm font-extrabold text-xs uppercase tracking-wider hover:bg-[#e0bd48] transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <FaUserPlus />
                  <span>Create My Free Account</span>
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