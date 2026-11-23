import express from "express";
import Timetable from "../models/timetable.model.js";
import Product from "../models/product.model.js";

const router = express.Router();

// Clinical skincare recommendations with strict matching terms (no loose fallbacks)
const CLINICAL_RULES = {
  cleansers: {
    dry: {
      recommendedName: "Hydrating Ceramide Cream Cleanser",
      strictTerms: ["ceramide cleanser", "hydrating cleanser", "cream cleanser", "hydrating facial cleanser"],
      simpleTip: "Wash gently for 45 seconds with lukewarm water; pat lightly so skin stays damp."
    },
    oily: {
      recommendedName: "2% Salicylic Acid Purifying Gel Cleanser",
      strictTerms: ["salicylic cleanser", "salicylic acid cleanser", "purifying gel cleanser", "foaming facial cleanser"],
      simpleTip: "Focus on your forehead, nose, and chin for 60 seconds, then rinse with cool water."
    },
    combination: {
      recommendedName: "pH-Balancing Gentle Gel-to-Foam Cleanser",
      strictTerms: ["balancing cleanser", "gel-to-foam", "gentle foaming cleanser", "daily facial cleanser"],
      simpleTip: "Cleanse evenly without over-stripping dry cheek areas."
    },
    sensitive: {
      recommendedName: "Fragrance-Free Soothing Oat & Panthenol Cleanser",
      strictTerms: ["oat cleanser", "sensitive cleanser", "soothing cleanser", "calming cleanser"],
      simpleTip: "Use cool water and gentle fingertips only—avoid washcloths or scrubs."
    },
    normal: {
      recommendedName: "Gentle Daily Nourishing Facial Cleanser",
      strictTerms: ["nourishing cleanser", "daily cleanser", "gentle skin cleanser"],
      simpleTip: "Quick 45-second wash morning and night to keep skin fresh and balanced."
    }
  },

  serums: {
    acne: {
      recommendedName: "2% Salicylic Acid (BHA) Blemish Control Serum",
      strictTerms: ["salicylic acid serum", "bha serum", "blemish serum", "acne serum"],
      simpleTip: "Apply 2–3 drops at night on clean, dry skin to unclog pores and calm breakouts."
    },
    darkSpots: {
      recommendedName: "Vitamin C + Alpha Arbutin Brightening Serum",
      strictTerms: ["vitamin c serum", "alpha arbutin", "brightening serum", "dark spot serum", "tranexamic"],
      simpleTip: "Apply 2–3 drops every morning before moisturizer and SPF to fade dark spots."
    },
    aging: {
      recommendedName: "Encapsulated Retinol & Peptide Renewal Serum",
      strictTerms: ["retinol serum", "peptide serum", "anti-aging serum", "retinol"],
      simpleTip: "Apply a pea-sized drop at night (3x weekly) to smooth texture and fine lines."
    },
    dryness: {
      recommendedName: "Multi-Weight Hyaluronic Acid Hydration Serum",
      strictTerms: ["hyaluronic acid", "hyaluronic serum", "hydration serum"],
      simpleTip: "Press 2–3 drops onto damp skin immediately after washing, then seal with cream."
    },
    oiliness: {
      recommendedName: "10% Niacinamide + 1% Zinc Oil-Control Serum",
      strictTerms: ["niacinamide", "zinc serum", "pore serum", "oil control serum"],
      simpleTip: "Apply 2–3 drops morning and night to regulate sebum and refine pores."
    },
    redness: {
      recommendedName: "Centella Asiatica & Azelaic Calming Serum",
      strictTerms: ["centella", "azelaic", "calming serum", "barrier serum"],
      simpleTip: "Pat gently onto irritated areas to calm redness and strengthen your barrier."
    }
  },

  moisturizers: {
    dry: {
      recommendedName: "Rich Ceramide & Shea Barrier Repair Cream",
      strictTerms: ["ceramide cream", "barrier repair cream", "rich moisturizing cream", "shea cream"],
      simpleTip: "Smooth generously over face and neck morning and night to lock in moisture."
    },
    oily: {
      recommendedName: "Oil-Free Lightweight Water-Gel Moisturizer",
      strictTerms: ["water-gel", "oil-free moisturizer", "gel moisturizer", "lightweight gel"],
      simpleTip: "Apply a thin, even layer—hydrates oily skin without clogging pores."
    },
    combination: {
      recommendedName: "Smart Zone-Balancing Daily Lotion",
      strictTerms: ["balancing lotion", "daily moisturizing lotion", "hydrating lotion"],
      simpleTip: "Apply lightly on your T-zone and slightly extra on dry cheeks."
    },
    sensitive: {
      recommendedName: "Hypoallergenic Cica & Ceramide Barrier Cream",
      strictTerms: ["hypoallergenic cream", "sensitive moisturizer", "cica cream", "barrier cream"],
      simpleTip: "Pat gently over skin to seal hydration and protect against irritation."
    },
    normal: {
      recommendedName: "Daily Multi-Vitamin Hydration Cream",
      strictTerms: ["daily hydration cream", "daily moisturizer", "moisturizing cream"],
      simpleTip: "Smooth upward over face and neck morning and night."
    }
  },

  sunscreens: {
    dry: {
      recommendedName: "Hydrating Invisible SPF 50+ Sunscreen (No White Cast)",
      strictTerms: ["hydrating spf", "hydrating sunscreen", "moisturizing sunscreen", "spf 50"],
      simpleTip: "Final morning step (two-finger rule). Zero white cast and locks in moisture."
    },
    oily: {
      recommendedName: "Matte-Finish Oil-Control SPF 50+ Sunscreen",
      strictTerms: ["matte spf", "matte sunscreen", "oil-control sunscreen", "gel sunscreen"],
      simpleTip: "Final morning step (two-finger rule). Keeps midday shine under control."
    },
    sensitive: {
      recommendedName: "Soothing Mineral Zinc SPF 50+ Sunscreen",
      strictTerms: ["mineral sunscreen", "zinc sunscreen", "mineral spf", "sensitive sunscreen"],
      simpleTip: "Final morning step—gentle physical UV shield that prevents sun-triggered dark spots."
    },
    default: {
      recommendedName: "Broad-Spectrum Invisible Daily SPF 50+ Sunscreen",
      strictTerms: ["invisible sunscreen", "spf 50", "sunscreen", "sunblock"],
      simpleTip: "Mandatory final morning step every single day—rain or shine."
    }
  }
};

