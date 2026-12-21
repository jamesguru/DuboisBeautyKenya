import React, { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  Sparkles,
  Clock,
  Sun,
  Moon,
  Stethoscope,
} from "lucide-react";
import { CLOUDINARY_IMAGES, SKIN_CONDITIONS } from "./SkinGuide";

/**
 * Extra clinical & routine metadata keyed by condition ID so your SkinGuide.jsx
 * stays clean while every detail page displays rich, structured tables.
 */
const EXTRA_DETAILS = {
  1: {
    timeline: "6–12 weeks for noticeable fading",
    severity: "Mild to Moderate (Cosmetic)",
    primaryGoal: "Calm inflammation & block excess melanin transfer",
    checkIn: "Every 4 weeks with daylight progress photos",
    dermatologistFlags: [
      "Marks continue darkening despite strict daily SPF 50+",
      "Patches become raised, itchy, or spread rapidly",
      "No improvement after 12 weeks of gentle brightening",
    ],
  },
  2: {
    timeline: "8–16 weeks (ongoing sun management)",
    severity: "Moderate (Chronic Pigment)",
    primaryGoal: "Suppress pigment triggers & shield from UV + visible heat",
    checkIn: "Every 4–6 weeks",
    dermatologistFlags: [
      "Pigment turns slate-grey or blue-black (possible ochronosis)",
      "Sudden flare following new medication or hormonal shift",
      "No fading after 12 weeks of consistent TXA/Azelaic care",
    ],
  },
  3: {
    timeline: "4–8 weeks to calm active breakouts",
    severity: "Mild to Moderate",
    primaryGoal: "Unclog pores, control oil & stop new dark marks forming",
    checkIn: "Every 2–4 weeks",
    dermatologistFlags: [
      "Deep, painful cysts or nodules leaving pitted scars",
      "Breakouts spreading to chest, back, or neck",
      "No improvement after 8–10 weeks of gentle BHA + Niacinamide",
    ],
  },
  4: {
    timeline: "4–8 weeks to smooth forehead texture",
    severity: "Mild",
    primaryGoal: "Clear trapped dead skin cells without stripping the barrier",
    checkIn: "Every 4 weeks",
    dermatologistFlags: [
      "Bumps become intensely itchy after sweating (check fungal folliculitis)",
      "Bumps turn deep, swollen, and painful",
    ],
  },
  5: {
    timeline: "2–4 weeks for balanced midday shine",
    severity: "Mild (Skin Type Trait)",
    primaryGoal: "Regulate excess sebum while keeping skin hydrated",
    checkIn: "Monthly",
    dermatologistFlags: [
      "Sudden extreme oiliness paired with irregular periods or hair growth",
      "Persistent redness/scaling around the nose folds",
    ],
  },
  6: {
    timeline: "2–4 weeks of strict barrier recovery",
    severity: "Mild to Moderate (Barrier Stress)",
    primaryGoal: "Rebuild skin lipids, stop ashiness & eliminate stinging",
    checkIn: "Weekly until stinging stops",
    dermatologistFlags: [
      "Cracking, oozing, or bleeding fissures around mouth or eyes",
      "Severe burning even with plain water or bland balm",
    ],
  },
  7: {
    timeline: "2–6 weeks to reduce reactivity",
    severity: "Mild to Moderate",
    primaryGoal: "Soothe nerve endings & strengthen outer barrier",
    checkIn: "Every 2 weeks",
    dermatologistFlags: [
      "Swelling of eyelids or lips after using a product",
      "Persistent itchy rash lasting more than 2 weeks",
    ],
  },
  8: {
    timeline: "8–16 weeks for smoother firmness",
    severity: "Natural Aging (Cosmetic)",
    primaryGoal: "Boost collagen support & protect elastin from UV breakdown",
    checkIn: "Every 6–8 weeks",
    dermatologistFlags: [
      "New, asymmetrical dark growths or sores that don't heal",
      "Sudden severe skin laxity or redness",
    ],
  },
  9: {
    timeline: "4–8 weeks with proper shaving habits",
    severity: "Mild to Moderate",
    primaryGoal: "Release trapped hairs & fade post-bump dark spots",
    checkIn: "Every 4 weeks",
    dermatologistFlags: [
      "Bumps becoming hard, firm, and raised into keloids",
      "Pus-filled infected follicles with spreading warmth",
    ],
  },
  10: {
    timeline: "2–4 weeks to control flaking",
    severity: "Mild to Moderate (Chronic/Recurring)",
    primaryGoal: "Balance scalp/skin yeast & gently lift scales",
    checkIn: "Every 2–4 weeks during flares",
    dermatologistFlags: [
      "Thick yellow crusts or weeping patches",
      "Spreading beyond eyebrows, nose folds, and hairline",
    ],
  },
  11: {
    timeline: "2–6 weeks once heavy oils are stopped",
    severity: "Mild to Moderate",
    primaryGoal: "Switch to yeast-safe, oil-free hydration",
    checkIn: "Every 2 weeks",
    dermatologistFlags: [
      "No improvement after pausing heavy oils and using gentle washes",
      "Intense itching spreading to chest, shoulders, or back",
    ],
  },
  12: {
    timeline: "6–12 weeks for brighter under-eye tone",
    severity: "Mild (Often Genetic/Lifestyle)",
    primaryGoal: "Hydrate thin eye skin, reduce rubbing & brighten pigment",
    checkIn: "Every 6 weeks",
    dermatologistFlags: [
      "Sudden swelling or bruising under one eye only",
      "Persistent itchy, scaly eyelids (possible eczema/allergy)",
    ],
  },
  13: {
    timeline: "6–12 weeks (cycle-aware tracking)",
    severity: "Moderate",
    primaryGoal: "Calm lower-face inflammation & prevent jawline PIH",
    checkIn: "Every 4 weeks",
    dermatologistFlags: [
      "Deep monthly cysts leaving scars or nodules",
      "Accompanying irregular cycles, sudden weight shift, or excess facial hair",
    ],
  },
  14: {
    timeline: "12–24 weeks (gradual surface smoothing)",
    severity: "Moderate (Structural Texture)",
    primaryGoal: "Stimulate gentle collagen renewal & even surrounding tone",
    checkIn: "Every 8 weeks",
    dermatologistFlags: [
      "Deep ice-pick or rolling scars requiring in-clinic microneedling/laser",
      "History of keloid scarring before attempting any cosmetic procedure",
    ],
  },
  15: {
    timeline: "Medical evaluation required",
    severity: "Clinical (See Dermatologist)",
    primaryGoal: "Prevent further trauma & seek targeted clinical treatment",
    checkIn: "As directed by a dermatologist",
    dermatologistFlags: [
      "Scar continues growing beyond original cut or piercing",
      "Pain, tightness, or persistent itching inside the raised tissue",
      "Avoid all home cutting, scrubs, or strong acids on keloids",
    ],
  },
  16: {
    timeline: "4–8 weeks with minimalist reset",
    severity: "Mild to Moderate",
    primaryGoal: "Remove triggers & calm perioral bumps without steroids",
    checkIn: "Every 2 weeks",
    dermatologistFlags: [
      "Spreading close to the eyes",
      "Worsening after stopping over-the-counter steroid creams",
    ],
  },
  17: {
    timeline: "6–12 weeks for gradual cell turnover",
    severity: "Mild (Cosmetic)",
    primaryGoal: "Lighten eye-area creams & support gentle exfoliation",
    checkIn: "Every 6 weeks",
    dermatologistFlags: [
      "Large clusters right on the lash line (requires sterile extraction)",
      "Bumps changing color, bleeding, or growing quickly",
    ],
  },
  18: {
    timeline: "Medical evaluation recommended if severe",
    severity: "Acute Flare (See Dermatologist)",
    primaryGoal: "Eliminate trigger product immediately & protect barrier",
    checkIn: "Within 48–72 hours if swelling worsens",
    dermatologistFlags: [
      "Facial, lip, or throat swelling (seek urgent care immediately)",
      "Blistering, oozing, fever, or spreading warmth",
    ],
  },
  19: {
    timeline: "6–10 weeks for smoother texture",
    severity: "Mild (Chronic Texture)",
    primaryGoal: "Soften keratin plugs with gentle urea/lactic hydration",
    checkIn: "Every 4 weeks",
    dermatologistFlags: [
      "Bumps become inflamed, painful, or infected",
      "Severe dryness with cracking or dark hyperpigmented patches",
    ],
  },
  20: {
    timeline: "Medical evaluation required",
    severity: "Clinical (See Dermatologist)",
    primaryGoal: "Stop all bleaching agents immediately & protect with SPF 50+",
    checkIn: "As directed by a dermatologist",
    dermatologistFlags: [
      "Blue-black or slate-grey velvety patches over cheekbones",
      "Skin darkening further despite using lightening creams",
      "Stop all hydroquinone/unregulated bleaching creams immediately",
    ],
  },
};

