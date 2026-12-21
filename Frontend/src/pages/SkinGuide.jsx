import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Search, ShieldCheck, AlertTriangle, Sparkles, ArrowRight } from "lucide-react";

/**
 * 1. YOUR CLOUDINARY IMAGE URLS (1–20)
 * Note: #7 and #8 currently share the same URL (..._6_vuxdok.jpg). Swap #8 when ready.
 */
export const CLOUDINARY_IMAGES = {
  1: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889034/Gemini_Generated_Image_5245ed10c2dcaa1c_se0aki.jpg",
  2: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889118/Gemini_Generated_Image_5245ed10c2dcaa1c_1_dx5ur6.jpg",
  3: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889182/Gemini_Generated_Image_5245ed10c2dcaa1c_2_xb3zad.jpg",
  4: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889231/Gemini_Generated_Image_5245ed10c2dcaa1c_3_rj6rgo.jpg",
  5: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889281/Gemini_Generated_Image_5245ed10c2dcaa1c_4_mleqoa.jpg",
  6: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889327/Gemini_Generated_Image_5245ed10c2dcaa1c_5_e4v84y.jpg",
  7: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889391/Gemini_Generated_Image_5245ed10c2dcaa1c_6_vuxdok.jpg",
  8: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889391/Gemini_Generated_Image_5245ed10c2dcaa1c_6_vuxdok.jpg",
  9: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889478/Gemini_Generated_Image_5245ed10c2dcaa1c_8_a0tffe.jpg",
  10: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889538/Gemini_Generated_Image_5245ed10c2dcaa1c_9_mm9yml.jpg",
  11: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889592/Gemini_Generated_Image_404565bff167199b_poeo24.jpg",
  12: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889645/Gemini_Generated_Image_404565bff167199b_1_ylev0o.jpg",
  13: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889695/Gemini_Generated_Image_404565bff167199b_2_e8ktvt.jpg",
  14: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889754/Gemini_Generated_Image_404565bff167199b_3_la3f4e.jpg",
  15: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889802/Gemini_Generated_Image_404565bff167199b_4_uqp8xa.jpg",
  16: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889875/Gemini_Generated_Image_404565bff167199b_5_xcefdp.jpg",
  17: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889929/Gemini_Generated_Image_404565bff167199b_6_pyrlzn.jpg",
  18: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797889973/Gemini_Generated_Image_404565bff167199b_7_otgggi.jpg",
  19: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797890017/Gemini_Generated_Image_404565bff167199b_8_jn9hv6.jpg",
  20: "https://res.cloudinary.com/dap91fhxh/image/upload/v1797890059/Gemini_Generated_Image_404565bff167199b_9_whb2wo.jpg",
};

const CATEGORIES = [
  "All Conditions",
  "Dark Spots & Tone",
  "Acne, Bumps & Pores",
  "Dryness & Barrier Repair",
  "Texture & Aging",
  "See a Dermatologist",
];