// Strict database check: NEVER forces an unrelated product. If absent, returns Out of Stock.
const checkStrictInventory = async (ruleObj, categoryLabel) => {
  try {
    const regexPatterns = ruleObj.strictTerms.map((term) => new RegExp(term, "i"));

    // Only match if the product title specifically matches the clinical product type
    const matches = await Product.find({
      title: { $in: regexPatterns }
    })
      .limit(10)
      .lean();

    const inStockMatches = matches.filter((p) => p.inStock !== false);

    if (inStockMatches.length > 0) {
      const selected = inStockMatches[Math.floor(Math.random() * inStockMatches.length)];
      return {
        _id: selected._id,
        title: selected.title,
        recommendedSpec: ruleObj.recommendedName,
        price: selected.originalPrice || selected.discountedPrice || 0,
        image: Array.isArray(selected.img) ? selected.img[0] : selected.img,
        category: categoryLabel,
        inStock: true
      };
    }

    // If an exact match exists in DB but is marked out of stock
    if (matches.length > 0) {
      const outItem = matches[0];
      return {
        _id: outItem._id,
        title: outItem.title,
        recommendedSpec: ruleObj.recommendedName,
        price: outItem.originalPrice || outItem.discountedPrice || 0,
        image: Array.isArray(outItem.img) ? outItem.img[0] : outItem.img,
        category: categoryLabel,
        inStock: false
      };
    }

    // Not in database at all -> Keep the true clinical recommendation and mark Out of Stock
    return {
      _id: null,
      title: ruleObj.recommendedName,
      recommendedSpec: ruleObj.recommendedName,
      price: 0,
      image: null,
      category: categoryLabel,
      inStock: false
    };
  } catch (err) {
    console.error("Strict inventory lookup error:", err);
    return {
      _id: null,
      title: ruleObj.recommendedName,
      recommendedSpec: ruleObj.recommendedName,
      price: 0,
      image: null,
      category: categoryLabel,
      inStock: false
    };
  }
};

// Simple, practical Monday–Sunday schedule built directly from the clinical steps
const buildSimpleWeeklySchedule = (skinType, concerns, morningTime, eveningTime, steps) => {
  const isSensitive = skinType === "sensitive";
  const hasAcne = concerns.includes("acne");
  const hasAging = concerns.includes("aging");
  const hasDarkSpots = concerns.includes("darkSpots");

  const cleanser = steps.cleanser.title;
  const primarySerum = steps.serums[0]?.title || "Targeted Treatment Serum";
  const secondarySerum = steps.serums[1]?.title || primarySerum;
  const cream = steps.moisturizer.title;
  const spf = steps.sunscreen.title;

  const amRoutine = hasDarkSpots
    ? `1. ${cleanser}  →  2. ${primarySerum}  →  3. ${cream}  →  4. ${spf}`
    : `1. ${cleanser}  →  2. ${cream}  →  3. ${spf}`;

  return [
    {
      day: "Monday",
      focus: "Fresh Week Reset",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: `1. ${cleanser}  →  2. ${primarySerum}  →  3. ${cream}`
    },
    {
      day: "Tuesday",
      focus: "Hydration & Barrier Care",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: `1. ${cleanser}  →  2. ${cream} (Give actives a rest night)`
    },
    {
      day: "Wednesday",
      focus: isSensitive ? "Gentle Calming Care" : "Deep Pore & Texture Care",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: isSensitive
        ? `1. ${cleanser}  →  2. ${primarySerum}  →  3. ${cream}`
        : hasAcne
        ? `1. ${cleanser}  →  2. ${primarySerum} (Focus on breakout zones)  →  3. ${cream}`
        : `1. ${cleanser}  →  2. ${secondarySerum}  →  3. ${cream}`
    },
    {
      day: "Thursday",
      focus: "Targeted Repair",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: `1. ${cleanser}  →  2. ${hasAging ? secondarySerum : primarySerum}  →  3. ${cream}`
    },
    {
      day: "Friday",
      focus: "Moisture Lock & Glow",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: `1. ${cleanser}  →  2. Generous layer of ${cream}`
    },
    {
      day: "Saturday",
      focus: "Weekend Treatment",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: `1. ${cleanser}  →  2. ${secondarySerum}  →  3. ${cream}`
    },
    {
      day: "Sunday",
      focus: "Skin Recovery Day",
      amTime: morningTime,
      am: `1. ${cleanser}  →  2. ${cream}  →  3. ${spf}`,
      pmTime: eveningTime,
      pm: `1. ${cleanser}  →  2. ${cream} (Pure barrier recovery)`
    }
  ];
};

