import express from "express";
import Timetable from "../models/timetable.model.js";
import Product from "../models/product.model.js";

const router = express.Router();

// Dynamic clinical skincare rules aligned with Dubois Beauty's 4-step routine & real product catalog
const CLINICAL_RULES = {
  cleansers: {
    dry: {
      recommendedName: "ESTELIN Avocado Deep Cleansing Oil",
      strictTerms: [
        "cleansing oil",
        "avocado deep cleansing",
        "ceramide cleanser",
        "hydrating cleanser",
        "cream cleanser"
      ],
      simpleTip:
        "Massage gently onto dry skin for 45 seconds, add lukewarm water to emulsify into milk, then rinse cleanly."
    },
    oily: {
      recommendedName: "DR.RASHEL Black Soap with Activated Charcoal & Collagen",
      strictTerms: [
        "black soap",
        "activated charcoal",
        "salicylic cleanser",
        "purifying gel cleanser",
        "foaming facial cleanser"
      ],
      simpleTip:
        "Lather in hands first (never rub bar directly on face), massage T-zone for 60 seconds, and rinse with cool water."
    },
    combination: {
      recommendedName: "ESTELIN Avocado Deep Cleansing Oil",
      strictTerms: [
        "cleansing oil",
        "black soap",
        "balancing cleanser",
        "gentle facial cleanser",
        "cleanser"
      ],
      simpleTip:
        "Cleanse T-zone thoroughly while keeping dry cheek areas soft and balanced."
    },
    sensitive: {
      recommendedName: "ESTELIN Avocado Deep Cleansing Oil",
      strictTerms: [
        "cleansing oil",
        "avocado",
        "oat cleanser",
        "sensitive cleanser",
        "soothing cleanser"
      ],
      simpleTip:
        "Use cool or lukewarm water with gentle fingertips only—no harsh scrubbing."
    },
    normal: {
      recommendedName: "ESTELIN Avocado Deep Cleansing Oil",
      strictTerms: [
        "cleansing oil",
        "black soap",
        "nourishing cleanser",
        "daily cleanser",
        "cleanser"
      ],
      simpleTip:
        "Quick 45-second wash morning and night to clear sweat, dust, and sunscreen."
    }
  },

  serums: {
    acne: {
      recommendedName: "ESTELIN Salicylic Acid Pore Refining Serum - 40ml",
      strictTerms: [
        "salicylic acid pore refining",
        "salicylic acid",
        "bha serum",
        "blemish serum",
        "acne serum"
      ],
      simpleTip:
        "Apply 2–3 drops at night on clean, dry skin to unclog pores, reduce blackheads, and calm breakouts."
    },
    darkSpots: {
      recommendedName: "MOOYAM Niacinamide 10% + TXA 4% Dark Spot Correcting Serum",
      strictTerms: [
        "niacinamide 10%",
        "txa",
        "kojic acid",
        "vitamin c 20%",
        "vitamin c",
        "alpha arbutin",
        "niacinamide super serum"
      ],
      simpleTip:
        "Apply 2–3 drops before moisturizer and always pair with SPF 50+ in the morning to fade dark marks."
    },
    aging: {
      recommendedName: "Retinol Serum Anti-Wrinkles Moisturizing Face Serum",
      strictTerms: [
        "retinol serum",
        "vitamin c and retinol",
        "retinol",
        "peptide serum",
        "anti-aging serum"
      ],
      simpleTip:
        "Apply a pea-sized amount at night (3x weekly) on dry skin to boost collagen and smooth fine lines."
    },
    dryness: {
      recommendedName: "DR.RASHEL Hyaluronic Acid Super Serum (3%) - 50ml",
      strictTerms: [
        "hyaluronic acid super serum",
        "hyaluronic acid",
        "ceramide b5",
        "hydration serum"
      ],
      simpleTip:
        "Press 2–3 drops onto slightly damp skin immediately after cleansing, then seal with moisturizer."
    },
    oiliness: {
      recommendedName: "DR.RASHEL Niacinamide Super Serum (5%) - 50ml",
      strictTerms: [
        "niacinamide super serum",
        "niacinamide",
        "salicylic acid",
        "pore refining",
        "oil control"
      ],
      simpleTip:
        "Apply 2–3 drops morning and night to balance excess sebum and visibly tighten pores."
    },
    redness: {
      recommendedName: "DR.RASHEL Ceramide B5 Super Serum 5% - 50ml",
      strictTerms: [
        "ceramide b5",
        "centella",
        "hyaluronic acid",
        "calming serum",
        "barrier serum"
      ],
      simpleTip:
        "Pat gently onto clean skin to calm redness, soothe tightness, and rebuild your moisture barrier."
    }
  },

  // Skin-type fallback serums when user selects only 1 concern so Step 2B fits their skin type
  skinTypeSupportSerums: {
    dry: "dryness",
    oily: "oiliness",
    combination: "darkSpots",
    sensitive: "redness",
    normal: "darkSpots"
  },

  moisturizers: {
    dry: {
      recommendedName: "ESTELIN Ceramide + Centella Repair Cream",
      strictTerms: [
        "ceramide + centella",
        "ceramide",
        "repair cream",
        "aloe vera face cream",
        "moisturizing cream"
      ],
      simpleTip:
        "Smooth generously over face and neck morning and night to repair your barrier and lock in hydration."
    },
    oily: {
      recommendedName: "SADOER Aloe Vera Face Cream Hydrating & Soothing",
      strictTerms: [
        "aloe vera face cream",
        "water-gel",
        "oil-free",
        "ceramide + centella",
        "face cream"
      ],
      simpleTip:
        "Apply a lightweight, even layer—hydrates and calms oily skin without clogging pores."
    },
    combination: {
      recommendedName: "ESTELIN Ceramide + Centella Repair Cream",
      strictTerms: [
        "ceramide + centella",
        "aloe vera face cream",
        "balancing lotion",
        "face cream"
      ],
      simpleTip:
        "Apply lightly on your T-zone and slightly more generously on dry cheeks."
    },
    sensitive: {
      recommendedName: "ESTELIN Ceramide + Centella Repair Cream",
      strictTerms: [
        "ceramide + centella",
        "aloe vera face cream",
        "cica cream",
        "sensitive moisturizer"
      ],
      simpleTip:
        "Pat gently over skin to soothe irritation and shield against dryness."
    },
    normal: {
      recommendedName: "SADOER Aloe Vera Face Cream Hydrating & Soothing",
      strictTerms: [
        "aloe vera face cream",
        "ceramide + centella",
        "alpha arbutin + niacinamide whitening cream",
        "face cream"
      ],
      simpleTip:
        "Smooth upward over face and neck morning and night for soft, balanced skin."
    }
  },

  sunscreens: {
    dry: {
      recommendedName: "DR.RASHEL Vitamin C & Hyaluronic Moisturizing Sunscreen Lotion SPF 50",
      strictTerms: [
        "vitamin c & hyaluronic moisturizing sunscreen",
        "aloe vera soothing & moisturizing sun cream",
        "spf 50",
        "sunscreen"
      ],
      simpleTip:
        "Mandatory final morning step (two-finger rule). Hydrates dry skin with zero white cast."
    },
    oily: {
      recommendedName: "DR RASHEL Aloe Vera Soothing & Moisturizing Sun Cream SPF 50+",
      strictTerms: [
        "aloe vera soothing & moisturizing sun cream",
        "matte sunscreen",
        "spf 50",
        "sunscreen"
      ],
      simpleTip:
        "Mandatory final morning step (two-finger rule). Lightweight, non-greasy daily UV protection."
    },
    sensitive: {
      recommendedName: "DR RASHEL Aloe Vera Soothing & Moisturizing Sun Cream SPF 50+",
      strictTerms: [
        "aloe vera soothing & moisturizing sun cream",
        "mineral sunscreen",
        "spf 50",
        "sunscreen"
      ],
      simpleTip:
        "Final morning step—soothes sensitive skin while preventing UV-triggered redness and dark marks."
    },
    default: {
      recommendedName: "DR.RASHEL Vitamin C & Hyaluronic Moisturizing Sunscreen Lotion SPF 50",
      strictTerms: [
        "vitamin c & hyaluronic moisturizing sunscreen",
        "aloe vera soothing & moisturizing sun cream",
        "spf 50",
        "sunscreen",
        "sun cream"
      ],
      simpleTip:
        "Mandatory final morning step every single day—rain or shine."
    }
  }
};