export const SKIN_CONDITIONS = [
  {
    id: 1,
    slug: "post-inflammatory-hyperpigmentation",
    name: "Post-Inflammatory Hyperpigmentation (PIH / Dark Spots)",
    category: "Dark Spots & Tone",
    needsDerm: false,
    shortSummary: "Flat dark brown or black marks left behind after pimples, scratches, or irritation heal.",
    whatItLooksLike:
      "Smooth, flat irregular spots ranging from medium brown to deep espresso or dark grey-black. Very common on melanin-rich skin after breakouts.",
    triggers: [
      "Popping or squeezing pimples",
      "Harsh scrubs, lemon juice, or bleaching soaps",
      "Skipping daily SPF 50+ under strong Kenyan midday UV",
    ],
    safeIngredients: ["Niacinamide (4–5%)", "Tranexamic Acid (TXA)", "Alpha Arbutin", "Vitamin C", "SPF 50+"],
    avoidIngredients: ["Lemon/DIY acids", "Unprescribed hydroquinone", "Coarse walnut scrubs"],
    routine: {
      cleanser: "Gentle hydrating gel cleanser (pH balanced)",
      serum: "Niacinamide or Alpha Arbutin brightening serum",
      moisturizer: "Lightweight ceramide barrier cream",
      spf: "Broad-spectrum invisible SPF 50+ every morning",
    },
  },
  {
    id: 2,
    slug: "melasma",
    name: "Melasma",
    category: "Dark Spots & Tone",
    needsDerm: false,
    shortSummary: "Symmetrical patchy brown discoloration across both cheeks, forehead, or upper lip.",
    whatItLooksLike:
      "Larger, mirror-image patches of dark brown or greyish-brown pigment across the cheekbones, nose bridge, forehead, or upper lip.",
    triggers: [
      "Hormonal changes (pregnancy, birth control)",
      "Direct sunlight and heat",
      "Over-exfoliating with strong home peels",
    ],
    safeIngredients: ["Tranexamic Acid", "Azelaic Acid", "Niacinamide", "SPF 50+"],
    avoidIngredients: ["Strong chemical peels at home", "Unregulated whitening creams", "Unprotected sun"],
    routine: {
      cleanser: "Gentle non-foaming milk or gel cleanser",
      serum: "Tranexamic Acid + Niacinamide pigment serum",
      moisturizer: "Soothing barrier repair moisturizer",
      spf: "SPF 50+ reapplied every 2–3 hours outdoors",
    },
  },
  {
    id: 3,
    slug: "active-acne-vulgaris",
    name: "Active Acne Vulgaris",
    category: "Acne, Bumps & Pores",
    needsDerm: false,
    shortSummary: "Whiteheads, blackheads, and inflamed pimples that can leave dark spots behind.",
    whatItLooksLike:
      "Raised bumps with white/yellow centers (pustules), tender dark plum-brown bumps (papules), and clogged pores across cheeks, forehead, or chin.",
    triggers: [
      "Sweat, dust, and excess oil clogging pores",
      "Heavy hair oils or edge control on pillowcases",
      "Over-washing which triggers rebound oiliness",
    ],
    safeIngredients: ["Salicylic Acid (BHA)", "Niacinamide", "Tea Tree", "Hydrocolloid Pimple Patches"],
    avoidIngredients: ["Picking or popping", "Thick coconut oil on the face", "Harsh alcohol toners"],
    routine: {
      cleanser: "Gentle foaming or low-strength salicylic cleanser",
      serum: "Niacinamide serum (AM) / BHA spot care (PM)",
      moisturizer: "Oil-free non-comedogenic gel moisturizer",
      spf: "Non-greasy invisible SPF 50+ gel",
    },
  },
  {
    id: 4,
    slug: "closed-comedones",
    name: "Closed Comedones (Tiny Bumps)",
    category: "Acne, Bumps & Pores",
    needsDerm: false,
    shortSummary: "Small, skin-colored bumps trapped under the surface causing bumpy forehead texture.",
    whatItLooksLike:
      "Clusters of tiny flesh-colored bumps with no white head, most visible on the forehead and chin under side lighting.",
    triggers: [
      "Heavy makeup or SPF not washed off thoroughly",
      "Hair grease and pomades migrating onto the forehead",
      "Rich, heavy creams on oily skin",
    ],
    safeIngredients: ["Salicylic Acid (BHA)", "Niacinamide", "Gentle Retinol (PM)"],
    avoidIngredients: ["Petroleum jelly on acne-prone zones", "Thick body lotions on the face"],
    routine: {
      cleanser: "Gentle gel cleanser (double cleanse at night)",
      serum: "Salicylic Acid toner/serum 2–3x weekly",
      moisturizer: "Lightweight hyaluronic acid gel cream",
      spf: "Invisible fluid SPF 50+",
    },
  },
  {
    id: 5,
    slug: "oily-t-zone-enlarged-pores",
    name: "Oily T-Zone & Enlarged Pores",
    category: "Acne, Bumps & Pores",
    needsDerm: false,
    shortSummary: "Midday shine across the forehead, nose, and chin with visibly open pores.",
    whatItLooksLike:
      "Excess oil sheen across the center of the face and round, visible pores on the nose and inner cheeks.",
    triggers: [
      "Warm daytime weather and humidity",
      "Harsh bar soaps stripping the skin",
      "Skipping moisturizer completely",
    ],
    safeIngredients: ["Niacinamide", "Salicylic Acid", "Zinc PCA", "Hyaluronic Acid"],
    avoidIngredients: ["Antiseptic/dish soaps on face", "Heavy silicone-loaded primers"],
    routine: {
      cleanser: "Balanced foaming cleanser (AM & PM)",
      serum: "Niacinamide + Zinc pore-refining serum",
      moisturizer: "Oil-free water-gel moisturizer",
      spf: "Matte-finish invisible SPF 50+ or sunscreen stick",
    },
  },
  {
    id: 6,
    slug: "compromised-ashy-barrier",
    name: "Compromised / Ashy Skin Barrier",
    category: "Dryness & Barrier Repair",
    needsDerm: false,
    shortSummary: "Tight, dull, flaking skin that looks greyish or ashy and stings with products.",
    whatItLooksLike:
      "Dry, flaky patches around the mouth, nose, or cheeks with a dull grey cast on melanin-rich skin.",
    triggers: [
      "Over-using acids, retinoids, or strong bleaching soaps",
      "Hot showers and dry, windy weather",
      "Hard water stripping natural skin lipids",
    ],
    safeIngredients: ["5X Ceramides", "Hyaluronic Acid", "Vitamin B5 (Panthenol)", "Colloidal Oatmeal"],
    avoidIngredients: ["Retinol temporarily", "AHA/BHA exfoliants", "Fragranced toners"],
    routine: {
      cleanser: "Ultra-gentle hydrating cleanser (lukewarm water)",
      serum: "Hyaluronic Acid + B5 serum on damp skin",
      moisturizer: "Rich ceramide barrier repair cream",
      spf: "Hydrating invisible SPF 50+",
    },
  },
  {
    id: 7,
    slug: "sensitive-irritated-skin",
    name: "Sensitive / Irritated Skin",
    category: "Dryness & Barrier Repair",
    needsDerm: false,
    shortSummary: "Easily reactive skin showing subtle dark plum/brown patches, itching, or warmth.",
    whatItLooksLike:
      "On darker skin, irritation appears as dusky plum or reddish-brown patches accompanied by tightness, itching, or stinging.",
    triggers: [
      "Strong synthetic perfumes and essential oils",
      "Switching too many products at once",
      "Extreme sun or wind exposure",
    ],
    safeIngredients: ["Centella Asiatica (Cica)", "Ceramides", "Aloe Vera", "Panthenol"],
    avoidIngredients: ["High-strength Vitamin C", "Perfumed skincare", "Harsh scrubs"],
    routine: {
      cleanser: "Fragrance-free gentle gel or cream cleanser",
      serum: "Soothing Centella or B5 calming serum",
      moisturizer: "Simple ceramide barrier lotion",
      spf: "Gentle hydrating SPF 50+",
    },
  },
  {
    id: 8,
    slug: "fine-lines-loss-of-firmness",
    name: "Fine Lines & Loss of Firmness",
    category: "Texture & Aging",
    needsDerm: false,
    shortSummary: "Early smile lines, under-eye creases, and gradual softening of elasticity.",
    whatItLooksLike:
      "Thin creases around the eyes and smile lines that remain faintly visible at rest, often paired with dryness.",
    triggers: [
      "Cumulative UV exposure over years",
      "Chronic dehydration and lack of sleep",
      "Natural collagen decline from the late 20s",
    ],
    safeIngredients: ["Gentle Retinol (PM)", "Peptides", "Collagen", "Hyaluronic Acid", "SPF 50+"],
    avoidIngredients: ["Skipping sunscreen", "Aggressive tugging around the eyes"],
    routine: {
      cleanser: "Hydrating cream or gel cleanser",
      serum: "Peptide/HA serum (AM) / Gentle Retinol (PM)",
      moisturizer: "Nourishing ceramide or peptide cream",
      spf: "Broad-spectrum SPF 50+ daily",
    },
  },
  {
    id: 9,
    slug: "ingrown-hairs-pfb",
    name: "Ingrown Hairs / Pseudofolliculitis Barbae",
    category: "Acne, Bumps & Pores",
    needsDerm: false,
    shortSummary: "Curved hairs curling back into the skin causing razor bumps and dark marks.",
    whatItLooksLike:
      "Firm, dark bumps clustered along the jawline, beard area, chin, or neck—often leaving PIH spots after healing.",
    triggers: ["Close shaving against the grain", "Dull razor blades", "Dry shaving"],
    safeIngredients: ["Salicylic Acid", "Niacinamide", "Aloe Vera", "Gentle Retinol"],
    avoidIngredients: ["Multi-blade close shavers", "Tweezing deeply trapped hairs"],
    routine: {
      cleanser: "Warm water + gentle soothing gel cleanser",
      serum: "Mild BHA/Niacinamide soothing serum post-shave",
      moisturizer: "Lightweight non-clogging lotion",
      spf: "Invisible SPF 50+",
    },
  },
  {
    id: 10,
    slug: "seborrheic-dermatitis",
    name: "Seborrheic Dermatitis",
    category: "Dryness & Barrier Repair",
    needsDerm: false,
    shortSummary: "Flaky, slightly greasy scales around the sides of the nose, eyebrows, and hairline.",
    whatItLooksLike:
      "Yellowish-white or greyish flaking patches around the nostrils, eyebrows, and hairline.",
    triggers: ["Stress and fatigue", "Cool/dry weather shifts", "Overgrowth of natural skin yeast"],
    safeIngredients: ["Niacinamide", "Zinc Pyrithione (short contact)", "Lightweight Aloe/Squalane"],
    avoidIngredients: ["Heavy olive/coconut oil on flakes", "Scraping off scales forcefully"],
    routine: {
      cleanser: "Gentle pH-balanced cleanser",
      serum: "Calming Niacinamide serum",
      moisturizer: "Oil-free barrier repair gel-cream",
      spf: "Lightweight invisible SPF 50+",
    },
  },
  {
    id: 11,
    slug: "fungal-folliculitis",
    name: "Fungal Folliculitis",
    category: "Acne, Bumps & Pores",
    needsDerm: false,
    shortSummary: "Uniform, itchy tiny bumps on the forehead or hairline that resist acne creams.",
    whatItLooksLike:
      "Clusters of small, nearly identical bumps that itch slightly—especially after sweating—and lack blackheads.",
    triggers: ["Sweat trapped under hats/wigs", "Heavy oils on the forehead", "Humid workouts"],
    safeIngredients: ["Niacinamide", "Salicylic Acid", "Aloe Vera", "Tea Tree"],
    avoidIngredients: ["Thick coconut/shea oils on forehead", "Heavy overnight sleeping masks"],
    routine: {
      cleanser: "Gentle gel cleanser after sweating",
      serum: "Oil-free Niacinamide serum",
      moisturizer: "Water-light gel moisturizer",
      spf: "Oil-free fluid SPF 50+",
    },
  },
  {
    id: 12,
    slug: "periorbital-hyperpigmentation",
    name: "Periorbital Hyperpigmentation (Dark Circles)",
    category: "Dark Spots & Tone",
    needsDerm: false,
    shortSummary: "Dark brown or shadowed discoloration under and around the eyes.",
    whatItLooksLike:
      "Deepened brown tone or tired-looking shadows beneath the lower eyelids.",
    triggers: ["Rubbing itchy eyes", "Lack of sleep", "Genetics and UV exposure"],
    safeIngredients: ["Caffeine", "Niacinamide", "Peptides", "Gentle Vitamin C"],
    avoidIngredients: ["Harsh eye rubbing", "Strong retinoids directly on eyelids"],
    routine: {
      cleanser: "Gentle cleanser (pat dry softly)",
      serum: "Hydrating peptide or Niacinamide eye serum",
      moisturizer: "Gentle ceramide eye/face cream",
      spf: "Daily SPF 50+ plus sunglasses outdoors",
    },
  },
  {
    id: 13,
    slug: "hormonal-jawline-acne",
    name: "Hormonal Jawline Acne",
    category: "Acne, Bumps & Pores",
    needsDerm: false,
    shortSummary: "Deep, tender breakouts flaring along the lower cheeks, chin, and jawline.",
    whatItLooksLike:
      "Recurring deep bumps along the U-zone that often peak around menstrual cycles and leave dark marks.",
    triggers: ["Monthly hormonal shifts", "Stress", "Poor sleep"],
    safeIngredients: ["Salicylic Acid", "Niacinamide", "Azelaic Acid", "Hydrocolloid Patches"],
    avoidIngredients: ["Squeezing deep bumps", "Over-drying with alcohol"],
    routine: {
      cleanser: "Gentle salicylic or foaming cleanser",
      serum: "Niacinamide + Azelaic Acid serum",
      moisturizer: "Oil-free calming barrier moisturizer",
      spf: "Invisible SPF 50+",
    },
  },
  {
    id: 14,
    slug: "atrophic-acne-scarring",
    name: "Atrophic Acne Scarring",
    category: "Texture & Aging",
    needsDerm: false,
    shortSummary: "Indented or pitted scars left behind after deep inflammatory acne.",
    whatItLooksLike:
      "Small rolling depressions or shallow pits on the cheeks where collagen was lost during healing.",
    triggers: ["Deep untreated acne", "Picking or popping inflamed cysts"],
    safeIngredients: ["Retinol", "Peptides", "Niacinamide", "SPF 50+"],
    avoidIngredients: ["Unsafe home dermarolling", "Abrasive scrubs"],
    routine: {
      cleanser: "Gentle hydrating cleanser",
      serum: "Peptide serum (AM) / Gentle Retinol (PM)",
      moisturizer: "Ceramide moisturizer",
      spf: "SPF 50+ daily",
    },
  },
  {
    id: 15,
    slug: "keloids-hypertrophic-scars",
    name: "Keloids & Hypertrophic Scars",
    category: "See a Dermatologist",
    needsDerm: true,
    shortSummary: "Raised, firm, thickened scar tissue extending beyond the original wound.",
    whatItLooksLike:
      "Smooth, rubbery, raised dark brown or shiny bumps along the jawline, ears, chest, or upper back.",
    triggers: ["Piercings, deep cuts, or severe acne cysts", "Genetic tendency in melanin-rich skin"],
    safeIngredients: ["Silicone scar sheets/gels", "Gentle hydration & SPF"],
    avoidIngredients: ["Scrubbing, cutting, or DIY acids on raised scars"],
    routine: {
      cleanser: "Gentle mild cleanser",
      serum: "Consult a licensed dermatologist for clinical care",
      moisturizer: "Simple fragrance-free moisturizer",
      spf: "Daily SPF 50+ to protect scar tissue",
    },
  },
  {
    id: 16,
    slug: "perioral-dermatitis",
    name: "Perioral Dermatitis",
    category: "Dryness & Barrier Repair",
    needsDerm: false,
    shortSummary: "Clusters of tiny itchy or burning bumps around the mouth, chin, and nostrils.",
    whatItLooksLike:
      "Small clustered bumps around the mouth that often spare the thin border right next to the lips.",
    triggers: ["Heavy occlusive creams", "Topical steroid creams on the face", "Toothpaste residue"],
    safeIngredients: ["Minimal gentle cleanser", "Zinc/Panthenol soothing care"],
    avoidIngredients: ["Over-the-counter steroid creams", "Heavy oils & fragranced lip balms"],
    routine: {
      cleanser: "Ultra-mild fragrance-free cleanser",
      serum: "Pause strong actives temporarily",
      moisturizer: "Light soothing gel-cream",
      spf: "Gentle lightweight SPF 50+",
    },
  },
  {
    id: 17,
    slug: "milia",
    name: "Milia",
    category: "Acne, Bumps & Pores",
    needsDerm: false,
    shortSummary: "Tiny, firm pearly-white bumps trapped beneath the skin, often under the eyes.",
    whatItLooksLike:
      "Small, hard white or yellowish dots that do not pop like pimples and sit under the skin surface.",
    triggers: ["Very heavy eye creams", "Sun damage slowing cell turnover"],
    safeIngredients: ["Gentle Retinol (avoiding lash line)", "Mild PHA/BHA", "SPF 50+"],
    avoidIngredients: ["Squeezing or digging with needles at home"],
    routine: {
      cleanser: "Gentle non-greasy cleanser",
      serum: "Lightweight hydrating serum",
      moisturizer: "Light gel moisturizer around eyes",
      spf: "Daily SPF 50+",
    },
  },
  {
    id: 18,
    slug: "contact-dermatitis",
    name: "Contact Dermatitis",
    category: "See a Dermatologist",
    needsDerm: true,
    shortSummary: "Sudden itchy, swollen, or dark-rash reaction after touching a trigger product.",
    whatItLooksLike:
      "Sudden dark brown/plum rash, tiny blisters, or itchy dry swelling right where a product touched the skin.",
    triggers: ["Harsh new skincare, dyes, fragrances, or hair products"],
    safeIngredients: ["Cool compresses", "Plain bland ceramide balm"],
    avoidIngredients: ["All actives, acids, scrubs, and perfumes until healed"],
    routine: {
      cleanser: "Plain lukewarm water or ultra-gentle wash",
      serum: "Stop all serums until flare calms",
      moisturizer: "Simple fragrance-free barrier cream",
      spf: "Gentle SPF 50+ once calmed",
    },
  },
  {
    id: 19,
    slug: "keratosis-pilaris",
    name: "Keratosis Pilaris",
    category: "Texture & Aging",
    needsDerm: false,
    shortSummary: "Rough, sandpaper-like small bumps caused by keratin plugging hair follicles.",
    whatItLooksLike:
      "Tiny dry bumps that feel rough like goosebumps on the outer cheeks, upper arms, or thighs.",
    triggers: ["Dry weather", "Harsh dry brushing or rough sponges"],
    safeIngredients: ["Urea (5–10%)", "Gentle Lactic Acid", "Ceramides"],
    avoidIngredients: ["Hard scrubbing brushes that worsen dark spots"],
    routine: {
      cleanser: "Hydrating gentle wash",
      serum: "Mild lactic acid lotion 2–3x weekly",
      moisturizer: "Rich ceramide cream after showering",
      spf: "Daily SPF 50+ on exposed areas",
    },
  },
  {
    id: 20,
    slug: "exogenous-ochronosis",
    name: "Exogenous Ochronosis",
    category: "See a Dermatologist",
    needsDerm: true,
    shortSummary: "Blue-black or sooty grey-brown discoloration from prolonged bleaching creams.",
    whatItLooksLike:
      "Velvety, pebbled, blue-black or slate-grey patches over the cheekbones and temples.",
    triggers: ["Long-term unsupervised hydroquinone or unregulated skin-lightening creams"],
    safeIngredients: ["Immediate stop to bleaching creams", "Gentle barrier care", "SPF 50+"],
    avoidIngredients: ["Hydroquinone", "All unprescribed whitening creams", "Harsh peels"],
    routine: {
      cleanser: "Ultra-gentle hydrating cleanser",
      serum: "Pause brightening actives — see a licensed dermatologist",
      moisturizer: "Plain ceramide barrier cream",
      spf: "Strict daily broad-spectrum SPF 50+",
    },
  },
];