// @route   POST /api/timetable
router.post("/", async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      skinType = "normal",
      concerns = [],
      morningTime = "07:00 AM",
      eveningTime = "09:00 PM"
    } = req.body;

    const normalizedType =
      skinType.toLowerCase() === "combo" ? "combination" : skinType.toLowerCase();
    const safeType = CLINICAL_RULES.cleansers[normalizedType] ? normalizedType : "normal";
    const safeConcerns = Array.isArray(concerns) && concerns.length > 0 ? concerns : ["dryness"];

    const cleanserRule = CLINICAL_RULES.cleansers[safeType];
    const moisturizerRule = CLINICAL_RULES.moisturizers[safeType];
    const sunscreenRule =
      CLINICAL_RULES.sunscreens[safeType] || CLINICAL_RULES.sunscreens.default;

    // Strictly check DB without forcing unrelated items
    const [cleanserProd, moisturizerProd, sunscreenProd] = await Promise.all([
      checkStrictInventory(cleanserRule, "Step 1: Cleanser"),
      checkStrictInventory(moisturizerRule, "Step 3: Moisturizer"),
      checkStrictInventory(sunscreenRule, "Step 4: Sunscreen")
    ]);

    const selectedConcerns = safeConcerns.slice(0, 2);
    const serumSteps = await Promise.all(
      selectedConcerns.map(async (c, idx) => {
        const rule = CLINICAL_RULES.serums[c] || CLINICAL_RULES.serums.dryness;
        const dbProd = await checkStrictInventory(
          rule,
          idx === 0 ? "Step 2: Primary Serum" : "Step 2B: Secondary Serum"
        );
        return {
          step: idx === 0 ? "Step 2: Primary Serum" : "Step 2B: Secondary Serum",
          concern: c,
          title: dbProd.title,
          usage: rule.simpleTip,
          product: dbProd
        };
      })
    );

    const recommendedSteps = {
      cleanser: {
        step: "Step 1: Cleanser",
        title: cleanserProd.title,
        usage: cleanserRule.simpleTip,
        product: cleanserProd
      },
      serums: serumSteps,
      moisturizer: {
        step: "Step 3: Moisturizer",
        title: moisturizerProd.title,
        usage: moisturizerRule.simpleTip,
        product: moisturizerProd
      },
      sunscreen: {
        step: "Step 4: Sunscreen (AM)",
        title: sunscreenProd.title,
        usage: sunscreenRule.simpleTip,
        product: sunscreenProd
      }
    };

    const weeklySchedule = buildSimpleWeeklySchedule(
      safeType,
      safeConcerns,
      morningTime,
      eveningTime,
      recommendedSteps
    );

    const dermatologistRules = [
      "Layer thinnest to thickest: Wash → Serum → Cream → Sunscreen (Morning only).",
      "Never sleep with makeup or sunscreen on — your pillowcase is not a makeup wipe!",
      "Sunscreen every morning is mandatory, even when Nairobi looks cloudy.",
      "Stay consistent for 28–42 days (one full skin cycle) before judging results."
    ];

    const routinePayload = {
      skinType: safeType,
      concerns: safeConcerns,
      morningTime,
      eveningTime,
      recommendedSteps,
      weeklySchedule,
      dermatologistRules
    };

    const savedTimetable = await Timetable.create({
      name,
      email,
      phone,
      skinType: safeType,
      concerns: safeConcerns,
      morningTime,
      eveningTime,
      generatedRoutine: routinePayload,
      status: 1
    });

    return res.status(201).json({
      success: true,
      timetableId: savedTimetable._id,
      client: { name, email, phone, skinType: safeType, concerns: safeConcerns },
      routine: routinePayload
    });
  } catch (error) {
    console.error("Error creating instant timetable:", error);
    return res.status(500).json({
      success: false,
      message: "Could not generate your skincare timetable. Please try again."
    });
  }
});

// GET all timetables
router.get("/", async (req, res) => {
  try {
    const timetables = await Timetable.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: timetables.length,
      data: timetables
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch timetables." });
  }
});

// UPDATE timetable
router.put("/:id", async (req, res) => {
  try {
    const updated = await Timetable.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update timetable." });
  }
});

// DELETE timetable
router.delete("/:id", async (req, res) => {
  try {
    await Timetable.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: "Timetable deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete timetable." });
  }
});

export default router;