// Strict database check: matches real products in MongoDB, prefers in-stock items, and avoids duplicates
const checkStrictInventory = async (ruleObj, categoryLabel, excludeIds = []) => {
  try {
    const regexPatterns = ruleObj.strictTerms.map((term) => new RegExp(term, "i"));

    const query = {
      title: { $in: regexPatterns }
    };

    if (excludeIds.length > 0) {
      query._id = { $nin: excludeIds };
    }

    const matches = await Product.find(query).limit(10).lean();

    // Score matches by earlier strictTerm priority so the closest clinical match wins
    const rankMatches = (items) =>
      items.sort((a, b) => {
        const aIdx = ruleObj.strictTerms.findIndex((t) =>
          new RegExp(t, "i").test(a.title || "")
        );
        const bIdx = ruleObj.strictTerms.findIndex((t) =>
          new RegExp(t, "i").test(b.title || "")
        );
        return (aIdx === -1 ? 99 : aIdx) - (bIdx === -1 ? 99 : bIdx);
      });

    const inStockMatches = rankMatches(matches.filter((p) => p.inStock !== false));

    if (inStockMatches.length > 0) {
      const selected = inStockMatches[0];
      return {
        _id: selected._id,
        title: selected.title,
        recommendedSpec: ruleObj.recommendedName,
        price: selected.discountedPrice || selected.originalPrice || selected.price || 0,
        image: Array.isArray(selected.img) ? selected.img[0] : selected.img,
        category: categoryLabel,
        inStock: true
      };
    }

    if (matches.length > 0) {
      const outItem = rankMatches(matches)[0];
      return {
        _id: outItem._id,
        title: outItem.title,
        recommendedSpec: ruleObj.recommendedName,
        price: outItem.discountedPrice || outItem.originalPrice || outItem.price || 0,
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

// Dynamic Monday–Sunday schedule built around the 4 steps (Cleansing -> Serums -> Moisturizing -> Sun Protection)
const buildSimpleWeeklySchedule = (skinType, concerns, morningTime, eveningTime, steps) => {
  const isSensitive = skinType === "sensitive";
  const hasAcne = concerns.includes("acne");
  const hasAging = concerns.includes("aging");

  const cleanser = steps.cleanser.title;
  const primarySerum = steps.serums[0]?.title || "Targeted Treatment Serum";
  const secondarySerum = steps.serums[1]?.title || primarySerum;
  const cream = steps.moisturizer.title;
  const spf = steps.sunscreen.title;

  // Keep night-only actives (Retinol / Glycolic / Salicylic) in PM; use daytime-safe serums in AM
  const isNightOnlySerum = (name = "") => /retinol|glycolic|salicylic/i.test(name);

  const amSerum = !isNightOnlySerum(primarySerum)
    ? primarySerum
    : !isNightOnlySerum(secondarySerum)
    ? secondarySerum
    : "Skip active serum (hydrate & protect)";

  const amRoutine = `1. Cleanse: ${cleanser}  →  2. Serum: ${amSerum}  →  3. Moisturize: ${cream}  →  4. Sun Protection: ${spf}`;

  return [
    {
      day: "Monday",
      focus: "Fresh Week Reset",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: `1. Cleanse: ${cleanser}  →  2. Serum: ${primarySerum}  →  3. Moisturize: ${cream}`
    },
    {
      day: "Tuesday",
      focus: "Hydration & Barrier Care",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: `1. Cleanse: ${cleanser}  →  2. Serum: ${secondarySerum}  →  3. Moisturize: ${cream}`
    },
    {
      day: "Wednesday",
      focus: isSensitive ? "Gentle Calming Care" : "Deep Pore & Texture Care",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: isSensitive
        ? `1. Cleanse: ${cleanser}  →  2. Serum: ${secondarySerum}  →  3. Moisturize: ${cream}`
        : hasAcne
        ? `1. Cleanse: ${cleanser}  →  2. Serum: ${primarySerum} (Focus on breakout zones)  →  3. Moisturize: ${cream}`
        : `1. Cleanse: ${cleanser}  →  2. Serum: ${primarySerum}  →  3. Moisturize: ${cream}`
    },
    {
      day: "Thursday",
      focus: "Targeted Repair",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: `1. Cleanse: ${cleanser}  →  2. Serum: ${hasAging ? primarySerum : secondarySerum}  →  3. Moisturize: ${cream} (or rest actives if skin feels dry)`
    },
    {
      day: "Friday",
      focus: "Moisture Lock & Glow",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: `1. Cleanse: ${cleanser}  →  2. Serum: ${secondarySerum}  →  3. Generous layer of ${cream}`
    },
    {
      day: "Saturday",
      focus: "Weekend Treatment",
      amTime: morningTime,
      am: amRoutine,
      pmTime: eveningTime,
      pm: `1. Cleanse: ${cleanser}  →  2. Serum: ${primarySerum}  →  3. Moisturize: ${cream}`
    },
    {
      day: "Sunday",
      focus: "Skin Recovery Day",
      amTime: morningTime,
      am: `1. Cleanse: ${cleanser}  →  2. Moisturize: ${cream}  →  3. Sun Protection: ${spf}`,
      pmTime: eveningTime,
      pm: `1. Cleanse: ${cleanser}  →  2. Moisturize: ${cream} (Pure barrier recovery night)`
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
    const safeConcerns =
      Array.isArray(concerns) && concerns.length > 0 ? concerns : ["dryness"];

    const cleanserRule = CLINICAL_RULES.cleansers[safeType];
    const moisturizerRule = CLINICAL_RULES.moisturizers[safeType];
    const sunscreenRule =
      CLINICAL_RULES.sunscreens[safeType] || CLINICAL_RULES.sunscreens.default;

    // Match Step 1 (Cleansing), Step 3 (Moisturizing), and Step 4 (Sun Protection)
    const [cleanserProd, moisturizerProd, sunscreenProd] = await Promise.all([
      checkStrictInventory(cleanserRule, "Step 1: Cleansing"),
      checkStrictInventory(moisturizerRule, "Step 3: Moisturizing"),
      checkStrictInventory(sunscreenRule, "Step 4: Sun Protection")
    ]);

    // Match Step 2 (Serums): Primary from 1st concern + Secondary from 2nd concern or skinType support
    const primaryConcern = safeConcerns[0];
    const secondaryConcern =
      safeConcerns[1] ||
      (CLINICAL_RULES.skinTypeSupportSerums[safeType] !== primaryConcern
        ? CLINICAL_RULES.skinTypeSupportSerums[safeType]
        : "dryness");

    const primarySerumRule =
      CLINICAL_RULES.serums[primaryConcern] || CLINICAL_RULES.serums.dryness;
    const primarySerumProd = await checkStrictInventory(
      primarySerumRule,
      "Step 2: Primary Serum"
    );

    const secondarySerumRule =
      CLINICAL_RULES.serums[secondaryConcern] || CLINICAL_RULES.serums.dryness;
    const excludeIds = primarySerumProd._id ? [primarySerumProd._id] : [];
    const secondarySerumProd = await checkStrictInventory(
      secondarySerumRule,
      "Step 2B: Secondary Serum",
      excludeIds
    );

    const serumSteps = [
      {
        step: "Step 2: Primary Serum",
        concern: primaryConcern,
        title: primarySerumProd.title,
        usage: primarySerumRule.simpleTip,
        product: primarySerumProd
      }
    ];

    if (secondarySerumProd && secondarySerumProd.title !== primarySerumProd.title) {
      serumSteps.push({
        step: "Step 2B: Secondary Serum",
        concern: secondaryConcern,
        title: secondarySerumProd.title,
        usage: secondarySerumRule.simpleTip,
        product: secondarySerumProd
      });
    }

    const recommendedSteps = {
      cleanser: {
        step: "Step 1: Cleansing",
        title: cleanserProd.title,
        usage: cleanserRule.simpleTip,
        product: cleanserProd
      },
      serums: serumSteps,
      moisturizer: {
        step: "Step 3: Moisturizing",
        title: moisturizerProd.title,
        usage: moisturizerRule.simpleTip,
        product: moisturizerProd
      },
      sunscreen: {
        step: "Step 4: Sun Protection (AM)",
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
      "Follow the 4-step order thinnest to thickest: 1. Cleansing → 2. Serums → 3. Moisturizing → 4. Sun Protection (Morning only).",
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