export default function ConditionDetail() {
  const { slug } = useParams();
  const currentIndex = SKIN_CONDITIONS.findIndex((c) => c.slug === slug);
  const condition = SKIN_CONDITIONS[currentIndex];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!condition) {
    return (
      <div className="min-h-screen bg-[#fcfbf7] flex flex-col items-center justify-center p-6 pt-32 text-center">
        <h1 className="text-2xl font-bold text-[#113821] mb-3">Condition Not Found</h1>
        <p className="text-sm text-gray-600 mb-6">
          We couldn’t find that skin condition in the Dubois Beauty Guide.
        </p>
        <Link
          to="/skin-guide"
          className="px-6 py-2.5 rounded-full bg-[#113821] text-[#d4af37] font-semibold text-sm"
        >
          Back to Skin Guide
        </Link>
      </div>
    );
  }

  const extra = EXTRA_DETAILS[condition.id] || {
    timeline: "6–12 weeks of consistent care",
    severity: condition.needsDerm ? "Clinical" : "Mild to Moderate",
    primaryGoal: "Protect skin barrier and address concern gently",
    checkIn: "Every 4 weeks",
    dermatologistFlags: [
      "Condition worsens despite a gentle routine",
      "Pain, blistering, or sudden spreading rash",
    ],
  };

  const prevCondition = currentIndex > 0 ? SKIN_CONDITIONS[currentIndex - 1] : null;
  const nextCondition =
    currentIndex < SKIN_CONDITIONS.length - 1 ? SKIN_CONDITIONS[currentIndex + 1] : null;

  return (
    <div className="min-h-screen bg-[#fcfbf7] text-[#1a201c] pb-20">
      {/* Top Bar — padded cleanly below fixed navbar */}
      <div className="bg-[#113821] text-white pt-24 md:pt-28 pb-5 px-5 border-b-2 border-[#d4af37]">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/skin-guide"
            className="inline-flex items-center gap-2 text-sm text-[#d4af37] hover:underline font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Back to All 20 Conditions
          </Link>
          <span className="text-xs font-semibold uppercase tracking-widest text-emerald-100/80">
            Dubois Beauty Melanin Skin Guide • Condition #{String(condition.id).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-5 pt-10 space-y-10">
        {/* Hero Split Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Image */}
          <div className="rounded-3xl overflow-hidden shadow-lg border border-[#113821]/10 bg-[#eae7dc] relative">
            <img
              src={CLOUDINARY_IMAGES[condition.id]}
              alt={condition.name}
              className="w-full aspect-[4/3] object-cover object-top"
            />
            <span className="absolute top-4 left-4 bg-[#113821]/90 text-[#d4af37] text-xs font-bold px-3 py-1 rounded-full">
              #{String(condition.id).padStart(2, "0")}
            </span>
          </div>

          {/* Intro & Action Buttons */}
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#9a7b16]">
              {condition.category}
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-[#113821] mt-2 mb-3 leading-tight">
              {condition.name}
            </h1>
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-5 ${
                condition.needsDerm
                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                  : "bg-emerald-50 text-[#113821] border border-[#113821]/20"
              }`}
            >
              {condition.needsDerm ? (
                <AlertTriangle className="w-4 h-4" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              {condition.needsDerm ? "See a Dermatologist First" : "Safe for At-Home Routine"}
            </div>

            <p className="text-base text-gray-700 leading-relaxed mb-4">
              {condition.shortSummary}
            </p>
            <p className="text-sm text-gray-600 leading-relaxed mb-6 bg-white p-4 rounded-2xl border border-[#113821]/10">
              <strong className="text-[#113821] block mb-1">What It Looks Like on Melanin Skin:</strong>
              {condition.whatItLooksLike}
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/skincare-timetable"
                className="px-6 py-3 rounded-full bg-[#d4af37] text-[#113821] font-bold text-sm hover:brightness-105 transition"
              >
                Build 4-Step Routine
              </Link>
              <Link
                to="/clinic"
                className="px-6 py-3 rounded-full bg-[#113821] text-white font-bold text-sm hover:bg-[#1f5c38] transition"
              >
                Ask Our Skin Coach (KES 350)
              </Link>
            </div>
          </div>
        </section>

        {/* TABLE 1: At-a-Glance Summary */}
        <section className="bg-white rounded-3xl border border-[#113821]/10 shadow-sm overflow-hidden">
          <div className="bg-[#113821] text-white px-6 py-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#d4af37]" />
            <h2 className="text-lg font-bold text-[#d4af37]">1. At-a-Glance Overview</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <tbody className="divide-y divide-gray-100">
                <tr className="hover:bg-[#fcfbf7]">
                  <th className="py-3.5 px-6 font-semibold text-[#113821] w-1/3 bg-[#f9f3df]/40">
                    Category
                  </th>
                  <td className="py-3.5 px-6 text-gray-700">{condition.category}</td>
                </tr>
                <tr className="hover:bg-[#fcfbf7]">
                  <th className="py-3.5 px-6 font-semibold text-[#113821] bg-[#f9f3df]/40">
                    Care Level / Severity
                  </th>
                  <td className="py-3.5 px-6 text-gray-700">{extra.severity}</td>
                </tr>
                <tr className="hover:bg-[#fcfbf7]">
                  <th className="py-3.5 px-6 font-semibold text-[#113821] bg-[#f9f3df]/40">
                    Primary Routine Goal
                  </th>
                  <td className="py-3.5 px-6 text-gray-700">{extra.primaryGoal}</td>
                </tr>
                <tr className="hover:bg-[#fcfbf7]">
                  <th className="py-3.5 px-6 font-semibold text-[#113821] bg-[#f9f3df]/40">
                    Typical Timeline
                  </th>
                  <td className="py-3.5 px-6 text-gray-700">{extra.timeline}</td>
                </tr>
                <tr className="hover:bg-[#fcfbf7]">
                  <th className="py-3.5 px-6 font-semibold text-[#113821] bg-[#f9f3df]/40">
                    Recommended Check-In
                  </th>
                  <td className="py-3.5 px-6 text-gray-700">{extra.checkIn}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* TABLE 2: Morning (AM) & Evening (PM) 4-Step Routine */}
        <section className="bg-white rounded-3xl border border-[#113821]/10 shadow-sm overflow-hidden">
          <div className="bg-[#113821] text-white px-6 py-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#d4af37]" />
            <h2 className="text-lg font-bold text-[#d4af37]">
              2. Complete 4-Step Melanin-Safe Routine (AM & PM)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[640px]">
              <thead className="bg-[#f9f3df] text-[#113821] text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-5 font-bold">Step</th>
                  <th className="py-3.5 px-5 font-bold">Timing</th>
                  <th className="py-3.5 px-5 font-bold">What to Use</th>
                  <th className="py-3.5 px-5 font-bold">Application Tip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr className="hover:bg-[#fcfbf7]">
                  <td className="py-4 px-5 font-bold text-[#113821]">1. Cleanse</td>
                  <td className="py-4 px-5 text-gray-600">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      <Moon className="w-3.5 h-3.5 text-indigo-500" /> AM & PM
                    </span>
                  </td>
                  <td className="py-4 px-5 text-gray-800">{condition.routine.cleanser}</td>
                  <td className="py-4 px-5 text-gray-600">
                    Use lukewarm water for 45–60 seconds; pat dry gently with a clean towel.
                  </td>
                </tr>
                <tr className="hover:bg-[#fcfbf7]">
                  <td className="py-4 px-5 font-bold text-[#113821]">2. Treat / Serum</td>
                  <td className="py-4 px-5 text-gray-600">AM and/or PM</td>
                  <td className="py-4 px-5 text-gray-800">{condition.routine.serum}</td>
                  <td className="py-4 px-5 text-gray-600">
                    Apply 2–3 drops onto slightly damp skin. Patch test new actives first.
                  </td>
                </tr>
                <tr className="hover:bg-[#fcfbf7]">
                  <td className="py-4 px-5 font-bold text-[#113821]">3. Moisturize</td>
                  <td className="py-4 px-5 text-gray-600">AM & PM</td>
                  <td className="py-4 px-5 text-gray-800">{condition.routine.moisturizer}</td>
                  <td className="py-4 px-5 text-gray-600">
                    Seals in hydration to prevent ashiness and reduce irritation.
                  </td>
                </tr>
                <tr className="hover:bg-[#fcfbf7]">
                  <td className="py-4 px-5 font-bold text-[#113821]">4. Protect (SPF)</td>
                  <td className="py-4 px-5 text-gray-600">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Sun className="w-3.5 h-3.5 text-amber-500" /> AM Only
                    </span>
                  </td>
                  <td className="py-4 px-5 text-gray-800">{condition.routine.spf}</td>
                  <td className="py-4 px-5 text-gray-600">
                    Use 2 fingers’ length for face & neck; reapply every 2–3 hours outdoors.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* TABLE 3: Ingredients to Use vs Avoid */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-emerald-200 shadow-sm overflow-hidden">
            <div className="bg-emerald-900 text-white px-6 py-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-300" />
              <h2 className="text-base font-bold">3A. Safe Ingredients to Look For</h2>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-emerald-50 text-emerald-900 text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-5 font-bold">#</th>
                  <th className="py-3 px-5 font-bold">Ingredient</th>
                  <th className="py-3 px-5 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-100/60">
                {condition.safeIngredients.map((ing, idx) => (
                  <tr key={idx} className="hover:bg-emerald-50/40">
                    <td className="py-3 px-5 font-semibold text-emerald-800">{idx + 1}</td>
                    <td className="py-3 px-5 text-gray-800 font-medium">{ing}</td>
                    <td className="py-3 px-5">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-900">
                        Recommended
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-3xl border border-rose-200 shadow-sm overflow-hidden">
            <div className="bg-rose-900 text-white px-6 py-4 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-300" />
              <h2 className="text-base font-bold">3B. Ingredients & Habits to Avoid</h2>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-rose-50 text-rose-900 text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-5 font-bold">#</th>
                  <th className="py-3 px-5 font-bold">Ingredient / Habit</th>
                  <th className="py-3 px-5 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-100/60">
                {condition.avoidIngredients.map((ing, idx) => (
                  <tr key={idx} className="hover:bg-rose-50/40">
                    <td className="py-3 px-5 font-semibold text-rose-800">{idx + 1}</td>
                    <td className="py-3 px-5 text-gray-800 font-medium">{ing}</td>
                    <td className="py-3 px-5">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-900">
                        Avoid
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* TABLE 4: Common Triggers & Daily Prevention */}
        <section className="bg-white rounded-3xl border border-[#113821]/10 shadow-sm overflow-hidden">
          <div className="bg-[#113821] text-white px-6 py-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#d4af37]" />
            <h2 className="text-lg font-bold text-[#d4af37]">
              4. Common Triggers (Kenya Climate & Habits)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f9f3df] text-[#113821] text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-5 font-bold w-16">#</th>
                  <th className="py-3.5 px-5 font-bold">Common Trigger</th>
                  <th className="py-3.5 px-5 font-bold">What to Do Instead</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {condition.triggers.map((trigger, idx) => (
                  <tr key={idx} className="hover:bg-[#fcfbf7]">
                    <td className="py-3.5 px-5 font-bold text-[#9a7b16]">0{idx + 1}</td>
                    <td className="py-3.5 px-5 text-gray-800 font-medium">{trigger}</td>
                    <td className="py-3.5 px-5 text-gray-600">
                      Minimize exposure, protect the skin barrier, and stay consistent with daily SPF 50+.
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* TABLE 5: When to See a Dermatologist */}
        <section className="bg-amber-50 rounded-3xl border border-amber-300 shadow-sm overflow-hidden">
          <div className="bg-amber-900 text-white px-6 py-4 flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-amber-300" />
            <h2 className="text-lg font-bold">5. When to See a Licensed Dermatologist</h2>
          </div>
          <div className="p-6">
            <p className="text-sm text-amber-950 mb-4">
              Book an in-person evaluation with a licensed dermatologist if you notice any of the following:
            </p>
            <ul className="space-y-2.5 text-sm text-amber-950">
              {extra.dermatologistFlags.map((flag, idx) => (
                <li key={idx} className="flex items-start gap-2.5 bg-white/80 p-3 rounded-xl border border-amber-200">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Previous / Next Condition Navigation */}
        <nav className="flex flex-col sm:flex-row justify-between gap-4 pt-6 border-t border-[#113821]/10">
          {prevCondition ? (
            <Link
              to={`/skin-guide/${prevCondition.slug}`}
              className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-[#113821]/10 hover:border-[#d4af37] transition flex-1"
            >
              <ArrowLeft className="w-5 h-5 text-[#113821] shrink-0" />
              <div>
                <span className="text-[11px] uppercase tracking-wider text-gray-500 block">
                  Previous (#{String(prevCondition.id).padStart(2, "0")})
                </span>
                <span className="text-sm font-bold text-[#113821]">{prevCondition.name}</span>
              </div>
            </Link>
          ) : (
            <div className="flex-1" />
          )}

          {nextCondition ? (
            <Link
              to={`/skin-guide/${nextCondition.slug}`}
              className="flex items-center justify-end gap-3 p-4 rounded-2xl bg-white border border-[#113821]/10 hover:border-[#d4af37] transition flex-1 text-right"
            >
              <div>
                <span className="text-[11px] uppercase tracking-wider text-gray-500 block">
                  Next (#{String(nextCondition.id).padStart(2, "0")})
                </span>
                <span className="text-sm font-bold text-[#113821]">{nextCondition.name}</span>
              </div>
              <ArrowRight className="w-5 h-5 text-[#113821] shrink-0" />
            </Link>
          ) : (
            <div className="flex-1" />
          )}
        </nav>
      </main>
    </div>
  );
}