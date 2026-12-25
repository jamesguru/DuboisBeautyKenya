import { useState, useEffect, useMemo } from "react";
import { userRequest } from "../requestMethods";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { addProduct } from "../redux/cartRedux";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaStar,
  FaGift,
  FaWhatsapp,
  FaCheckCircle,
  FaSearch,
  FaPlus,
  FaTimes,
  FaShoppingBag,
  FaMagic,
  FaArrowRight,
  FaArrowLeft,
  FaSlidersH,
  FaUsers,
  FaClock,
} from "react-icons/fa";

const USER_PRESET_IMAGES = [
  {
    label: "Option 1 — DB Glow Ritual",
    url: "https://res.cloudinary.com/dap91fhxh/image/upload/v1780237680/Gemini_Generated_Image_dukjb1dukjb1dukj_1_szohcf.png",
  },
  {
    label: "Option 2 — DB Curated Set",
    url: "https://res.cloudinary.com/dap91fhxh/image/upload/v1780317002/Screenshot_from_2026-06-01_15-28-03_ynn9ap.png",
  },
];

const AGE_OPTIONS = [
  { id: "20-30", label: "20 – 30 Years", sub: "Prevent & Glow" },
  { id: "30-40", label: "30 – 40 Years", sub: "Brighten & Renew" },
  { id: "50-60+", label: "50 – 60+ Years", sub: "Deep Repair & Firm" },
  { id: "All Ages", label: "Any Age", sub: "Target a Specific Issue" },
];

const SKIN_TYPE_OPTIONS = [
  { id: "Dry", label: "Dry Skin", desc: "Tight, flaky or dull" },
  { id: "Normal", label: "Normal Skin", desc: "Balanced & comfortable" },
  { id: "Combination", label: "Combination", desc: "Oily T-zone, dry cheeks" },
  { id: "Oily", label: "Oily Skin", desc: "Shiny with visible pores" },
  { id: "Sensitive", label: "Sensitive", desc: "Easily red or reactive" },
];

const CONCERN_OPTIONS = [
  { id: "Glow", label: "General Glow", desc: "Everyday radiance & protection" },
  { id: "Acne", label: "Acne & Breakouts", desc: "Blemishes & clogged pores" },
  { id: "Hyperpigmentation", label: "Dark Spots", desc: "Uneven tone & marks" },
  { id: "Large Pores / Texture", label: "Pores & Texture", desc: "Rough bumps & shine" },
  { id: "Dullness / Uneven Tone", label: "Dullness", desc: "Tired, sun-exposed skin" },
  { id: "Razor Bumps / Ingrown Hairs", label: "Razor Bumps", desc: "Shave bumps & ingrowns" },
];

const ROUTINE_STEPS = [
  {
    step: 1,
    key: "cleanser",
    title: "Cleanser",
    heading: "Step 1: Start with a Cleanser",
    prompt: "Choose a gentle wash, gel cleanser, or salicylic acid cleanser to prep your skin.",
    nextPrompt: "Great choice! Next, add a Serum or Toner to target your skin goals.",
    keywords: ["cleanser", "wash", "foam", "soap", "gel wash", "salicylic"],
  },
  {
    step: 2,
    key: "treatment",
    title: "Serum / Toner",
    heading: "Step 2: Add a Serum or Toner",
    prompt: "Target dark spots, oil, acne, or hydration with Vitamin C, Niacinamide, Alpha Arbutin, Retinol, or a Toner.",
    nextPrompt: "Awesome! Now lock in that treatment with a Moisturizer or Cream.",
    keywords: ["serum", "toner", "essence", "retinol", "vitamin c", "niacinamide", "arbutin", "azelaic", "acid", "ampoule"],
  },
  {
    step: 3,
    key: "moisturizer",
    title: "Moisturizer",
    heading: "Step 3: Lock it in with a Moisturizer",
    prompt: "Pick a ceramide cream, gel moisturizer, or barrier lotion to keep your skin soft and hydrated.",
    nextPrompt: "Almost done! Finish strong with a daily Sunscreen (SPF 50+) to protect your results.",
    keywords: ["moisturizer", "moisturiser", "cream", "lotion", "gel", "barrier", "ceramide", "collagen", "night cream", "aloe"],
  },
  {
    step: 4,
    key: "sunscreen",
    title: "Sunscreen",
    heading: "Step 4: Protect with Sunscreen (SPF)",
    prompt: "Daily SPF 50+ helps prevent dark spots, dullness, and early aging on melanin-rich skin.",
    nextPrompt: "Your routine is complete! Name your ritual below to share it and add to cart.",
    keywords: ["sunscreen", "sunblock", "spf", "sun spray", "sun cream", "uv"],
  },
  {
    step: 5,
    key: "review",
    title: "Name & Save",
    heading: "Step 5: Name & Save Your Ritual",
    prompt: "Add your ritual details so other shoppers can discover it, then we will add it straight to your cart.",
    nextPrompt: "",
    keywords: [],
  },
];

