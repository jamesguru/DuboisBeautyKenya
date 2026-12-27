import { useState } from "react";
import { useDispatch } from "react-redux";
import { addProduct } from "../redux/cartRedux";
import { showAverageRating } from "./Ratings";

const SPARKLES = [
  { id: 1, x: "-48px", y: "-38px", size: 14, color: "#D4AF37", delay: "0ms" },
  { id: 2, x: "-22px", y: "-52px", size: 10, color: "#023020", delay: "40ms" },
  { id: 3, x: "6px", y: "-58px", size: 16, color: "#D4AF37", delay: "20ms" },
  { id: 4, x: "32px", y: "-46px", size: 11, color: "#D4AF37", delay: "60ms" },
  { id: 5, x: "52px", y: "-30px", size: 13, color: "#023020", delay: "30ms" },
  { id: 6, x: "-56px", y: "-6px", size: 10, color: "#D4AF37", delay: "50ms" },
  { id: 7, x: "58px", y: "-4px", size: 11, color: "#D4AF37", delay: "10ms" },
  { id: 8, x: "-34px", y: "26px", size: 12, color: "#D4AF37", delay: "45ms" },
  { id: 9, x: "34px", y: "28px", size: 10, color: "#023020", delay: "35ms" },
];

const Product = ({ product }) => {
  const dispatch = useDispatch();

  const hasWholesale =
    Number(product.wholesalePrice) > 0 &&
    Number(product.wholesaleMinimumQuantity) > 0;

  const minWholesaleQty = hasWholesale
    ? Number(product.wholesaleMinimumQuantity)
    : 0;

  const [quantity, setQuantity] = useState(1);
  const [showSparkles, setShowSparkles] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isWholesaleActive = hasWholesale && quantity >= minWholesaleQty;
  const retailPrice = Number(product.discountedPrice || product.originalPrice || 0);
  const unitPrice = isWholesaleActive ? Number(product.wholesalePrice) : retailPrice;

  const calculateDiscountPercentage = () => {
    if (product.originalPrice && product.discountedPrice) {
      const discount =
        ((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100;
      return Math.round(discount);
    }
    return 0;
  };

  const discountPercentage = calculateDiscountPercentage();

  const handleQtyChange = (e, nextQty) => {
    e.preventDefault();
    e.stopPropagation();
    setQuantity(Math.max(1, nextQty));
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;

    dispatch(
      addProduct({
        ...product,
        quantity,
        price: unitPrice,
        isWholesale: isWholesaleActive,
      })
    );

    // Trigger sparkle burst
    setShowSparkles(false);
    setJustAdded(true);
    setTimeout(() => setShowSparkles(true), 10);
    setTimeout(() => setShowSparkles(false), 850);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className="group relative flex flex-col items-center bg-white overflow-visible transition-all duration-500 cursor-pointer border border-[#f0f0f0] hover:border-[#D4AF37]/30 hover:shadow-[0_20px_40px_rgba(2,48,32,0.08)]">
      {/* Inline keyframes for sparkle burst */}
      <style>{`
        @keyframes db-sparkle-pop {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.2) rotate(0deg);
          }
          25% {
            opacity: 1;
            transform: translate(calc(-50% + var(--tx) * 0.55), calc(-50% + var(--ty) * 0.55)) scale(1.2) rotate(90deg);
          }
          100% {
            opacity: 0;
            transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0) rotate(180deg);
          }
        }
      `}</style>

      {/* Product Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f9f9f9]">
        <img
          src={Array.isArray(product.img) ? product.img[0] : product.img}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
        />

        {/* Subtle Dark Overlay on Hover */}
        <div className="absolute inset-0 bg-[#023020] opacity-0 group-hover:opacity-5 transition-opacity duration-500" />

        {/* Luxury Discount Badge */}
        {discountPercentage > 0 && product.inStock && !isWholesaleActive && (
          <div className="absolute top-0 left-0 bg-[#D4AF37] text-[#023020] text-[10px] font-black px-3 py-2 tracking-tighter shadow-md">
            -{discountPercentage}% <span className="ml-1 font-light opacity-70">OFF</span>
          </div>
        )}

        {/* Active Wholesale Badge */}
        {isWholesaleActive && product.inStock && (
          <div className="absolute top-0 left-0 bg-[#023020] text-[#D4AF37] text-[9px] font-black px-3 py-2 tracking-widest uppercase shadow-md">
            Wholesale Rate Applied
          </div>
        )}

        {/* Status Badges */}
        {!product.inStock ? (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-[#023020] text-white text-[10px] font-bold px-4 py-2 uppercase tracking-[0.2em]">
              Sold Out
            </span>
          </div>
        ) : (
          product.isNew && (
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm border border-[#D4AF37]/30 text-[#023020] text-[9px] font-bold px-3 py-1 uppercase tracking-widest shadow-sm">
              New Arrival
            </div>
          )
        )}

        {/* Quick Actions (Appear on Hover) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
          <button
            type="button"
            className="bg-white text-[#023020] p-3 shadow-xl hover:bg-[#D4AF37] hover:text-[#023020] transition-colors border border-gray-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>
          <button
            type="button"
            className="bg-white text-[#023020] p-3 shadow-xl hover:text-rose-600 transition-colors border border-gray-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Product Details Section */}
      <div className="w-full p-5 flex flex-col items-center text-center">
        {/* Brand Hint */}
        <span className="text-[#D4AF37] text-[9px] font-bold tracking-[0.3em] uppercase mb-2">
          {product.brand || "Dubois Beauty"}
        </span>

        {/* Product Title */}
        <h2 className="font-serif text-[#023020] text-base mb-2 line-clamp-1 group-hover:text-[#D4AF37] transition-colors">
          {product.title}
        </h2>

        {/* Rating */}
        {product.ratingsCount > 0 && (
          <div className="flex items-center mb-3 scale-90">
            {showAverageRating(product)}
            <span className="text-[10px] text-gray-400 ml-1 font-medium italic">
              ({product.ratingsCount})
            </span>
          </div>
        )}

        {/* Wholesale Tier Hint */}
        {hasWholesale && product.inStock && (
          <div
            className={`mb-3 px-2.5 py-1 rounded-sm text-[10px] font-bold tracking-wide border transition-colors ${
              isWholesaleActive
                ? "bg-[#023020] text-[#D4AF37] border-[#023020]"
                : "bg-[#FAF9F6] text-[#023020]/80 border-[#D4AF37]/40"
            }`}
          >
            Wholesale: Ksh {Number(product.wholesalePrice).toLocaleString()} (Min{" "}
            {minWholesaleQty} pcs)
          </div>
        )}

        {/* Price and Cart Action */}
        <div className="w-full pt-3 border-t border-gray-50 flex flex-col items-center gap-3">
          <div className="flex items-center gap-3">
            <span className="text-[#023020] font-bold text-lg tracking-tight">
              Ksh {unitPrice.toLocaleString()}
            </span>
            {isWholesaleActive ? (
              <span className="text-gray-300 line-through text-xs italic">
                Ksh {retailPrice.toLocaleString()}
              </span>
            ) : (
              product.discountedPrice &&
              product.originalPrice > product.discountedPrice && (
                <span className="text-gray-300 line-through text-xs italic">
                  Ksh {Number(product.originalPrice).toLocaleString()}
                </span>
              )
            )}
          </div>

          {/* Quantity Selector (only shown when in stock & wholesale is configured) */}
          {hasWholesale && product.inStock && (
            <div className="flex items-center border border-[#023020]/15 rounded-sm overflow-hidden">
              <button
                type="button"
                onClick={(e) => handleQtyChange(e, quantity - 1)}
                className="px-2.5 py-1 text-xs font-bold text-[#023020] hover:bg-[#FAF9F6]"
              >
                −
              </button>
              <span className="px-3 py-1 text-xs font-bold text-[#023020] min-w-[2rem] text-center">
                {quantity}
              </span>
              <button
                type="button"
                onClick={(e) => handleQtyChange(e, quantity + 1)}
                className="px-2.5 py-1 text-xs font-bold text-[#023020] hover:bg-[#FAF9F6]"
              >
                +
              </button>
            </div>
          )}

          {/* Add to Cart Button + Sparkle Burst */}
          <div className="relative w-full">
            {showSparkles && (
              <div className="pointer-events-none absolute inset-0 overflow-visible z-20">
                {SPARKLES.map((s) => (
                  <svg
                    key={s.id}
                    viewBox="0 0 24 24"
                    fill={s.color}
                    width={s.size}
                    height={s.size}
                    className="absolute left-1/2 top-1/2"
                    style={{
                      "--tx": s.x,
                      "--ty": s.y,
                      animation: `db-sparkle-pop 750ms ease-out ${s.delay} forwards`,
                    }}
                  >
                    <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
                  </svg>
                ))}
              </div>
            )}

            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAddToCart}
              className={`w-full py-3 text-[10px] font-bold tracking-[0.3em] uppercase transition-all duration-300 border ${
                !product.inStock
                  ? "bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed"
                  : justAdded
                  ? "bg-[#023020] text-[#D4AF37] border-[#D4AF37] scale-[0.98]"
                  : "bg-white text-[#023020] border-[#023020]/20 hover:bg-[#023020] hover:text-[#D4AF37] hover:border-[#023020]"
              }`}
            >
              {!product.inStock
                ? "Unavailable"
                : justAdded
                ? "✦ Added!"
                : isWholesaleActive
                ? `Add ${quantity} (Wholesale)`
                : "Add to Cart"}
            </button>
          </div>
        </div>

        {/* Savings Reveal */}
        {discountPercentage > 0 && product.inStock && !isWholesaleActive && (
          <div className="mt-3 overflow-hidden h-0 group-hover:h-5 transition-all duration-500">
            <span className="text-[#D4AF37] text-[10px] font-bold tracking-widest uppercase">
              Save Ksh {(product.originalPrice - product.discountedPrice).toFixed(0)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Product;