export default function SkinGuide() {
  const [selectedCategory, setSelectedCategory] = useState("All Conditions");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConditions = useMemo(() => {
    return SKIN_CONDITIONS.filter((item) => {
      const matchesCategory =
        selectedCategory === "All Conditions" || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.shortSummary.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#fcfbf7] text-[#1a201c]">
      {/* Hero Header — extra top padding clears the fixed navbar */}
      <section className="bg-[#113821] text-white pt-28 md:pt-32 pb-14 px-5 border-b-4 border-[#d4af37]">
        <div className="max-w-7xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#d4af37] mb-3">
          </span>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4 leading-tight">
            The Dubois Beauty Melanin Skin Guide
          </h1>
          <p className="max-w-2xl mx-auto text-sm md:text-base text-emerald-100/90 leading-relaxed">
            Explore the 20 most common skin conditions seen on melanin-rich skin in Kenya.
            Click any card to view what it looks like, common triggers, safe ingredients,
            and your matched 4-step routine.
          </p>

          {/* Search Input */}
          <div className="max-w-xl mx-auto mt-8 relative">
            <Search className="w-5 h-5 text-[#113821]/60 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dark spots, tiny bumps, oily T-zone, melasma..."
              className="w-full pl-12 pr-4 py-3.5 rounded-full bg-[#fcfbf7] text-[#113821] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#d4af37] shadow-lg text-sm"
            />
          </div>
        </div>
      </section>

      {/* Cosmetic Disclaimer */}
      <div className="max-w-7xl mx-auto px-5 mt-8">
        <div className="bg-[#f9f3df] border border-[#d4af37] rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-3 text-sm text-[#113821]">
          <AlertTriangle className="w-5 h-5 text-[#9a7b16] shrink-0 mt-0.5 sm:mt-0" />
          <p>
            <strong>Cosmetic Education Notice:</strong> This guide is for skincare
            education and routine matching on melanin-rich skin. Conditions marked{" "}
            <strong>“See Derm”</strong> should be evaluated by a licensed dermatologist
            before starting active products.
          </p>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="max-w-7xl mx-auto px-5 mt-6">
        <div className="flex flex-wrap gap-2 justify-center">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-xs md:text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-[#113821] text-[#d4af37] shadow-md border border-[#113821]"
                    : "bg-white text-[#113821] border border-[#113821]/20 hover:border-[#d4af37]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Larger Cards Grid — 3 per row on desktop */}
      <main className="max-w-7xl mx-auto px-5 py-10">
        {filteredConditions.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            No conditions matched “{searchQuery}”. Try clearing your search.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredConditions.map((condition) => (
              <article
                key={condition.id}
                className="bg-white rounded-3xl overflow-hidden border border-[#113821]/10 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
              >
                {/* Larger Clickable Image -> Detail Page */}
                <Link
                  to={`/skin-guide/${condition.slug}`}
                  className="relative block aspect-[4/3] overflow-hidden bg-[#eae7dc]"
                >
                  <img
                    src={CLOUDINARY_IMAGES[condition.id]}
                    alt={condition.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <span className="absolute top-4 left-4 bg-[#113821]/90 text-[#d4af37] text-xs font-bold px-3 py-1 rounded-full">
                    #{String(condition.id).padStart(2, "0")}
                  </span>
                  <span
                    className={`absolute top-4 right-4 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 ${
                      condition.needsDerm
                        ? "bg-amber-100 text-amber-900 border border-amber-300"
                        : "bg-emerald-50 text-[#113821] border border-[#113821]/20"
                    }`}
                  >
                    {condition.needsDerm ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    )}
                    {condition.needsDerm ? "See Derm" : "At-Home Safe"}
                  </span>
                </Link>

                {/* Bigger Card Body */}
                <div className="p-6 flex-1 flex flex-col">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9a7b16]">
                    {condition.category}
                  </span>
                  <Link to={`/skin-guide/${condition.slug}`}>
                    <h2 className="text-xl font-bold text-[#113821] mt-1.5 group-hover:text-[#1f5c38] transition-colors leading-snug">
                      {condition.name}
                    </h2>
                  </Link>
                  <p className="text-sm text-gray-600 mt-2.5 leading-relaxed flex-1">
                    {condition.shortSummary}
                  </p>

                  {/* View Full Details Link */}
                  <Link
                    to={`/skin-guide/${condition.slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#113821] hover:text-[#9a7b16] transition-colors"
                  >
                    Read Full Guide <ArrowRight className="w-4 h-4" />
                  </Link>

                  {/* Larger Direct Action Buttons inside Card */}
                  <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-2.5">
                    <Link
                      to="/skincare-timetable"
                      className="w-full text-center py-2.5 px-4 rounded-full bg-[#d4af37] text-[#113821] font-bold text-sm hover:brightness-105 transition"
                    >
                      Build 4-Step Routine
                    </Link>
                    <Link
                      to="/clinic"
                      className="w-full text-center py-2.5 px-4 rounded-full bg-[#113821] text-white font-semibold text-sm hover:bg-[#1f5c38] transition"
                    >
                      Ask Our Skin Coach
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Bottom 4-Step Method & Conversion Banner */}
      <section className="bg-[#113821] text-white py-14 px-5 mt-8">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-[#d4af37] mb-3">
            The 4-Step Melanin-Safe Method
          </h2>
          <p className="text-sm text-emerald-100/85 mb-8 max-w-xl mx-auto">
            Every Dubois Beauty routine protects your skin barrier first before targeting
            spots, bumps, or texture.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 text-left">
            {[
              ["01", "Gentle Cleanse", "pH-balanced wash without stripping lipids."],
              ["02", "Targeted Serum", "Focused actives like Niacinamide, TXA, or BHA."],
              ["03", "Barrier Moisturize", "Ceramides and hydration to stop ashiness."],
              ["04", "Daily SPF 50+", "Invisible protection to prevent dark marks."],
            ].map(([num, title, desc]) => (
              <div key={num} className="bg-white/10 rounded-2xl p-4 border border-[#d4af37]/30">
                <span className="text-[#d4af37] font-bold text-sm">{num}</span>
                <h3 className="font-bold mt-1">{title}</h3>
                <p className="text-xs text-emerald-100/80 mt-1">{desc}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/skincare-timetable"
              className="px-7 py-3.5 rounded-full bg-[#d4af37] text-[#113821] font-bold text-sm hover:brightness-105 transition"
            >
              Build Free 7-Day Timetable
            </Link>
            <Link
              to="/clinic"
              className="px-7 py-3.5 rounded-full bg-transparent border-2 border-[#d4af37] text-[#d4af37] font-bold text-sm hover:bg-[#d4af37]/10 transition"
            >
              Book KES 350 Skin Photo Review
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}