import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { userRequest } from "../requestMethods";
import { useDispatch, useSelector } from "react-redux";
import { addProduct } from "../redux/cartRedux";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaShoppingBag,
  FaCheckCircle,
  FaStar,
  FaGift,
  FaWhatsapp,
  FaLock,
} from "react-icons/fa";

const BundleDetail = () => {
  const location = useLocation();
  const id = location.pathname.split("/")[2];

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Check logged-in user from Redux (with safe fallback)
  const currentUser = useSelector((state) => state.user?.currentUser);

  const [bundle, setBundle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [quantity, setQuantity] = useState(1);

  // Review Form State
  const [rating, setRating] = useState(5);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewerLocation, setReviewerLocation] = useState("Nairobi, KE");
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    if (currentUser?.name || currentUser?.username) {
      setReviewerName(currentUser.name || currentUser.username);
    }
  }, [currentUser]);

  useEffect(() => {
    const getBundle = async () => {
      setIsLoading(true);
      try {
        const res = await userRequest.get(`/bundles/${id}`);
        setBundle(res.data);
      } catch (error) {
        toast.error("Collection not found");
      } finally {
        setIsLoading(false);
      }
    };
    getBundle();
  }, [id]);

  const handleAddToCart = () => {
    if (!bundle) return;
    if (bundle.products && bundle.products.length > 0) {
      bundle.products.forEach((product) => {
        dispatch(
          addProduct({
            ...product,
            _id: product.productId || product._id,
            quantity: quantity,
            price: product.discountedPrice || product.originalPrice,
          })
        );
      });
    } else {
      dispatch(
        addProduct({
          _id: bundle._id,
          title: bundle.name,
          img: [bundle.image],
          price: bundle.discountedPrice || bundle.originalPrice,
          quantity: quantity,
          isBundle: true,
        })
      );
    }
    toast.success("Collective added to your ritual");
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    // Redirect to login if user is not signed in
    if (!currentUser) {
      toast.info("Please log in first to share a review.");
      setTimeout(() => {
        navigate("/login", { state: { from: location.pathname } });
      }, 1000);
      return;
    }

    if (!reviewComment.trim()) {
      toast.warn("Please share a short comment about this bundle.");
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await userRequest.post(`/bundles/${id}/reviews`, {
        name: reviewerName.trim() || currentUser.name || currentUser.username || "Verified Client",
        location: reviewerLocation.trim() || "Kenya",
        rating,
        comment: reviewComment.trim(),
      });
      setBundle((prev) => ({
        ...prev,
        averageRating: res.data.averageRating,
        numReviews: res.data.numReviews,
        reviews: res.data.reviews,
      }));
      setReviewComment("");
      setRating(5);
      toast.success("Thank you! Your review has been published.");
    } catch (err) {
      if (err.response?.status === 401) {
        toast.info("Session expired. Redirecting to login...");
        navigate("/login", { state: { from: location.pathname } });
      } else {
        toast.error(err.response?.data?.message || "Could not submit review.");
      }
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!bundle) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-3xl font-serif text-[#023020] mb-4">Bundle Not Found</h2>
        <Link to="/packages" className="text-[#D4AF37] underline text-sm uppercase tracking-widest">
          Back to All Bundles
        </Link>
      </div>
    );
  }

  const savings = (bundle.originalPrice || 0) - (bundle.discountedPrice || 0);
  const costPerDay = Math.round((bundle.discountedPrice || 0) / 75);

  return (
    <div className="min-h-screen bg-white pt-24 pb-20 relative">
      <ToastContainer theme="dark" />
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-6 mb-10 relative z-10">
        <nav className="flex space-x-3 text-[10px] font-bold tracking-[0.3em] uppercase text-[#023020]/40">
          <Link to="/" className="hover:text-[#D4AF37]">Boutique</Link>
          <span>/</span>
          <Link to="/packages" className="hover:text-[#D4AF37]">Collectives</Link>
          <span>/</span>
          <span className="text-[#023020]">{bundle.name}</span>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Left: Full-Color Hero Image */}
          <div className="space-y-6">
            <div className="relative group aspect-[16/10] overflow-hidden bg-[#f9f9f9] border border-[#023020]/5 shadow-2xl">
              <img
                src={bundle.image}
                alt={bundle.name}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              {bundle.badge && (
                <div className="absolute top-0 left-0 bg-[#D4AF37] text-[#023020] px-6 py-2.5 text-[10px] font-black tracking-widest uppercase">
                  {bundle.badge}
                </div>
              )}
              <div className="absolute bottom-3 left-3 bg-[#023020]/95 text-[#D4AF37] px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-2">
                <FaGift /> {bundle.bonusGift || "+ FREE Hand Cream & Timetable"}
              </div>
            </div>
            <div className="flex gap-4 items-center justify-center py-4 border-y border-[#023020]/10">
              <span className="text-[9px] font-black tracking-[0.3em] uppercase text-[#023020]/50">
                Safe for Melanin • Zero Harsh Bleaching
              </span>
              <div className="w-1.5 h-1.5 bg-[#D4AF37] rounded-full"></div>
              <span className="text-[9px] font-black tracking-[0.3em] uppercase text-[#023020]/50">
                Nairobi, Kenya
              </span>
            </div>
          </div>

          {/* Right: Curated Details */}
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2 text-[#D4AF37] text-sm mb-3">
              {[1, 2, 3, 4, 5].map((s) => (
                <FaStar
                  key={s}
                  className={s <= Math.round(bundle.averageRating || 5) ? "text-[#D4AF37]" : "text-gray-300"}
                />
              ))}
              <span className="text-xs font-bold text-[#023020] ml-1">
                {bundle.averageRating || 4.8} ({bundle.numReviews || bundle.reviews?.length || 0} reviews)
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {bundle.sku && (
                <span className="text-[10px] font-black tracking-widest uppercase px-2.5 py-1 bg-[#023020] text-[#D4AF37] rounded-sm">
                  {bundle.sku}
                </span>
              )}
              {bundle.ageBracket && (
                <span className="text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 bg-[#D4AF37]/20 text-[#023020] rounded-sm">
                  {bundle.ageBracket === "All Ages" ? "All Ages" : `${bundle.ageBracket} Years`}
                </span>
              )}
            </div>

            <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#023020] leading-tight mb-5">
              {bundle.name}
            </h1>
            <p className="text-[#023020]/70 text-base font-light leading-relaxed mb-8 italic">
              "{bundle.description}"
            </p>

            <div className="bg-[#fcfaf7] border border-[#023020]/10 p-8 mb-8 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-[#D4AF37]"></div>
              <div className="flex items-baseline gap-4 mb-1">
                <span className="text-4xl font-bold text-[#023020]">
                  Ksh {(bundle.discountedPrice || 0).toLocaleString()}
                </span>
                {savings > 0 && (
                  <span className="text-[#023020]/30 line-through text-lg italic">
                    Ksh {(bundle.originalPrice || 0).toLocaleString()}
                  </span>
                )}
              </div>
              <p className="text-xs text-emerald-900 font-semibold mb-6">
                Lasts ~2–3 months (~KSh {costPerDay}/day) •{" "}
                {savings > 0 ? `You save KSh ${savings.toLocaleString()}` : "Includes FREE Hand Cream"}
              </p>

              <div className="flex items-center gap-6 mb-8">
                <div className="flex items-center border border-[#023020]/20 rounded-full px-5 py-2 bg-white">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="text-[#023020] font-bold"
                  >
                    -
                  </button>
                  <span className="px-6 font-bold text-[#023020] text-sm">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="text-[#023020] font-bold"
                  >
                    +
                  </button>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Only {bundle.stockLeft || 5} DB gift bags left this week
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-[#023020] text-[#D4AF37] py-4 font-bold text-[11px] tracking-[0.3em] uppercase hover:bg-[#05402a] transition-all shadow-xl flex items-center justify-center gap-3"
                >
                  <FaShoppingBag /> Add to Ritual
                </button>
                <button
                  onClick={() => navigate("/cart")}
                  className="flex-1 border border-[#023020]/20 text-[#023020] py-4 font-bold text-[11px] tracking-[0.3em] uppercase hover:bg-[#f9f5f0] transition-all"
                >
                  Acquire Now
                </button>
              </div>

              <a
                href={`https://wa.me/254727632051?text=Hi%20Dubois%20Beauty%2C%20I%20have%20a%20question%20about%20${encodeURIComponent(
                  bundle.name
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 border border-[#D4AF37] text-[#023020] text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#D4AF37]/10 transition"
              >
                <FaWhatsapp className="text-emerald-700 text-sm" /> Ask on WhatsApp Before Ordering (0727632051)
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#023020]/5">
              {[
                "FREE Hand Cream Included",
                "Printed AM/PM Timetable",
                "Authentic Active Ingredients",
                "KSh 350 Skin Clinic Available",
              ].map((text) => (
                <div
                  key={text}
                  className="flex items-center gap-2 text-[10px] font-bold tracking-wider uppercase text-[#023020]/60"
                >
                  <FaCheckCircle className="text-[#D4AF37] flex-shrink-0" /> {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Technical Tabs */}
        <div className="mt-24">
          <div className="flex justify-center border-b border-[#023020]/10">
            {["overview", "products", "reviews"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-5 px-8 md:px-12 text-[10px] font-bold tracking-[0.4em] uppercase transition-all relative ${
                  activeTab === tab ? "text-[#023020]" : "text-[#023020]/30 hover:text-[#023020]/60"
                }`}
              >
                {tab === "reviews"
                  ? `reviews (${bundle.numReviews || bundle.reviews?.length || 0})`
                  : tab}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#D4AF37]"></div>
                )}
              </button>
            ))}
          </div>

          <div className="py-14 max-w-4xl mx-auto">
            {activeTab === "overview" && (
              <div className="space-y-10 text-center">
                <h3 className="text-3xl font-serif text-[#023020]">Collective Architecture</h3>
                <p className="text-[#023020]/70 leading-relaxed font-light text-base">
                  Every product category in {bundle.name} is matched to work in synergy with no unnecessary toners—saving you cost while delivering clear AM and PM results. Exact brands (SADOER, Dr. Rashel, KORMESIC, DR. DESS) may vary by availability while keeping the same active ingredients.
                </p>
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="p-7 bg-[#fcfaf7] border border-[#023020]/5">
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] mb-3">
                      Targeted Concerns
                    </h5>
                    <div className="flex flex-wrap justify-center gap-2">
                      {bundle.concern?.map((c) => (
                        <span
                          key={c}
                          className="text-xs text-[#023020] px-4 py-1.5 border border-[#023020]/10 bg-white"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="p-7 bg-[#fcfaf7] border border-[#023020]/5">
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] mb-3">
                      Skin Compatibility
                    </h5>
                    <div className="flex flex-wrap justify-center gap-2">
                      {bundle.skintype?.map((s) => (
                        <span
                          key={s}
                          className="text-xs text-[#023020] px-4 py-1.5 border border-[#023020]/10 bg-white uppercase tracking-tighter"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "products" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {(bundle.products || []).map((p, i) => (
                  <div
                    key={i}
                    className="flex gap-5 items-center p-5 border border-[#023020]/10 hover:border-[#D4AF37]/40 transition-all group"
                  >
                    <div className="w-24 h-28 overflow-hidden flex-shrink-0 bg-[#fcfaf7]">
                      <img
                        src={p.img?.[0] || p.img}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        alt={p.title}
                      />
                    </div>
                    <div>
                      <h4 className="font-serif text-lg text-[#023020] mb-1">{p.title}</h4>
                      <p className="text-[10px] text-[#023020]/40 uppercase tracking-widest mb-2">
                        Step {i + 1}
                      </p>
                      <span className="text-sm font-bold text-[#D4AF37]">
                        Valued separately: Ksh {(p.originalPrice || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-12">
                <div className="flex flex-col items-center bg-[#fcfaf7] p-8 border border-[#023020]/10">
                  <span className="text-5xl font-serif text-[#023020] mb-2">
                    {bundle.averageRating || 4.8}
                  </span>
                  <div className="flex gap-1 text-[#D4AF37] text-lg mb-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <FaStar
                        key={s}
                        className={s <= Math.round(bundle.averageRating || 5) ? "text-[#D4AF37]" : "text-gray-300"}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-black tracking-widest uppercase text-[#023020]/50">
                    Based on {bundle.numReviews || bundle.reviews?.length || 0} Client Testimonials
                  </span>
                </div>

                {/* Review Form (Checks Login First) */}
                {currentUser ? (
                  <form
                    onSubmit={handleSubmitReview}
                    className="bg-white border border-[#D4AF37]/40 p-8 shadow-sm space-y-5"
                  >
                    <h4 className="font-serif text-2xl text-[#023020]">Share Your Experience</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#023020]/60 mr-2">
                        Your Rating:
                      </span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setRating(star)}
                          className="text-2xl focus:outline-none"
                        >
                          <FaStar className={star <= rating ? "text-[#D4AF37]" : "text-gray-300"} />
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Your Name (e.g., Wanjiku M.)"
                        value={reviewerName}
                        onChange={(e) => setReviewerName(e.target.value)}
                        className="border border-[#023020]/20 p-3 text-sm focus:border-[#D4AF37] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Location (e.g., Juja / Nairobi)"
                        value={reviewerLocation}
                        onChange={(e) => setReviewerLocation(e.target.value)}
                        className="border border-[#023020]/20 p-3 text-sm focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <textarea
                      rows="3"
                      required
                      placeholder="Tell other people what you think of this bundle..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="w-full border border-[#023020]/20 p-3 text-sm focus:border-[#D4AF37] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="bg-[#023020] text-[#D4AF37] px-8 py-3 text-xs font-bold uppercase tracking-[0.25em] hover:bg-[#D4AF37] hover:text-[#023020] transition"
                    >
                      {isSubmittingReview ? "Publishing..." : "Submit Review"}
                    </button>
                  </form>
                ) : (
                  <div className="bg-[#fcfaf7] border border-[#D4AF37]/40 p-8 text-center space-y-4">
                    <FaLock className="text-2xl text-[#D4AF37] mx-auto" />
                    <h4 className="font-serif text-2xl text-[#023020]">
                      Log In to Leave a Review
                    </h4>
                    <p className="text-sm text-[#023020]/65 max-w-md mx-auto">
                      Tell other people what you think of this bundle. Please sign in to your Dubois Beauty account first.
                    </p>
                    <button
                      onClick={() => navigate("/login", { state: { from: location.pathname } })}
                      className="bg-[#023020] text-[#D4AF37] px-8 py-3 text-xs font-bold uppercase tracking-[0.25em] hover:bg-[#D4AF37] hover:text-[#023020] transition"
                    >
                      Go to Login
                    </button>
                  </div>
                )}

                {/* Reviews List */}
                <div className="space-y-5">
                  {(bundle.reviews || []).map((rev, idx) => (
                    <div key={rev._id || idx} className="p-6 border border-[#023020]/10 bg-[#fcfaf7]">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex gap-1 text-[#D4AF37] text-xs">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <FaStar
                              key={s}
                              className={s <= Math.round(rev.rating) ? "text-[#D4AF37]" : "text-gray-300"}
                            />
                          ))}
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-900">
                          ✓ Verified Client
                        </span>
                      </div>
                      <p className="italic font-light text-[#023020]/80 mb-3">"{rev.comment}"</p>
                      <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#D4AF37]">
                        — {rev.name} • {rev.location || "Kenya"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BundleDetail;