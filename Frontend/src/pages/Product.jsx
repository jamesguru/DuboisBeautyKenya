import StarRatings from "react-star-ratings";
import {
  FaMinus,
  FaPlus,
  FaShare,
  FaDownload,
  FaTimes,
  FaCopy,
  FaWhatsapp,
  FaCheckCircle,
} from "react-icons/fa";
import { useLocation } from "react-router-dom";
import { userRequest } from "../requestMethods";
import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { addProduct } from "../redux/cartRedux";
import jsPDF from "jspdf";
import QRCode from "qrcode";

const Product = () => {
  const location = useLocation();
  const id = location.pathname.split("/")[2];
  const [product, setProduct] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [downloadingManual, setDownloadingManual] = useState(false);
  const [showSharePopup, setShowSharePopup] = useState(false);
  const dispatch = useDispatch();

  const hasWholesale =
    Number(product.wholesalePrice) > 0 &&
    Number(product.wholesaleMinimumQuantity) > 0;

  const minWholesaleQty = hasWholesale
    ? Number(product.wholesaleMinimumQuantity)
    : 0;

  const isWholesaleActive = hasWholesale && quantity >= minWholesaleQty;
  const retailPrice = Number(product.discountedPrice || product.originalPrice || 0);
  const unitPrice = isWholesaleActive ? Number(product.wholesalePrice) : retailPrice;
  const lineTotal = unitPrice * quantity;

  const discountPercentage =
    product.originalPrice && product.discountedPrice
      ? Math.round(
          ((product.originalPrice - product.discountedPrice) /
            product.originalPrice) *
            100
        )
      : 0;

  const productSlugOrId = product.slug || product._id || id;
  const productUrl = `https://duboisbeauty.co.ke/product/${productSlugOrId}`;

  // --- PDF GENERATOR (Luxury Branding) ---
  const downloadManual = async () => {
    setDownloadingManual(true);
    try {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      pdf.setFillColor(2, 48, 32); // Forest Green
      pdf.rect(0, 0, pageWidth, 40, "F");
      pdf.setTextColor(212, 175, 55); // Gold
      pdf.setFontSize(22);
      pdf.text("DUBOIS BEAUTY", pageWidth / 2, 25, { align: "center" });

      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(18);
      pdf.text((product.title || "PRODUCT").toUpperCase(), 20, 60);

      pdf.setFontSize(12);
      const splitDesc = pdf.splitTextToSize(product.desc || "", pageWidth - 40);
      pdf.text(splitDesc, 20, 80);

      const qrCode = await QRCode.toDataURL(productUrl);
      pdf.addImage(qrCode, "PNG", pageWidth - 50, 230, 30, 30);
      pdf.text("Scan for Ritual Guide", pageWidth - 50, 265);

      pdf.save(`${productSlugOrId}_Manual.pdf`);
      toast.success("Bespoke manual downloaded.");
    } catch (e) {
      toast.error("Download failed.");
    }
    setDownloadingManual(false);
  };

  useEffect(() => {
    const getProduct = async () => {
      try {
        const res = await userRequest.get("/products/find/" + id);
        setProduct(res.data);
        setSelectedImage(0);
        setQuantity(1);
      } catch (err) {
        console.error("Failed to fetch product:", err);
      }
    };
    if (id) getProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product.inStock && product.inStock !== undefined) {
      toast.error("This product is currently out of stock.");
      return;
    }
    dispatch(
      addProduct({
        ...product,
        quantity,
        price: unitPrice,
        isWholesale: isWholesaleActive,
      })
    );
    toast.success(
      isWholesaleActive
        ? `Added ${quantity} pcs at Wholesale Rate!`
        : "Added to Cart"
    );
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(productUrl);
    toast.success("Product link copied!");
  };

  return (
    <div className="min-h-screen bg-white pt-24 pb-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Marble Texture Background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      {/* Share Modal */}
      {showSharePopup && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowSharePopup(false)}
        >
          <div
            className="bg-white rounded-sm p-6 max-w-sm w-full shadow-2xl border border-[#D4AF37]/40 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-[#023020] text-lg">
                Share Product
              </h3>
              <button
                onClick={() => setShowSharePopup(false)}
                className="text-gray-400 hover:text-[#023020]"
              >
                <FaTimes />
              </button>
            </div>
            <div className="flex items-center gap-2 border border-gray-200 p-2 rounded-sm">
              <input
                type="text"
                readOnly
                value={productUrl}
                className="flex-1 text-xs text-gray-600 focus:outline-none truncate"
              />
              <button
                onClick={handleCopyLink}
                className="px-3 py-1.5 bg-[#023020] text-[#D4AF37] text-xs font-bold uppercase rounded-sm flex items-center gap-1"
              >
                <FaCopy /> Copy
              </button>
            </div>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Check out ${product.title} at Dubois Beauty: ${productUrl}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 bg-emerald-700 text-white rounded-sm text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-emerald-800"
            >
              <FaWhatsapp size={15} /> Share on WhatsApp
            </a>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto relative z-10">
        <ToastContainer theme="dark" />

        <div className="flex flex-col lg:flex-row gap-16">
          {/* Image Gallery */}
          <div className="flex-1 space-y-6">
            <div className="relative aspect-[4/5] bg-[#f9f9f9] border border-[#023020]/5 overflow-hidden group">
              {product.img?.length > 0 ? (
                <img
                  src={product.img[selectedImage]}
                  alt={product.title}
                  className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-110"
                />
              ) : (
                <div className="animate-pulse bg-gray-200 w-full h-full" />
              )}

              {/* Wholesale Active Badge OR Discount Badge */}
              {isWholesaleActive ? (
                <div className="absolute top-0 left-0 bg-[#023020] text-[#D4AF37] px-5 py-2 text-[10px] font-black tracking-widest uppercase shadow-xl">
                  Wholesale Rate Applied
                </div>
              ) : (
                discountPercentage > 0 && (
                  <div className="absolute top-0 left-0 bg-[#D4AF37] text-[#023020] px-6 py-2 text-[10px] font-black tracking-widest uppercase shadow-xl">
                    {discountPercentage}% OFF
                  </div>
                )
              )}

              {hasWholesale && !isWholesaleActive && (
                <div className="absolute top-0 right-0 bg-[#023020]/90 text-[#D4AF37] px-4 py-2 text-[10px] font-bold tracking-wider uppercase shadow">
                  Wholesale Available
                </div>
              )}
            </div>

            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
              {product.img?.map((img, i) => (
                <div
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-24 h-32 flex-shrink-0 cursor-pointer border-2 transition-all ${
                    selectedImage === i ? "border-[#D4AF37]" : "border-transparent"
                  }`}
                >
                  <img src={img} className="w-full h-full object-cover" alt="" />
                </div>
              ))}
            </div>
          </div>

          {/* Product Details */}
          <div className="flex-1 space-y-8">
            <div>
              <h4 className="text-[#D4AF37] font-bold tracking-[0.4em] text-[10px] uppercase mb-3">
                {product.brand || "The Collection"}
              </h4>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#023020] leading-tight mb-4">
                {product.title}
              </h1>
              <div className="flex items-center gap-4 text-[#D4AF37]">
                <StarRatings
                  rating={4.5}
                  starRatedColor="#D4AF37"
                  starDimension="16px"
                  starSpacing="2px"
                />
                <span className="text-[10px] font-bold tracking-widest uppercase opacity-60">
                  Verified Product
                </span>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="space-y-4">
              <div className="flex items-baseline gap-4">
                <span className="text-3xl font-bold text-[#023020]">
                  Ksh {unitPrice.toLocaleString()}
                </span>
                <span className="text-xs text-[#023020]/50 uppercase tracking-wider">
                  / unit
                </span>
                {isWholesaleActive ? (
                  <span className="text-gray-300 line-through text-lg italic">
                    Ksh {retailPrice.toLocaleString()}
                  </span>
                ) : (
                  product.discountedPrice &&
                  product.originalPrice > product.discountedPrice && (
                    <span className="text-gray-300 line-through text-lg italic">
                      Ksh {Number(product.originalPrice).toLocaleString()}
                    </span>
                  )
                )}
              </div>

              {/* Wholesale Option Box (ONLY visible when both fields are set) */}
              {hasWholesale && (
                <div
                  className={`p-4 rounded-sm border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isWholesaleActive
                      ? "bg-[#023020] text-white border-[#023020]"
                      : "bg-[#FAF9F6] text-[#023020] border-[#D4AF37]/50"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                      {isWholesaleActive && (
                        <FaCheckCircle className="text-[#D4AF37]" />
                      )}
                      <span className={isWholesaleActive ? "text-[#D4AF37]" : "text-[#023020]"}>
                        {isWholesaleActive
                          ? "Wholesale Pricing Active!"
                          : "Buy Wholesale & Save"}
                      </span>
                    </div>
                    <p
                      className={`text-xs ${
                        isWholesaleActive ? "text-white/85" : "text-[#023020]/75"
                      }`}
                    >
                      Order <strong>{minWholesaleQty}+ units</strong> to pay{" "}
                      <strong>
                        Ksh {Number(product.wholesalePrice).toLocaleString()}
                      </strong>{" "}
                      each.
                    </p>
                  </div>

                  {!isWholesaleActive && (
                    <button
                      type="button"
                      onClick={() => setQuantity(minWholesaleQty)}
                      className="shrink-0 px-4 py-2 bg-[#023020] text-[#D4AF37] text-[10px] font-bold uppercase tracking-wider rounded-sm hover:bg-[#D4AF37] hover:text-[#023020] transition-colors"
                    >
                      Select {minWholesaleQty} pcs
                    </button>
                  )}
                </div>
              )}

              <p className="text-[#023020]/70 text-lg font-light leading-relaxed italic">
                {product.desc?.split("\n")[0]}
              </p>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="space-y-3 py-6 border-y border-[#023020]/5">
              <div className="flex items-center gap-6">
                <div className="flex items-center border border-[#023020]/20 rounded-full px-5 py-3">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="text-[#023020] hover:text-[#D4AF37]"
                  >
                    <FaMinus />
                  </button>
                  <span className="px-6 font-bold text-[#023020] min-w-[2.5rem] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="text-[#023020] hover:text-[#D4AF37]"
                  >
                    <FaPlus />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 bg-[#023020] text-[#D4AF37] py-4 px-6 font-bold text-[11px] tracking-[0.3em] uppercase hover:bg-[#05402a] transition-all shadow-xl"
                >
                  {isWholesaleActive
                    ? `Add ${quantity} Wholesale — Ksh ${lineTotal.toLocaleString()}`
                    : `Add to Cart — Ksh ${lineTotal.toLocaleString()}`}
                </button>
              </div>
            </div>

            {/* Utility Actions */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={downloadManual}
                className="flex items-center justify-center gap-3 border border-[#023020]/20 py-4 text-[10px] font-bold tracking-widest uppercase hover:bg-[#f9f5f0]"
              >
                <FaDownload className="text-[#D4AF37]" />{" "}
                {downloadingManual ? "Printing..." : "Product Manual"}
              </button>
              <button
                type="button"
                onClick={() => setShowSharePopup(true)}
                className="flex items-center justify-center gap-3 border border-[#023020]/20 py-4 text-[10px] font-bold tracking-widest uppercase hover:bg-[#f9f5f0]"
              >
                <FaShare className="text-[#D4AF37]" /> Share
              </button>
            </div>

            {/* Product Info */}
            <div className="space-y-6 pt-6">
              <div>
                <h5 className="text-[11px] font-bold tracking-widest uppercase">
                  Ethical Formulation
                </h5>
                <p className="text-xs text-gray-500">
                  Cruelty-free and scientifically extracted botanical ingredients.
                </p>
              </div>
              <div>
                <h5 className="text-[11px] font-bold tracking-widest uppercase">
                  Visible Radiance
                </h5>
                <p className="text-xs text-gray-500">
                  Clinically tested to improve skin architecture within 14 days.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Product;