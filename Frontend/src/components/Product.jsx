import { showAverageRating } from "./Ratings";

const Product = ({ product }) => {
  // Calculate discount percentage
  const calculateDiscountPercentage = () => {
    if (product.originalPrice && product.discountedPrice) {
      const discount = ((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100;
      return Math.round(discount);
    }
    return 0;
  };

  const discountPercentage = calculateDiscountPercentage();

  return (
    <div className="group relative flex flex-col items-center bg-white overflow-hidden transition-all duration-500 cursor-pointer border border-[#f0f0f0] hover:border-[#D4AF37]/30 hover:shadow-[0_20px_40px_rgba(2,48,32,0.08)]">
      
      {/* Product Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f9f9f9]">
        <img
          src={product.img[0]}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
        />

        {/* Subtle Dark Overlay on Hover */}
        <div className="absolute inset-0 bg-[#023020] opacity-0 group-hover:opacity-5 transition-opacity duration-500"></div>

        {/* Luxury Discount Badge */}
        {discountPercentage > 0 && product.inStock && (
          <div className="absolute top-0 left-0 bg-[#D4AF37] text-[#023020] text-[10px] font-black px-3 py-2 tracking-tighter shadow-md">
            -{discountPercentage}% <span className="ml-1 font-light opacity-70">OFF</span>
          </div>
        )}

        {/* Status Badges */}
        {!product.inStock ? (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-[#023020] text-white text-[10px] font-bold px-4 py-2 uppercase tracking-[0.2em]">
              Sold Out
            </span>
          </div>
        ) : product.isNew && (
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm border border-[#D4AF37]/30 text-[#023020] text-[9px] font-bold px-3 py-1 uppercase tracking-widest shadow-sm">
            New Arrival
          </div>
        )}

        {/* Quick Actions (Appear on Hover) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
           <button className="bg-white text-[#023020] p-3 shadow-xl hover:bg-[#D4AF37] hover:text-[#023020] transition-colors border border-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>
          <button className="bg-white text-[#023020] p-3 shadow-xl hover:text-rose-600 transition-colors border border-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Product Details Section */}
      <div className="w-full p-5 flex flex-col items-center text-center">
        {/* Brand/Category Hint */}
        <span className="text-[#D4AF37] text-[9px] font-bold tracking-[0.3em] uppercase mb-2">
          Dubois Beauty Paris
        </span>

        {/* Product Title */}
        <h2 className="font-serif text-[#023020] text-base mb-2 line-clamp-1 group-hover:text-[#D4AF37] transition-colors">
          {product.title}
        </h2>

        {/* Rating */}
        {product.ratingsCount > 0 && (
          <div className="flex items-center mb-4 scale-90">
            {showAverageRating(product)}
            <span className="text-[10px] text-gray-400 ml-1 font-medium italic">
              ({product.ratingsCount})
            </span>
          </div>
        )}

        {/* Price and Cart Action */}
        <div className="w-full pt-4 border-t border-gray-50 flex flex-col items-center gap-3">
          <div className="flex items-center gap-3">
            <span className="text-[#023020] font-bold text-lg tracking-tight">
              Ksh {product.discountedPrice || product.originalPrice}
            </span>
            {product.discountedPrice && product.originalPrice && (
              <span className="text-gray-300 line-through text-xs italic">
                Ksh {product.originalPrice}
              </span>
            )}
          </div>

          {/* Add to Cart - Luxury Style Button */}
          <button 
            disabled={!product.inStock}
            className={`w-full py-3 text-[10px] font-bold tracking-[0.3em] uppercase transition-all duration-500 border ${
              !product.inStock 
                ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed' 
                : 'bg-white text-[#023020] border-[#023020]/20 hover:bg-[#023020] hover:text-[#D4AF37] hover:border-[#023020]'
            }`}
          >
            {!product.inStock ? 'Unavailable' : 'Add to Ritual'}
          </button>
        </div>

        {/* Savings Reveal */}
        {discountPercentage > 0 && product.inStock && (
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