import { useState, useEffect, useMemo } from "react";
import { useParams, useLocation, Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { userRequest } from "../requestMethods";
import { addProduct } from "../redux/cartRedux";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaStar,
  FaGift,
  FaShoppingBag,
  FaWhatsapp,
  FaCheckCircle,
  FaArrowLeft,
  FaYoutube,
  FaUsers,
  FaShareAlt,
} from "react-icons/fa";

const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match
    ? `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0`
    : null;
};

const isValidObjectId = (value) => /^[a-fA-F0-9]{24}$/.test(String(value || ""));

const BundleDetail = () => {
  const params = useParams();
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Extract ID from route params OR fallback to the last URL segment (/package/:id)
  const bundleId = useMemo(() => {
    const fromParams = params.id || params.bundleId || params.slug;
    if (fromParams && fromParams !== "undefined") return fromParams;

    const segments = location.pathname.split("/").filter(Boolean);
    const lastSegment = segments[segments.length - 1];
    return lastSegment && lastSegment !== "undefined" ? lastSegment : null;
  }, [params.id, params.bundleId, params.slug, location.pathname]);

  const [bundle, setBundle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [reviewForm, setReviewForm] = useState({
    name: "",
    location: "Nairobi, KE",
    rating: 5,
    comment: "",
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchBundle = async () => {
      if (!bundleId || !isValidObjectId(bundleId)) {
        setErrorMsg("Invalid bundle ID in the link.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrorMsg("");
      try {
        const res = await userRequest.get(`/bundles/${bundleId}`);
        setBundle(res.data);
      } catch (error) {
        const msg =
          error.response?.data?.message || "Could not load bundle details.";
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchBundle();
  }, [bundleId]);

  const handleAddToCart = () => {
    if (!bundle) return;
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

  const handleShareToWhatsApp = () => {
    if (!bundle) return;
    const shareUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `https://duboisbeauty.co.ke/package/${bundle._id}`;
    const price = Number(bundle.discountedPrice || bundle.originalPrice || 0);
    const savedAmount = Math.max(
      0,
      Number(bundle.originalPrice || 0) - Number(bundle.discountedPrice || 0)
    );

    const message = [
      `Check out this skincare bundle from *Dubois Beauty*! ✨`,
      ``,
      `*${bundle.name}*`,
      `Price: *KSh ${price.toLocaleString()}*${
        savedAmount > 0 ? ` (Save KSh ${savedAmount.toLocaleString()}!)` : ""
      }`,
      ``,
      `View details & order here: ${shareUrl}`,
    ].join("\n");

    const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappShareUrl, "_blank", "noopener,noreferrer");
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!bundleId || !reviewForm.comment.trim()) {
      toast.warn("Please write a short comment.");
      return;
    }
    setIsSubmittingReview(true);
    try {
      const res = await userRequest.post(
        `/bundles/${bundleId}/reviews`,
        reviewForm
      );
      setBundle((prev) => ({
        ...prev,
        reviews: res.data.reviews,
        averageRating: res.data.averageRating,
        numReviews: res.data.numReviews,
      }));
      setReviewForm({
        name: "",
        location: "Nairobi, KE",
        rating: 5,
        comment: "",
      });
      toast.success("Thank you for your review!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Please log in to submit a review."
      );
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!bundle) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center px-6 text-center">
        <h2 className="text-3xl font-serif font-bold text-[#023020] mb-2">
          Bundle Not Found
        </h2>
        {errorMsg && (
          <p className="text-sm text-[#023020]/65 mb-5">{errorMsg}</p>
        )}
        <button
          onClick={() => navigate("/packages")}
          className="px-6 py-3 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider"
        >
          Back to Bundles
        </button>
      </div>
    );
  }

  const embedUrl = getYouTubeEmbedUrl(bundle.videoUrl);
  const savings = (bundle.originalPrice || 0) - (bundle.discountedPrice || 0);
  const isUserCreated = bundle.isPrebuilt === false;
  const rating = bundle.numReviews > 0 ? bundle.averageRating || 4.5 : 4.5;
  const reviewCount = bundle.numReviews > 0 ? bundle.numReviews : 1;

  return (
    <div className="min-h-screen bg-[#FAF9F6] pt-28 pb-20 px-4 sm:px-6 lg:px-8 font-sans">
      <ToastContainer position="bottom-right" theme="dark" />

      <div className="max-w-6xl mx-auto space-y-12">
        <Link
          to="/packages"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#023020] hover:text-[#D4AF37] transition"
        >
          <FaArrowLeft /> Back to All Rituals
        </Link>

        {/* Top Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* Hero Image */}
          <div className="relative rounded-xl overflow-hidden border border-[#023020]/10 shadow-xl bg-white">
            <img
              src={bundle.image}
              alt={bundle.name}
              className="w-full aspect-[4/3] object-cover"
            />
            {isUserCreated ? (
              <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-white/95 text-[#023020] border border-[#D4AF37] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow">
                <FaUsers className="text-[#D4AF37]" /> Community Ritual
              </span>
            ) : (
              bundle.badge && (
                <span className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-[#D4AF37] text-[#023020] text-[10px] font-black uppercase tracking-widest shadow">
                  {bundle.badge}
                </span>
              )
            )}
          </div>

          {/* Bundle Info & CTA */}
          <div className="bg-white rounded-xl border border-[#023020]/10 p-6 sm:p-8 shadow-lg space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[#D4AF37] text-sm">
                <FaStar />
                <span className="font-bold text-[#023020]">{rating}</span>
                <span className="text-[#023020]/50 text-xs">
                  ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                </span>
              </div>
              {bundle.ageBracket && (
                <span className="px-3 py-1 rounded-full bg-[#023020]/5 text-[#023020] text-[10px] font-bold uppercase tracking-wider">
                  {bundle.ageBracket === "All Ages"
                    ? "All Ages"
                    : `${bundle.ageBracket} yrs`}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#023020]">
              {bundle.name}
            </h1>

            {isUserCreated && bundle.creatorName && (
              <p className="text-xs font-bold text-emerald-800">
                Created by {bundle.creatorName}
              </p>
            )}

            <p className="text-sm text-[#023020]/75 leading-relaxed">
              {bundle.description}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {(bundle.skintype || []).map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-sm bg-[#023020]/5 text-[#023020] text-[11px] font-bold"
                >
                  {s}
                </span>
              ))}
              {(bundle.concern || ["Glow"]).map((c) => (
                <span
                  key={c}
                  className="px-2.5 py-1 rounded-sm bg-[#D4AF37]/20 text-[#023020] text-[11px] font-bold"
                >
                  {c}
                </span>
              ))}
            </div>

            {/* Price */}
            <div className="pt-4 border-t border-[#023020]/10">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-[#023020]">
                  KSh {(bundle.discountedPrice || 0).toLocaleString()}
                </span>
                {savings > 0 && (
                  <span className="text-base line-through text-[#023020]/35">
                    KSh {(bundle.originalPrice || 0).toLocaleString()}
                  </span>
                )}
                {savings > 0 && (
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    Save KSh {savings.toLocaleString()}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#023020]/60 mt-1 flex items-center gap-1.5">
                <FaGift className="text-[#D4AF37]" />
                {bundle.bonusGift ||
                  "FREE Luxury Hand Cream + Printed AM/PM Routine Timetable"}
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleAddToCart}
                className="w-full bg-[#023020] text-[#D4AF37] py-4 rounded-lg text-xs font-black uppercase tracking-[0.2em] hover:bg-[#D4AF37] hover:text-[#023020] transition flex items-center justify-center gap-2 shadow-lg"
              >
                <FaShoppingBag /> Add Bundle to Cart
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`https://wa.me/254727632051?text=${encodeURIComponent(
                    `Hi Dubois Beauty! I have a question about the "${bundle.name}" bundle.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3.5 rounded-lg border border-emerald-700 text-emerald-800 text-xs font-bold uppercase tracking-wider hover:bg-emerald-50 transition flex items-center justify-center gap-2"
                >
                  <FaWhatsapp className="text-base" /> Ask on WhatsApp
                </a>

                <button
                  type="button"
                  onClick={handleShareToWhatsApp}
                  className="px-5 py-3.5 rounded-lg bg-[#25D366] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#1ebe5d] transition flex items-center justify-center gap-2 shadow"
                >
                  <FaShareAlt className="text-xs" /> Share on WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* YOUTUBE "HOW TO USE" VIDEO SECTION */}
        {embedUrl && (
          <div className="bg-[#023020] p-6 sm:p-8 rounded-2xl border border-[#D4AF37]/40 shadow-2xl">
            <div className="text-center mb-5">
              <span className="inline-flex items-center gap-2 text-[#D4AF37] text-[10px] font-black uppercase tracking-[0.3em] mb-1">
                <FaYoutube className="text-sm text-red-500" /> Step-by-Step Guide
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                How to Use This Ritual
              </h2>
            </div>
            <div className="aspect-video w-full max-w-4xl mx-auto overflow-hidden rounded-xl bg-black border border-[#D4AF37]/30 shadow-lg">
              <iframe
                src={embedUrl}
                title={`${bundle.name} How-To Video`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
          </div>
        )}

        {/* Included Products */}
        {bundle.products?.length > 0 && (
          <div className="bg-white rounded-xl border border-[#023020]/10 p-6 sm:p-8 shadow-sm">
            <h2 className="text-2xl font-serif font-bold text-[#023020] mb-6">
              What&apos;s Inside ({bundle.products.length} Items)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {bundle.products.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-4 p-4 rounded-lg border border-[#023020]/10 bg-[#FAF9F6]"
                >
                  <img
                    src={
                      Array.isArray(item.img)
                        ? item.img[0]
                        : item.img || item.productId?.img?.[0]
                    }
                    alt={item.title}
                    className="w-16 h-20 object-cover rounded-md bg-white shrink-0"
                  />
                  <div className="min-w-0">
                    {item.routineStep && (
                      <span className="inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[#023020] text-[#D4AF37] mb-1">
                        {item.routineStep}
                      </span>
                    )}
                    <h4 className="text-sm font-bold text-[#023020] line-clamp-2">
                      {item.title || item.productId?.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Customer Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-xl border border-[#023020]/10 p-6 sm:p-8 shadow-sm space-y-5">
            <h2 className="text-2xl font-serif font-bold text-[#023020]">
              Client Reviews ({reviewCount})
            </h2>
            {bundle.reviews?.length > 0 ? (
              <div className="space-y-4">
                {bundle.reviews.map((rev, i) => (
                  <div
                    key={rev._id || i}
                    className="p-4 rounded-lg bg-[#FAF9F6] border border-[#023020]/10"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-sm text-[#023020] flex items-center gap-1.5">
                        {rev.name}
                        <FaCheckCircle className="text-emerald-700 text-xs" />
                      </span>
                      <span className="text-[#D4AF37] text-xs font-bold flex items-center gap-1">
                        <FaStar /> {rev.rating}
                      </span>
                    </div>
                    <p className="text-xs text-[#023020]/75 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#023020]/60">
                Be the first to leave a review for this ritual!
              </p>
            )}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="bg-white rounded-xl border border-[#023020]/10 p-6 shadow-sm space-y-4 h-fit"
          >
            <h3 className="text-lg font-serif font-bold text-[#023020]">
              Leave a Review
            </h3>
            <input
              type="text"
              placeholder="Your Name"
              value={reviewForm.name}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, name: e.target.value })
              }
              className="w-full px-3 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
            />
            <select
              value={reviewForm.rating}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, rating: Number(e.target.value) })
              }
              className="w-full px-3 py-2.5 border border-[#023020]/20 rounded-sm text-sm bg-white focus:outline-none focus:border-[#D4AF37]"
            >
              <option value={5}>5 Stars — Loved It</option>
              <option value={4}>4 Stars — Very Good</option>
              <option value={3}>3 Stars — Good</option>
              <option value={2}>2 Stars — Fair</option>
              <option value={1}>1 Star — Needs Improvement</option>
            </select>
            <textarea
              rows="3"
              required
              placeholder="Share your experience with this bundle..."
              value={reviewForm.comment}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, comment: e.target.value })
              }
              className="w-full px-3 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
            />
            <button
              type="submit"
              disabled={isSubmittingReview}
              className="w-full py-3 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition disabled:opacity-60"
            >
              {isSubmittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BundleDetail;