// Lightweight relative time formatter ("2 months ago", "3 days ago", "Just now")
const formatTimeAgo = (dateInput) => {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;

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

// Rating fallback helper: returns 4.5 (1) when a bundle has no reviews
const getDisplayRating = (bundle) => {
  const count = Number(bundle?.numReviews || 0);
  if (count <= 0) {
    return { rating: 4.5, count: 1 };
  }
  return {
    rating: bundle?.averageRating || 4.5,
    count,
  };
};

const matchesRoutineStep = (product, stepConfig) => {
  if (!stepConfig || !stepConfig.keywords || stepConfig.keywords.length === 0) return true;
  const text = [
    product.title || "",
    product.desc || "",
    ...(Array.isArray(product.categories) ? product.categories : []),
  ]
    .join(" ")
    .toLowerCase();
  return stepConfig.keywords.some((kw) => text.includes(kw));
};

const Packages = () => {
  const currentUser = useSelector((state) => state.user?.currentUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("prebuilt"); // "prebuilt" | "custom"
  const [routineStep, setRoutineStep] = useState(1);
  const [showAllInStep, setShowAllInStep] = useState(false);

  // Default to Dubois Beauty Official packages ("official" | "all" | "community")
  const [ritualSourceFilter, setRitualSourceFilter] = useState("official");

  // Data state
  const [products, setProducts] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // 3-Step Visual Skin Match Quiz state
  const [selectedAge, setSelectedAge] = useState("");
  const [selectedSkinType, setSelectedSkinType] = useState("");
  const [selectedConcern, setSelectedConcern] = useState("");

  // User Ritual Creation Metadata Form (Step 5)
  const [customRitualName, setCustomRitualName] = useState("");
  const [creatorName, setCreatorName] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [customAgeBracket, setCustomAgeBracket] = useState("20-30");
  const [customSkinTypes, setCustomSkinTypes] = useState([]);
  const [customConcerns, setCustomConcerns] = useState(["Glow"]);
  const [customImage, setCustomImage] = useState(USER_PRESET_IMAGES[0].url);
  const [isSavingRitual, setIsSavingRitual] = useState(false);

  // Loading & Animation state
  const [isLoading, setIsLoading] = useState(true);
  const [bundlesLoading, setBundlesLoading] = useState(true);
  const [showAddAnimation, setShowAddAnimation] = useState(false);
  const [animatingProduct, setAnimatingProduct] = useState(null);

  const currentStepConfig =
    ROUTINE_STEPS.find((s) => s.step === routineStep) || ROUTINE_STEPS[0];

  useEffect(() => {
    if (currentUser?.name || currentUser?.username) {
      setCreatorName(currentUser.name || currentUser.username);
    }
  }, [currentUser]);

  const fetchBundles = async () => {
    setBundlesLoading(true);
    try {
      const res = await userRequest.get("/bundles");
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setBundles(list);
    } catch (error) {
      toast.error("Failed to load rituals");
    } finally {
      setBundlesLoading(false);
    }
  };

  useEffect(() => {
    fetchBundles();
  }, []);

  useEffect(() => {
    const getProducts = async () => {
      setIsLoading(true);
      try {
        const res = await userRequest.get("/products");
        const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setProducts(list);
      } catch (error) {
        toast.error("Could not load individual products");
      } finally {
        setIsLoading(false);
      }
    };
    getProducts();
  }, []);

  useEffect(() => {
    setShowAllInStep(false);
    setSearchTerm("");
  }, [routineStep]);

  const stepProducts = useMemo(() => {
    const bySearch = products.filter((p) => {
      if (!searchTerm) return true;
      return (
        p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.categories?.some((cat) =>
          cat.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    });
    if (showAllInStep || routineStep === 5) return bySearch;
    const matched = bySearch.filter((p) => matchesRoutineStep(p, currentStepConfig));
    return matched.length > 0 ? matched : bySearch;
  }, [products, searchTerm, showAllInStep, routineStep, currentStepConfig]);

  const matchedBundles = useMemo(() => {
    return bundles.filter((b) => {
      if (ritualSourceFilter === "official" && b.isPrebuilt === false) return false;
      if (ritualSourceFilter === "community" && b.isPrebuilt !== false) return false;

      if (!selectedAge && !selectedSkinType && !selectedConcern) return true;

      const bAge = (b.ageBracket || "All Ages").toLowerCase();
      const bSkin = (b.skintype || []).map((s) => s.toLowerCase());
      const bConcerns =
        Array.isArray(b.concern) && b.concern.length > 0
          ? b.concern.map((c) => c.toLowerCase())
          : ["glow"];
      const bName = (b.name || "").toLowerCase();

      const matchesAge =
        !selectedAge ||
        selectedAge === "All Ages" ||
        bAge === selectedAge.toLowerCase() ||
        bAge === "all ages" ||
        bName.includes(selectedAge.toLowerCase());

      const matchesSkin =
        !selectedSkinType ||
        bSkin.some((s) => s.includes(selectedSkinType.toLowerCase())) ||
        bName.includes(selectedSkinType.toLowerCase());

      const matchesConcern =
        !selectedConcern ||
        bConcerns.some((c) => c.includes(selectedConcern.toLowerCase().split(" ")[0])) ||
        bName.includes(selectedConcern.toLowerCase().split(" ")[0]);

      return matchesAge && matchesSkin && matchesConcern;
    });
  }, [bundles, ritualSourceFilter, selectedAge, selectedSkinType, selectedConcern]);

  const communityCount = useMemo(
    () => bundles.filter((b) => b.isPrebuilt === false).length,
    [bundles]
  );

  const handleResetQuiz = () => {
    setSelectedAge("");
    setSelectedSkinType("");
    setSelectedConcern("");
    setRitualSourceFilter("official");
  };

  const getProductPrice = (product) =>
    Number(product.discountedPrice || product.originalPrice || 0);

  const getPackageTotal = () =>
    selectedProducts.reduce(
      (acc, current) => acc + getProductPrice(current) * (current.quantity || 1),
      0
    );

  const toggleCustomMulti = (setter, value) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const handleAddToPackage = (product) => {
    const exists = selectedProducts.find((p) => p._id === product._id);
    if (exists) {
      toast.info(`${product.title} is already in your custom ritual`);
      return;
    }

    setAnimatingProduct(product);
    setShowAddAnimation(true);

    const stepAtAdd = currentStepConfig;
    const shouldAutoAdvance = routineStep < 5;

    setTimeout(() => {
      setSelectedProducts((prev) => [
        ...prev,
        { ...product, quantity: 1, routineStep: stepAtAdd.title },
      ]);
      setShowAddAnimation(false);

      if (shouldAutoAdvance) {
        toast.success(stepAtAdd.nextPrompt, { autoClose: 3500 });
        setRoutineStep((prev) => Math.min(5, prev + 1));
      } else {
        toast.success(`${product.title} added to your ritual`);
      }
    }, 850);
  };

  const handleRemoveProduct = (id) => {
    setSelectedProducts((prev) => prev.filter((p) => p._id !== id));
    toast.info("Item removed from your custom ritual");
  };

  const handleAddPrebuiltPackageToCart = (bundle) => {
    dispatch(
      addProduct({
        _id: bundle._id,
        title: bundle.name,
        img: [bundle.image],
        price: bundle.discountedPrice || bundle.originalPrice,
        quantity: 1,
        isBundle: true,
      })
    );
    toast.success(`${bundle.name} added to cart!`);
  };

  const handleSaveAndAddCustomRitual = async (e) => {
    e.preventDefault();
    if (selectedProducts.length === 0) {
      toast.warn("Add at least one product first.");
      setRoutineStep(1);
      return;
    }
    if (!customRitualName.trim()) {
      toast.warn("Please give your ritual a name.");
      return;
    }

    setIsSavingRitual(true);
    try {
      const selectedStepMap = {};
      selectedProducts.forEach((p) => {
        selectedStepMap[p._id] = p.routineStep || "";
      });

      const payload = {
        name: customRitualName.trim(),
        creatorName:
          creatorName.trim() ||
          currentUser?.name ||
          currentUser?.username ||
          "Community Member",
        description:
          customDescription.trim() ||
          `Personal routine curated by ${
            creatorName.trim() || "a Dubois Beauty client"
          }.`,
        image: customImage || USER_PRESET_IMAGES[0].url,
        ageBracket: customAgeBracket,
        skintype: customSkinTypes,
        concern: customConcerns.length > 0 ? customConcerns : ["Glow"],
        productIds: selectedProducts.map((p) => p._id),
        selectedStepMap,
      };

      const res = await userRequest.post("/bundles/custom", payload);
      const savedBundle = res.data;

      setBundles((prev) => [savedBundle, ...prev]);

      dispatch(
        addProduct({
          _id: savedBundle._id,
          title: savedBundle.name,
          img: [savedBundle.image],
          price: savedBundle.discountedPrice || getPackageTotal(),
          quantity: 1,
          isBundle: true,
        })
      );

      toast.success(
        `Your ritual "${savedBundle.name}" is now live & added to your cart!`
      );
      setTimeout(() => {
        navigate("/cart");
      }, 1100);
    } catch (error) {
      console.error("Error saving custom ritual:", error);
      toast.error(
        error.response?.data?.message || "Could not save your ritual. Please try again."
      );
    } finally {
      setIsSavingRitual(false);
    }
  };

  const AddToPackageAnimation = () => {
    if (!animatingProduct) return null;
    return (
      <div className="fixed inset-0 z-[999] flex items-center justify-center pointer-events-none">
        <div className="relative">
          <div className="w-36 h-36 bg-[#023020] rounded-md relative shadow-2xl border-2 border-[#D4AF37] flex items-center justify-center">
            <div className="text-[#D4AF37] font-serif text-4xl font-bold tracking-wider">
              DB
            </div>
            <div className="absolute top-0 left-0 w-full h-2 bg-[#D4AF37]" />
          </div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-28 animate-fly-to-bag">
            <div className="bg-white rounded-md shadow-2xl border border-[#D4AF37]/40 p-1.5">
              <img
                src={animatingProduct.img?.[0] || animatingProduct.img}
                alt=""
                className="w-16 h-16 object-cover rounded-sm"
              />
            </div>
          </div>
          <div className="absolute -top-4 -left-6 text-[#D4AF37] text-lg animate-ping">
            ✦
          </div>
          <div className="absolute -top-2 -right-6 text-[#D4AF37] text-sm animate-ping">
            ✦
          </div>
        </div>
      </div>
    );
  };

  const hasActiveFilter = Boolean(
    selectedAge || selectedSkinType || selectedConcern || ritualSourceFilter !== "official"
  );

  return (
    <div className="relative min-h-screen bg-[#FAF9F6] pb-36 font-sans overflow-hidden">
      <ToastContainer position="bottom-right" theme="dark" />
      {showAddAnimation && <AddToPackageAnimation />}

      <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-96 left-0 w-96 h-96 bg-[#023020]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 md:pt-28 relative z-10">
        {/* HERO HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-10">

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-[#023020] leading-tight mb-4">
            Your Personalized <span className="italic text-[#D4AF37]">Ritual</span>
          </h1>
          <p className="text-[#023020]/70 text-sm sm:text-base md:text-lg font-light leading-relaxed">
            Browse official Dubois Beauty bundles, explore rituals created by our community, or build and publish your own custom routine.
          </p>
        </div>

        {/* MODE SWITCHER TABS */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex p-1.5 bg-white border border-[#023020]/10 rounded-full shadow-sm">
            <button
              onClick={() => setActiveTab("prebuilt")}
              className={`px-6 sm:px-9 py-3 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] transition-all flex items-center gap-2 ${
                activeTab === "prebuilt"
                  ? "bg-[#023020] text-[#D4AF37] shadow-md"
                  : "text-[#023020]/60 hover:text-[#023020]"
              }`}
            >
               Explore Rituals
            </button>
            <button
              onClick={() => {
                setActiveTab("custom");
                if (routineStep > 5) setRoutineStep(1);
              }}
              className={`px-6 sm:px-9 py-3 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] transition-all flex items-center gap-2 ${
                activeTab === "custom"
                  ? "bg-[#023020] text-[#D4AF37] shadow-md"
                  : "text-[#023020]/60 hover:text-[#023020]"
              }`}
            >
              <FaSlidersH className="text-xs" /> Build My Own
            </button>
          </div>
        </div>

        {/* ==================== TAB 1: EXPLORE OFFICIAL & COMMUNITY RITUALS ==================== */}
        {activeTab === "prebuilt" && (
          <>
            {/* 3-STEP SKIN MATCH */}
            <div className="bg-[#023020] text-white rounded-xl border border-[#D4AF37]/40 shadow-2xl p-6 sm:p-8 lg:p-10 mb-14 relative overflow-hidden">
              <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 relative z-10">
                <div>
                  <span className="text-[#D4AF37] text-[10px] font-black tracking-[0.3em] uppercase block mb-1">
                    Interactive Skin Match
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold">
                    Choose for me in 3 quick steps
                  </h2>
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

              <div className="space-y-7 relative z-10">
                {/* STEP 1: AGE */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-6 h-6 rounded-full bg-[#D4AF37] text-[#023020] text-xs font-black flex items-center justify-center">
                      1
                    </span>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F3E2A2]">
                      Select Your Age Range
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {AGE_OPTIONS.map((age) => {
                      const active = selectedAge === age.id;
                      return (
                        <button
                          key={age.id}
                          onClick={() => setSelectedAge(active ? "" : age.id)}
                          className={`text-left p-4 rounded-lg border transition-all duration-200 ${
                            active
                              ? "bg-[#D4AF37] text-[#023020] border-[#D4AF37] shadow-lg scale-[1.02]"
                              : "bg-white/5 text-white border-white/15 hover:border-[#D4AF37]/60 hover:bg-white/10"
                          }`}
                        >
                          <div className="font-bold text-sm">{age.label}</div>
                          <div
                            className={`text-[11px] mt-0.5 ${
                              active ? "text-[#023020]/80 font-medium" : "text-white/60"
                            }`}
                          >
                            {age.sub}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* STEP 2: SKIN TYPE */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-6 h-6 rounded-full bg-[#D4AF37] text-[#023020] text-xs font-black flex items-center justify-center">
                      2
                    </span>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F3E2A2]">
                      Select Your Skin Type
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {SKIN_TYPE_OPTIONS.map((skin) => {
                      const active = selectedSkinType === skin.id;
                      return (
                        <button
                          key={skin.id}
                          onClick={() => setSelectedSkinType(active ? "" : skin.id)}
                          className={`text-left p-3.5 rounded-lg border transition-all duration-200 ${
                            active
                              ? "bg-[#D4AF37] text-[#023020] border-[#D4AF37] shadow-lg scale-[1.02]"
                              : "bg-white/5 text-white border-white/15 hover:border-[#D4AF37]/60 hover:bg-white/10"
                          }`}
                        >
                          <div className="font-bold text-sm">{skin.label}</div>
                          <div
                            className={`text-[11px] mt-0.5 leading-snug ${
                              active ? "text-[#023020]/80 font-medium" : "text-white/60"
                            }`}
                          >
                            {skin.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* STEP 3: CONCERN */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-6 h-6 rounded-full bg-[#D4AF37] text-[#023020] text-xs font-black flex items-center justify-center">
                      3
                    </span>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F3E2A2]">
                      Do You Have a Specific Concern?
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {CONCERN_OPTIONS.map((concern) => {
                      const active = selectedConcern === concern.id;
                      return (
                        <button
                          key={concern.id}
                          onClick={() => setSelectedConcern(active ? "" : concern.id)}
                          className={`text-left p-3 rounded-lg border transition-all duration-200 ${
                            active
                              ? "bg-[#D4AF37] text-[#023020] border-[#D4AF37] shadow-lg scale-[1.02]"
                              : "bg-white/5 text-white border-white/15 hover:border-[#D4AF37]/60 hover:bg-white/10"
                          }`}
                        >
                          <div className="font-bold text-xs">{concern.label}</div>
                          <div
                            className={`text-[10px] mt-0.5 leading-snug ${
                              active ? "text-[#023020]/80 font-medium" : "text-white/60"
                            }`}
                          >
                            {concern.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
                <p className="text-xs text-white/75 text-center md:text-left">
                  Still unsure? Upload a clear photo for a{" "}
                  <strong className="text-[#D4AF37]">KSh 350 Personalized Skin Analysis</strong>{" "}
                  before buying.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <a
                    href="https://www.duboisbeauty.co.ke/skin-clinic"
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 rounded-full bg-[#D4AF37] text-[#023020] text-[11px] font-bold uppercase tracking-wider hover:bg-white transition"
                  >
                    Upload Photo (KSh 350)
                  </a>
                  <a
                    href="https://wa.me/254727632051?text=Hi%20Dubois%20Beauty%2C%20please%20help%20me%20choose%20the%20best%20bundle!"
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 rounded-full border border-[#D4AF37]/60 text-[#D4AF37] text-[11px] font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-[#D4AF37]/10 transition"
                  >
                    <FaWhatsapp className="text-sm" /> 0727632051
                  </a>
                </div>
              </div>
            </div>

            {/* RESULTS HEADER + SOURCE DROPDOWN (Defaults to Dubois Official) */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#023020]">
                  {ritualSourceFilter === "community"
                    ? "Community Rituals"
                    : ritualSourceFilter === "official"
                    ? "Dubois Beauty Official Sets"
                    : "All Rituals & Bundles"}
                </h3>
                <p className="text-xs text-[#023020]/60 mt-1">
                  Showing {matchedBundles.length} of {bundles.length} sets • Includes FREE Hand Cream &amp; Printed Timetable
                </p>
              </div>

              <div className="flex items-center gap-3">
                <label
                  htmlFor="ritualFilter"
                  className="text-[11px] font-bold uppercase tracking-wider text-[#023020]/70 whitespace-nowrap"
                >
                  Show:
                </label>
                <select
                  id="ritualFilter"
                  value={ritualSourceFilter}
                  onChange={(e) => setRitualSourceFilter(e.target.value)}
                  className="bg-white border border-[#023020]/20 text-[#023020] text-xs font-bold px-4 py-2.5 rounded-lg shadow-sm focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                >
                  <option value="official">
                    Dubois Beauty Official ({bundles.length - communityCount})
                  </option>
                  <option value="all">All Rituals ({bundles.length})</option>
                  <option value="community">
                    Community Rituals — User Created ({communityCount})
                  </option>
                </select>
              </div>
            </div>

            {/* BUNDLES GRID */}
            {bundlesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-xl border border-[#023020]/10 p-5 animate-pulse"
                  >
                    <div className="h-56 bg-[#023020]/10 rounded-lg mb-4" />
                    <div className="h-5 bg-[#023020]/10 rounded w-2/3 mb-3" />
                    <div className="h-4 bg-[#023020]/5 rounded w-full mb-2" />
                    <div className="h-10 bg-[#023020]/10 rounded mt-6" />
                  </div>
                ))}
              </div>
            ) : matchedBundles.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#023020]/10 p-12 text-center shadow-sm">
                <h4 className="font-serif text-2xl text-[#023020] mb-2">
                  No rituals found for that filter
                </h4>
                <p className="text-sm text-[#023020]/65 mb-6 max-w-md mx-auto">
                  Try switching the dropdown to <strong>All Rituals</strong> or be the first to build this custom routine!
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      setSelectedAge("");
                      setSelectedSkinType("");
                      setSelectedConcern("");
                      setRitualSourceFilter("all");
                    }}
                    className="px-6 py-3 rounded-full border border-[#023020]/20 text-[#023020] text-xs font-bold uppercase tracking-wider"
                  >
                    Show All Rituals
                  </button>
                  <button
                    onClick={() => setActiveTab("custom")}
                    className="px-6 py-3 rounded-full bg-[#023020] text-[#D4AF37] text-xs font-bold uppercase tracking-wider"
                  >
                    Build My Own
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {matchedBundles.map((bundle) => {
                  const isUserCreated = bundle.isPrebuilt === false;
                  const savings =
                    (bundle.originalPrice || 0) - (bundle.discountedPrice || 0);
                  const costPerDay = Math.round((bundle.discountedPrice || 0) / 75);
                  const { rating, count } = getDisplayRating(bundle);
                  const createdAgo = formatTimeAgo(bundle.createdAt);

                  return (
                    <div
                      key={bundle._id}
                      className="group bg-white rounded-xl border border-[#023020]/10 hover:border-[#D4AF37] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col"
                    >
                      <Link
                        to={`/package/${bundle._id}`}
                        className="relative aspect-[16/10] overflow-hidden bg-[#fcfaf7] block"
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
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-1 text-[#D4AF37] text-xs">
                            <FaStar />
                            <span className="font-bold text-[#023020]">{rating}</span>
                            <span className="text-[#023020]/50 text-[11px]">
                              ({count})
                            </span>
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
                          <h3 className="font-serif text-xl font-bold text-[#023020] group-hover:text-[#D4AF37] transition-colors mb-1 line-clamp-1">
                            {bundle.name}
                          </h3>
                        </Link>

                        {isUserCreated && (
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-emerald-800 mb-2">
                            {bundle.creatorName && (
                              <span>Created by {bundle.creatorName}</span>
                            )}
                            {createdAgo && (
                              <span className="inline-flex items-center gap-1 text-[#023020]/50 font-medium">
                                • <FaClock className="text-[10px]" /> {createdAgo}
                              </span>
                            )}
                          </div>
                        )}

                        <p className="text-[#023020]/65 text-xs leading-relaxed mb-4 line-clamp-2">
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

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleAddPrebuiltPackageToCart(bundle)}
                              className="flex-1 bg-[#023020] text-[#D4AF37] py-3 rounded-lg text-[10px] font-bold tracking-[0.2em] uppercase hover:bg-[#D4AF37] hover:text-[#023020] transition-all flex items-center justify-center gap-2"
                            >
                              <FaShoppingBag /> Add to Cart
                            </button>
                            <Link
                              to={`/package/${bundle._id}`}
                              className="px-4 py-3 rounded-lg border border-[#023020]/20 text-[#023020] text-[10px] font-bold uppercase tracking-wider hover:border-[#D4AF37] transition flex items-center justify-center"
                            >
                              View
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ==================== TAB 2: PROCEDURAL GUIDED BUILDER + SAVE AS RITUAL ==================== */}
        {activeTab === "custom" && (
          <div>
            {/* 5-STEP PROGRESS BAR */}
            <div className="bg-white rounded-xl border border-[#023020]/10 shadow-sm p-4 sm:p-6 mb-8">
              <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
                {ROUTINE_STEPS.map((s) => {
                  const isActive = routineStep === s.step;
                  const isDone =
                    routineStep > s.step ||
                    selectedProducts.some((p) => p.routineStep === s.title);
                  return (
                    <button
                      key={s.key}
                      onClick={() => setRoutineStep(s.step)}
                      className={`flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                        isActive
                          ? "bg-[#023020] text-[#D4AF37] border-[#023020] shadow-md"
                          : isDone
                          ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                          : "bg-[#FAF9F6] text-[#023020]/50 border-[#023020]/10 hover:border-[#D4AF37]"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center ${
                          isActive
                            ? "bg-[#D4AF37] text-[#023020]"
                            : isDone
                            ? "bg-emerald-700 text-white"
                            : "bg-[#023020]/10 text-[#023020]/60"
                        }`}
                      >
                        {isDone && !isActive ? "✓" : s.step}
                      </span>
                      {s.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* GUIDED BANNER */}
            <div className="bg-[#023020] text-white rounded-xl p-6 sm:p-8 mb-8 border border-[#D4AF37]/40 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[#D4AF37] text-[10px] font-black uppercase tracking-[0.25em] block mb-1">
                  Guided Routine Builder • Step {routineStep} of 5
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold mb-1">
                  {currentStepConfig.heading}
                </h2>
                <p className="text-white/75 text-sm">{currentStepConfig.prompt}</p>
              </div>

              {routineStep < 5 && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {routineStep > 1 && (
                    <button
                      onClick={() => setRoutineStep((prev) => prev - 1)}
                      className="px-4 py-2.5 rounded-lg border border-white/25 text-white text-xs font-bold uppercase tracking-wider hover:bg-white/10 transition flex items-center gap-1.5"
                    >
                      <FaArrowLeft className="text-[10px]" /> Back
                    </button>
                  )}
                  <button
                    onClick={() => setRoutineStep((prev) => Math.min(5, prev + 1))}
                    className="px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#023020] text-xs font-bold uppercase tracking-wider hover:bg-white transition flex items-center gap-1.5"
                  >
                    {routineStep === 4 ? "Name & Save" : "Skip Step"}{" "}
                    <FaArrowRight className="text-[10px]" />
                  </button>
                </div>
              )}
            </div>

            {/* STEPS 1 – 4: FILTERED PRODUCT PICKER */}
            {routineStep < 5 && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white rounded-xl border border-[#023020]/10 p-4 shadow-sm">
                  <div className="relative w-full sm:w-80">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={`Search ${currentStepConfig.title.toLowerCase()}...`}
                      className="w-full pl-10 pr-4 py-2.5 bg-[#FAF9F6] border border-[#023020]/15 rounded-full text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <button
                    onClick={() => setShowAllInStep((prev) => !prev)}
                    className="text-xs font-bold text-[#023020] underline underline-offset-4 hover:text-[#D4AF37] transition"
                  >
                    {showAllInStep
                      ? `Show only ${currentStepConfig.title} options`
                      : `Browse all ${products.length} products instead`}
                  </button>
                </div>

                {isLoading ? (
                  <div className="text-center py-16 text-[#023020]/50 text-sm">
                    Loading products...
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {stepProducts.map((product) => {
                      const isSelected = selectedProducts.some(
                        (p) => p._id === product._id
                      );
                      return (
                        <div
                          key={product._id}
                          className={`group bg-white rounded-xl overflow-hidden border transition-all duration-300 flex flex-col ${
                            isSelected
                              ? "border-[#D4AF37] ring-2 ring-[#D4AF37]/30 shadow-lg"
                              : "border-[#023020]/10 hover:border-[#D4AF37] shadow-sm hover:shadow-xl"
                          }`}
                        >
                          <div className="relative aspect-[4/5] bg-[#fcfaf7] overflow-hidden">
                            <img
                              src={product.img?.[0] || product.img}
                              alt={product.title}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            {isSelected && (
                              <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#023020] text-[#D4AF37] flex items-center justify-center shadow">
                                <FaCheckCircle className="text-xs" />
                              </div>
                            )}
                          </div>
                          <div className="p-4 flex-1 flex flex-col">
                            <h5 className="text-xs font-bold text-[#023020] line-clamp-2 mb-1">
                              {product.title}
                            </h5>
                            <p className="text-sm font-bold text-[#D4AF37] mb-3">
                              KSh {getProductPrice(product).toLocaleString()}
                            </p>
                            <button
                              onClick={() =>
                                isSelected
                                  ? handleRemoveProduct(product._id)
                                  : handleAddToPackage(product)
                              }
                              className={`mt-auto w-full py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                                isSelected
                                  ? "bg-red-50 text-red-700 hover:bg-red-600 hover:text-white"
                                  : "bg-[#023020] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#023020]"
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <FaTimes /> Remove
                                </>
                              ) : (
                                <>
                                  <FaPlus /> Add {currentStepConfig.title}
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* STEP 5: NAME & SAVE COMMUNITY RITUAL -> THEN ADD TO CART */}
            {routineStep === 5 && (
              <div className="max-w-4xl mx-auto bg-white rounded-xl border border-[#023020]/10 p-6 sm:p-10 shadow-xl">
                <h2 className="font-serif text-3xl text-[#023020] mb-2 text-center">
                  Name &amp; Save Your Ritual
                </h2>
                <p className="text-xs text-[#023020]/60 text-center mb-8">
                  Your ritual will be saved under <strong>Community Rituals</strong> so other shoppers can see it, then added straight to your cart with a <strong>FREE Hand Cream</strong>.
                </p>

                {selectedProducts.length === 0 ? (
                  <div className="text-center py-10">
                    <p className="text-sm text-[#023020]/60 mb-5">
                      You haven't selected any products yet. Let's start with a cleanser!
                    </p>
                    <button
                      onClick={() => setRoutineStep(1)}
                      className="px-6 py-3 rounded-lg bg-[#023020] text-[#D4AF37] text-xs font-bold uppercase tracking-wider"
                    >
                      Start Step 1: Cleanser
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSaveAndAddCustomRitual} className="space-y-6">
                    <div className="divide-y divide-[#023020]/10 border border-[#023020]/10 rounded-lg px-4 bg-[#FAF9F6]">
                      {selectedProducts.map((p) => (
                        <div key={p._id} className="flex items-center gap-4 py-3">
                          <img
                            src={p.img?.[0] || p.img}
                            alt={p.title}
                            className="w-14 h-16 object-cover rounded-md bg-white"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[#023020]/5 text-[#023020] mb-0.5">
                              {p.routineStep || "Routine Item"}
                            </span>
                            <h4 className="text-sm font-bold text-[#023020] truncate">
                              {p.title}
                            </h4>
                            <p className="text-xs text-[#D4AF37] font-bold">
                              KSh {getProductPrice(p).toLocaleString()}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveProduct(p._id)}
                            className="text-xs text-red-700 font-bold uppercase tracking-wider hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={creatorName}
                          onChange={(e) => setCreatorName(e.target.value)}
                          placeholder="e.g., Wanjiku Mwangi"
                          className="w-full border border-[#023020]/20 px-4 py-2.5 text-sm rounded-lg focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                          Name of Your Ritual *
                        </label>
                        <input
                          type="text"
                          required
                          value={customRitualName}
                          onChange={(e) => setCustomRitualName(e.target.value)}
                          placeholder="e.g., Wanjiku's Daily Glass Glow"
                          className="w-full border border-[#023020]/20 px-4 py-2.5 text-sm rounded-lg focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                        Short Description (Why you chose these products)
                      </label>
                      <textarea
                        rows="2"
                        value={customDescription}
                        onChange={(e) => setCustomDescription(e.target.value)}
                        placeholder="e.g., Simple morning & night routine for smooth, hydrated melanin skin..."
                        className="w-full border border-[#023020]/20 px-4 py-2.5 text-sm rounded-lg focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-2">
                        Choose Your Ritual Cover Photo
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {USER_PRESET_IMAGES.map((preset) => {
                          const selected = customImage === preset.url;
                          return (
                            <button
                              type="button"
                              key={preset.url}
                              onClick={() => setCustomImage(preset.url)}
                              className={`relative rounded-xl overflow-hidden border-2 transition-all text-left ${
                                selected
                                  ? "border-[#D4AF37] ring-2 ring-[#D4AF37]/40 shadow-md"
                                  : "border-[#023020]/10 hover:border-[#D4AF37]/50"
                              }`}
                            >
                              <img
                                src={preset.url}
                                alt={preset.label}
                                className="w-full h-36 object-cover"
                              />
                              <div className="p-2.5 bg-white flex items-center justify-between text-xs font-bold text-[#023020]">
                                <span>{preset.label}</span>
                                {selected && <FaCheckCircle className="text-[#D4AF37]" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-2">
                        Age Range
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {AGE_OPTIONS.map((a) => (
                          <button
                            type="button"
                            key={a.id}
                            onClick={() => setCustomAgeBracket(a.id)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold border transition ${
                              customAgeBracket === a.id
                                ? "bg-[#023020] text-[#D4AF37] border-[#023020]"
                                : "bg-[#FAF9F6] text-[#023020]/70 border-[#023020]/15"
                            }`}
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-2">
                        Skin Type(s)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {SKIN_TYPE_OPTIONS.map((st) => {
                          const active = customSkinTypes.includes(st.id);
                          return (
                            <button
                              type="button"
                              key={st.id}
                              onClick={() => toggleCustomMulti(setCustomSkinTypes, st.id)}
                              className={`px-4 py-2 rounded-lg text-xs font-bold border transition ${
                                active
                                  ? "bg-[#023020] text-[#D4AF37] border-[#023020]"
                                  : "bg-[#FAF9F6] text-[#023020]/70 border-[#023020]/15"
                              }`}
                            >
                              {st.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                        Specific Concern(s)
                      </label>
                      <p className="text-[11px] text-[#023020]/55 mb-2">
                        If none are selected, it automatically defaults to <strong>Glow</strong>.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {CONCERN_OPTIONS.map((c) => {
                          const active = customConcerns.includes(c.id);
                          return (
                            <button
                              type="button"
                              key={c.id}
                              onClick={() => toggleCustomMulti(setCustomConcerns, c.id)}
                              className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition ${
                                active
                                  ? "bg-[#D4AF37] text-[#023020] border-[#D4AF37]"
                                  : "bg-[#FAF9F6] text-[#023020]/70 border-[#023020]/15"
                              }`}
                            >
                              {c.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-[#FAF9F6] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#023020]/10">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#023020]/50">
                          Total ({selectedProducts.length} items)
                        </p>
                        <p className="text-3xl font-serif font-bold text-[#023020]">
                          KSh {getPackageTotal().toLocaleString()}
                        </p>
                      </div>
                      <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full self-start sm:self-auto">
                        + FREE Hand Cream Included
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={() => setRoutineStep(1)}
                        className="flex-1 py-3.5 rounded-lg border border-[#023020]/20 text-[#023020] text-xs font-bold uppercase tracking-wider"
                      >
                        Edit Products
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingRitual}
                        className="flex-[2] py-3.5 rounded-lg bg-[#023020] text-[#D4AF37] text-xs font-black uppercase tracking-[0.2em] hover:bg-[#D4AF37] hover:text-[#023020] transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
                      >
                        <FaShoppingBag />{" "}
                        {isSavingRitual
                          ? "Saving Ritual..."
                          : "Save Ritual & Add to Cart"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* FLOATING DOCK */}
      {selectedProducts.length > 0 && activeTab === "custom" && routineStep < 5 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#023020]/95 backdrop-blur-md border-t-2 border-[#D4AF37]/50 shadow-2xl p-4">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 overflow-x-auto max-w-full pb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] whitespace-nowrap">
                {selectedProducts.length} Added:
              </span>
              {selectedProducts.map((p) => (
                <div
                  key={p._id}
                  className="relative flex-shrink-0 w-11 h-12 rounded-md overflow-hidden border border-[#D4AF37]/40 bg-white"
                  title={p.title}
                >
                  <img
                    src={p.img?.[0] || p.img}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleRemoveProduct(p._id)}
                    className="absolute top-0 right-0 bg-red-600 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-bl"
                    title="Remove"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
              <div className="text-left sm:text-right">
                <p className="text-[9px] uppercase tracking-wider text-white/60">
                  Running Total
                </p>
                <p className="text-xl font-serif font-bold text-[#D4AF37]">
                  KSh {getPackageTotal().toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setRoutineStep(5)}
                className="px-6 py-3 rounded-lg bg-[#D4AF37] text-[#023020] text-xs font-black uppercase tracking-wider hover:bg-white transition flex items-center gap-2 whitespace-nowrap"
              >
                Name &amp; Save <FaArrowRight />
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fly-to-bag {
          0% {
            transform: translate(-50%, -80px) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, 30px) scale(0.4);
            opacity: 0;
          }
        }
        .animate-fly-to-bag {
          animation: fly-to-bag 0.85s ease-in-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Packages;