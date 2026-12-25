import { useState, useEffect, useMemo } from "react";
import { userRequest } from "../requestMethods";
import { Link, useNavigate } from "react-router-dom";
import { trackPageView, trackButtonClick } from "../utils/analytics";
import {
  FaStar,
  FaGift,
  FaWhatsapp,
  FaCheckCircle,
  FaMagic,
  FaUsers,
  FaClock,
  FaArrowRight,
} from "react-icons/fa";

const formatTimeAgo = (dateInput) => {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} ${minutes === 1 ? "min" : "mins"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? "day" : "days"} ago`;
  const weeks = Math.floor(days / 7);
  if (days < 30) return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
  const months = Math.floor(days / 30);
  if (days < 365) return `${months} ${months === 1 ? "month" : "months"} ago`;
  const years = Math.floor(days / 365);
  return `${years} ${years === 1 ? "year" : "years"} ago`;
};

const getDisplayRating = (bundle) => {
  const count = Number(bundle?.numReviews || 0);
  if (count <= 0) return { rating: 4.5, count: 1 };
  return { rating: bundle?.averageRating || 4.5, count };
};

const Packages = () => {
  const [bundles, setBundles] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Default to Dubois Beauty Official bundles on homepage
  const [ritualSource, setRitualSource] = useState("official");

  // Quick 3-step filter state
  const [quizAge, setQuizAge] = useState("");
  const [quizSkinType, setQuizSkinType] = useState("");
  const [quizConcern, setQuizConcern] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    trackPageView("homepage_packages_section");
  }, []);

  useEffect(() => {
    const getBundles = async () => {
      setIsLoading(true);
      try {
        const res = await userRequest.get("/bundles");
        setBundles(Array.isArray(res.data) ? res.data : res.data?.data || []);
      } catch (error) {
        console.log("Error fetching bundles:", error);
      } finally {
        setIsLoading(false);
      }
    };
    getBundles();
  }, []);

  const officialBundles = useMemo(
    () => bundles.filter((b) => b.isPrebuilt !== false),
    [bundles]
  );

  const communityCount = useMemo(
    () => bundles.filter((b) => b.isPrebuilt === false).length,
    [bundles]
  );

  // Auto-rotation for Featured Hero Showcase (uses official bundles)
  useEffect(() => {
    if (isHovered || officialBundles.length === 0) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % officialBundles.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isHovered, officialBundles.length]);

  const filteredBundles = useMemo(() => {
    return bundles.filter((b) => {
      if (ritualSource === "official" && b.isPrebuilt === false) return false;
      if (ritualSource === "community" && b.isPrebuilt !== false) return false;

      if (!quizAge && !quizSkinType && !quizConcern) return true;

      const bAge = (b.ageBracket || "All Ages").toLowerCase();
      const bSkin = (b.skintype || []).map((s) => s.toLowerCase());
      const bConcerns =
        Array.isArray(b.concern) && b.concern.length > 0
          ? b.concern.map((c) => c.toLowerCase())
          : ["glow"];
      const bName = (b.name || "").toLowerCase();

      const matchesAge =
        !quizAge ||
        quizAge === "All Ages" ||
        bAge === quizAge.toLowerCase() ||
        bAge === "all ages" ||
        bName.includes(quizAge.toLowerCase());

      const matchesSkin =
        !quizSkinType ||
        bSkin.some((s) => s.includes(quizSkinType.toLowerCase())) ||
        bName.includes(quizSkinType.toLowerCase());

      const matchesConcern =
        !quizConcern ||
        bConcerns.some((c) => c.includes(quizConcern.toLowerCase().split(" ")[0])) ||
        bName.includes(quizConcern.toLowerCase().split(" ")[0]);

      return matchesAge && matchesSkin && matchesConcern;
    });
  }, [bundles, ritualSource, quizAge, quizSkinType, quizConcern]);

  const hasActiveFilter = Boolean(quizAge || quizSkinType || quizConcern);

  const handleResetQuiz = () => {
    setQuizAge("");
    setQuizSkinType("");
    setQuizConcern("");
    setRitualSource("official");
  };

  const handleContactExpert = () => {
    trackButtonClick("contact_beauty_expert_click", {
      source: "homepage_packages_cta",
    });
    window.open(
      "https://wa.me/254727632051?text=Hi%20Dubois%20Beauty%2C%20please%20help%20me%20choose%20the%20best%20bundle%20for%20my%20skin!",
      "_blank"
    );
  };

  const handleCreateCustomPackage = () => {
    trackButtonClick("create_custom_package_click", {
      source: "homepage_packages_cta",
    });
    navigate("/packages");
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] bg-[#FAF9F6] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <section className="relative bg-[#FAF9F6] overflow-hidden py-24 font-sans">
      {/* Subtle decorative blurs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-0 w-80 h-80 bg-[#023020]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-14">
  
          <h2 className="text-4xl md:text-6xl font-serif font-bold text-[#023020] mb-5 leading-tight">
            Curated <span className="italic text-[#D4AF37]">Excellence</span>
          </h2>
          <div className="w-24 h-[2px] bg-[#D4AF37] mx-auto mb-5 opacity-70" />
          <p className="text-[#023020]/70 text-base md:text-lg font-light leading-relaxed">
            Every bundle arrives in our glossy forest green <strong>DB</strong> gift bag with a{" "}
            <strong className="text-[#023020]">FREE Hand Cream</strong> and a{" "}
            <strong className="text-[#023020]">printed AM/PM Skincare Routine Timetable</strong>.
          </p>
        </div>

        {/* Featured Hero Showcase (Full Color, Official Sets) */}
        {officialBundles.length > 0 && !hasActiveFilter && (
          <div
            className="relative h-[480px] md:h-[520px] mb-16 overflow-hidden rounded-2xl border border-[#D4AF37]/30 shadow-2xl group"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {officialBundles.map((bundle, index) => {
              const { rating, count } = getDisplayRating(bundle);
              const costPerDay = Math.round((bundle.discountedPrice || 0) / 75);
              return (
                <div
                  key={bundle._id}
                  className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                    index === activeIndex
                      ? "opacity-100 scale-100 z-10"
                      : "opacity-0 scale-105 pointer-events-none z-0"
                  }`}
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-[9000ms] group-hover:scale-105"
                    style={{ backgroundImage: `url(${bundle.image})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#023020]/95 via-[#023020]/60 to-transparent" />

                  <div className="absolute inset-y-0 left-0 w-full md:w-3/5 flex items-center p-8 sm:p-12 lg:p-16">
                    <div
                      className={`transition-all duration-700 delay-200 ${
                        index === activeIndex
                          ? "translate-x-0 opacity-100"
                          : "-translate-x-8 opacity-0"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2.5 mb-5">
                        <span className="px-3.5 py-1 rounded-full bg-[#D4AF37] text-[#023020] text-[10px] font-black tracking-widest uppercase shadow">
                          {bundle.badge || "FEATURED SET"}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white text-[10px] font-bold flex items-center gap-1">
                          <FaStar className="text-[#D4AF37]" /> {rating} ({count})
                        </span>
                      </div>

                      <h3 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white mb-4 leading-tight">
                        {bundle.name}
                      </h3>
                      <p className="text-white/85 text-sm sm:text-base mb-6 font-light line-clamp-2 max-w-md">
                        {bundle.description}
                      </p>

                      <div className="flex flex-wrap items-baseline gap-4 mb-7">
                        <span className="text-3xl font-bold text-[#D4AF37]">
                          KSh {(bundle.discountedPrice || 0).toLocaleString()}
                        </span>
                        {bundle.originalPrice > bundle.discountedPrice && (
                          <span className="text-white/45 line-through text-base italic">
                            KSh {(bundle.originalPrice || 0).toLocaleString()}
                          </span>
                        )}
                        <span className="text-xs text-emerald-200 font-medium">
                          (~KSh {costPerDay}/day)
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          to={`/package/${bundle._id}`}
                          onClick={() =>
                            trackButtonClick("hero_explore_bundle", {
                              bundle: bundle.name,
                            })
                          }
                          className="inline-flex items-center gap-2 bg-[#D4AF37] text-[#023020] py-3.5 px-8 rounded-full font-bold uppercase tracking-widest text-[11px] hover:bg-white transition-all shadow-xl"
                        >
                          Explore Ritual <FaArrowRight className="text-[10px]" />
                        </Link>
                        <span className="text-[11px] text-[#F3E2A2] font-semibold flex items-center gap-1.5">
                          <FaGift /> + FREE Hand Cream
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Slide Indicators */}
            <div className="absolute bottom-6 right-8 z-20 flex space-x-2.5">
              {officialBundles.map((_, index) => (
                <button
                  key={index}
                  aria-label={`View slide ${index + 1}`}
                  className={`h-[4px] transition-all duration-500 rounded-full ${
                    index === activeIndex
                      ? "w-12 bg-[#D4AF37]"
                      : "w-4 bg-white/35 hover:bg-white/60"
                  }`}
                  onClick={() => setActiveIndex(index)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Interactive 3-Step Match Quiz */}
        <div className="bg-[#023020] text-white p-6 md:p-9 mb-14 rounded-2xl border border-[#D4AF37]/40 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 relative z-10">
            <div>
              <p className="text-[#D4AF37] text-[10px] font-black tracking-[0.3em] uppercase flex items-center gap-2 mb-1">
                Quick 3-Step Match
              </p>
              <h3 className="text-2xl md:text-3xl font-serif font-bold">
                Not sure which bundle fits your skin?
              </h3>
            </div>
            {hasActiveFilter && (
              <button
                onClick={handleResetQuiz}
                className="self-start sm:self-auto px-4 py-2 rounded-full border border-[#D4AF37]/50 text-[#D4AF37] text-[11px] font-bold uppercase tracking-wider hover:bg-[#D4AF37] hover:text-[#023020] transition"
              >
                Reset Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-[#F3E2A2] font-bold mb-2.5">
                1. Age Range
              </label>
              <div className="flex flex-wrap gap-2">
                {["20-30", "30-40", "50-60+", "All Ages"].map((age) => (
                  <button
                    key={age}
                    onClick={() => setQuizAge(quizAge === age ? "" : age)}
                    className={`px-3.5 py-2 text-[11px] font-bold rounded-lg border transition-all ${
                      quizAge === age
                        ? "bg-[#D4AF37] text-[#023020] border-[#D4AF37]"
                        : "bg-white/5 text-white border-white/20 hover:border-[#D4AF37]"
                    }`}
                  >
                    {age === "All Ages" ? "Any Age" : `${age} yrs`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-[#F3E2A2] font-bold mb-2.5">
                2. Skin Type
              </label>
              <div className="flex flex-wrap gap-2">
                {["Dry", "Normal", "Combination", "Oily", "Sensitive"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setQuizSkinType(quizSkinType === st ? "" : st)}
                    className={`px-3 py-2 text-[11px] font-bold rounded-lg border transition-all ${
                      quizSkinType === st
                        ? "bg-[#D4AF37] text-[#023020] border-[#D4AF37]"
                        : "bg-white/5 text-white border-white/20 hover:border-[#D4AF37]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-[#F3E2A2] font-bold mb-2.5">
                3. Concern
              </label>
              <div className="flex flex-wrap gap-2">
                {["Glow", "Acne", "Hyperpigmentation", "Texture", "Dullness", "Razor Bumps"].map(
                  (c) => (
                    <button
                      key={c}
                      onClick={() => setQuizConcern(quizConcern === c ? "" : c)}
                      className={`px-3 py-2 text-[11px] font-bold rounded-lg border transition-all ${
                        quizConcern === c
                          ? "bg-[#D4AF37] text-[#023020] border-[#D4AF37]"
                          : "bg-white/5 text-white border-white/20 hover:border-[#D4AF37]"
                      }`}
                    >
                      {c}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/80 relative z-10">
            <span>
              Want a personal review first? Upload a photo for a{" "}
              <strong className="text-[#D4AF37]">KSh 350 Skin Analysis</strong>.
            </span>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href="https://www.duboisbeauty.co.ke/skin-clinic"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-full bg-[#D4AF37] text-[#023020] font-bold uppercase tracking-wider hover:bg-white transition"
              >
                Upload Photo (KSh 350)
              </a>
              <a
                href="https://wa.me/254727632051?text=Hi%20Dubois%20Beauty%2C%20please%20help%20me%20choose%20the%20best%20bundle%20for%20my%20skin!"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-full border border-[#D4AF37]/60 text-[#D4AF37] font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-[#D4AF37]/10 transition"
              >
                <FaWhatsapp /> 0727632051
              </a>
            </div>
          </div>
        </div>

        {/* Source Filter Dropdown (Defaults to Dubois Official) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#023020]">
              {ritualSource === "community"
                ? "Community Rituals"
                : ritualSource === "official"
                ? "Dubois Beauty Official Sets"
                : "All Rituals & Bundles"}
            </h3>
            <p className="text-xs text-[#023020]/60 mt-1">
              Showing {filteredBundles.length} of {bundles.length} sets
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="homeRitualFilter"
              className="text-[11px] font-bold uppercase tracking-wider text-[#023020]/70"
            >
              Show:
            </label>
            <select
              id="homeRitualFilter"
              value={ritualSource}
              onChange={(e) => setRitualSource(e.target.value)}
              className="bg-white border border-[#023020]/20 text-[#023020] text-xs font-bold px-4 py-2.5 rounded-lg shadow-sm focus:outline-none focus:border-[#D4AF37] cursor-pointer"
            >
              <option value="official">
                Dubois Beauty Official ({officialBundles.length})
              </option>
              <option value="all">All Rituals ({bundles.length})</option>
              <option value="community">
                Community Rituals ({communityCount})
              </option>
            </select>
          </div>
        </div>

        {/* Full-Color Bundles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredBundles.map((bundle) => {
            const isUserCreated = bundle.isPrebuilt === false;
            const savings = (bundle.originalPrice || 0) - (bundle.discountedPrice || 0);
            const costPerDay = Math.round((bundle.discountedPrice || 0) / 75);
            const { rating, count } = getDisplayRating(bundle);
            const createdAgo = formatTimeAgo(bundle.createdAt);

            return (
              <div
                key={bundle._id}
                className="group flex flex-col bg-white rounded-xl border border-[#023020]/10 hover:border-[#D4AF37] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300"
              >
                <Link
                  to={`/package/${bundle._id}`}
                  className="relative w-full aspect-[16/10] overflow-hidden bg-[#fcfaf7] block"
                >
                  <img
                    src={bundle.image}
                    alt={bundle.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {isUserCreated ? (
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#023020] border border-[#D4AF37] text-[9px] font-black tracking-wider uppercase shadow flex items-center gap-1.5">
                      <FaUsers className="text-[#D4AF37]" />
                      Community Ritual
                    </span>
                  ) : (
                    bundle.badge && (
                      <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#D4AF37] text-[#023020] text-[9px] font-black tracking-widest uppercase shadow">
                        {bundle.badge}
                      </span>
                    )
                  )}

                  <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#023020]/90 text-[#D4AF37] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow">
                    <FaGift /> + FREE Hand Cream
                  </span>
                </Link>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-1 text-[#D4AF37] text-xs">
                      <FaStar />
                      <span className="font-bold text-[#023020]">{rating}</span>
                      <span className="text-[#023020]/50 text-[11px]">({count})</span>
                    </div>
                    {bundle.ageBracket && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#023020]/5 text-[#023020] text-[10px] font-bold uppercase">
                        {bundle.ageBracket === "All Ages"
                          ? "All Ages"
                          : `${bundle.ageBracket} yrs`}
                      </span>
                    )}
                  </div>

                  <Link to={`/package/${bundle._id}`}>
                    <h3 className="text-xl font-serif font-bold text-[#023020] mb-1 group-hover:text-[#D4AF37] transition-colors line-clamp-1">
                      {bundle.name}
                    </h3>
                  </Link>

                  {isUserCreated && (
                    <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-bold text-emerald-800 mb-2">
                      {bundle.creatorName && <span>By {bundle.creatorName}</span>}
                      {createdAgo && (
                        <span className="inline-flex items-center gap-1 text-[#023020]/50 font-medium">
                          • <FaClock className="text-[10px]" /> {createdAgo}
                        </span>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-[#023020]/65 mb-4 line-clamp-2 leading-relaxed">
                    {bundle.description}
                  </p>

                  <div className="mt-auto pt-4 border-t border-[#023020]/10">
                    <div className="flex items-baseline justify-between mb-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-[#023020]">
                          KSh {(bundle.discountedPrice || 0).toLocaleString()}
                        </span>
                        {savings > 0 && (
                          <span className="text-[#023020]/35 line-through text-xs">
                            KSh {(bundle.originalPrice || 0).toLocaleString()}
                          </span>
                        )}
                      </div>
                      {savings > 0 && (
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">
                          Save KSh {savings.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#023020]/60 mb-4">
                      Lasts ~2–3 months (~KSh {costPerDay}/day)
                    </p>

                    <Link
                      to={`/package/${bundle._id}`}
                      onClick={() =>
                        trackButtonClick("view_bundle_click", {
                          bundle: bundle.name,
                        })
                      }
                      className="w-full py-3.5 rounded-lg bg-[#023020] text-[#D4AF37] font-bold text-[10px] tracking-[0.25em] uppercase hover:bg-[#D4AF37] hover:text-[#023020] transition-all flex items-center justify-center gap-2"
                    >
                      View Ritual &amp; Reviews <FaArrowRight className="text-[10px]" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Honest Fulfillment Trust Note */}
        <div className="mt-14 text-center text-xs text-[#023020]/60 max-w-2xl mx-auto">
          <FaCheckCircle className="inline text-[#D4AF37] mr-1" />
          Exact product brands (e.g., SADOER, Dr. Rashel, KORMESIC, DR. DESS) may vary by Nairobi stock availability, while every item is matched to your exact active-ingredient routine.
        </div>

        {/* Bespoke Consultation CTA */}
        <div className="mt-20 relative py-16 px-8 bg-[#023020] text-center overflow-hidden rounded-2xl border border-[#D4AF37]/30 shadow-2xl">
          <div className="absolute -left-20 -bottom-20 w-72 h-72 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <h4 className="text-[#D4AF37] font-bold tracking-[0.3em] text-[10px] uppercase mb-4">
              Personalized Service
            </h4>
            <h3 className="text-3xl md:text-5xl font-serif text-white mb-5 italic">
              Bespeak Your <span className="text-[#D4AF37] not-italic">Daily Ritual</span>
            </h3>
            <p className="text-white/70 max-w-xl mx-auto mb-9 font-light leading-relaxed text-sm md:text-base">
              Chat with our skincare specialists on WhatsApp (0727632051), upload your photo for a KSh 350 skin analysis, or build your own custom routine step by step.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={handleContactExpert}
                className="bg-[#D4AF37] text-[#023020] px-9 py-4 rounded-full font-bold text-[11px] tracking-widest uppercase hover:bg-white transition-all shadow-xl w-full sm:w-64 flex items-center justify-center gap-2"
              >
                <FaWhatsapp className="text-sm" /> Consult on WhatsApp
              </button>
              <button
                onClick={handleCreateCustomPackage}
                className="border border-[#D4AF37]/60 text-[#D4AF37] px-9 py-4 rounded-full font-bold text-[11px] tracking-widest uppercase hover:bg-[#D4AF37]/10 transition-all w-full sm:w-64"
              >
                Build My Own Ritual
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Packages;