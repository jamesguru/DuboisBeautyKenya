import StarRatings from 'react-star-ratings';
import { FaMinus, FaPlus, FaHeart, FaShare, FaCheck, FaChevronLeft, FaChevronRight, FaPause, FaPlay, FaTag, FaDownload, FaTimes, FaCopy, FaWhatsapp, FaInstagram, FaFacebookF, FaLinkedinIn } from 'react-icons/fa';
import { useLocation } from 'react-router-dom';
import { userRequest } from "../requestMethods";
import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from "react-redux"
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { addProduct } from '../redux/cartRedux';
import { showAverageRating } from "../components/Ratings"
import { trackPageView, trackButtonClick } from '../utils/analytics';
import jsPDF from 'jspdf';
import QRCode from 'qrcode';

const Product = () => {
  const location = useLocation();
  const id = location.pathname.split("/")[2]
  const [product, setProduct] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [autoSlide, setAutoSlide] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const [downloadingManual, setDownloadingManual] = useState(false);
  const [showSharePopup, setShowSharePopup] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const autoSlideRef = useRef(null);

  // Dubois Palette
  const colors = {
    green: "#023020",
    gold: "#D4AF37",
    lightGold: "#f9f5f0",
    white: "#ffffff"
  };

  const discountPercentage = product.originalPrice && product.discountedPrice 
    ? Math.round(((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100) 
    : 0;

  // --- PDF GENERATOR (Luxury Branding) ---
  const downloadManual = async () => {
    setDownloadingManual(true);
    try {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      // Apply Dubois Colors to PDF
      pdf.setFillColor(2, 48, 32); // Green
      pdf.rect(0, 0, pageWidth, 40, 'F');
      pdf.setTextColor(212, 175, 55); // Gold
      pdf.setFontSize(22);
      pdf.text("DUBOIS BEAUTY", pageWidth / 2, 25, { align: "center" });
      
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(18);
      pdf.text(product.title.toUpperCase(), 20, 60);
      
      pdf.setFontSize(12);
      const splitDesc = pdf.splitTextToSize(product.desc || "", pageWidth - 40);
      pdf.text(splitDesc, 20, 80);

      const qrCode = await QRCode.toDataURL(`https://duboisbeauty.co.ke/product/${product._id}`);
      pdf.addImage(qrCode, 'PNG', pageWidth - 50, 230, 30, 30);
      pdf.text("Scan for Ritual Guide", pageWidth - 50, 265);

      pdf.save(`${product.title}_Manual.pdf`);
      toast.success("Bespoke manual downloaded.");
    } catch (e) { toast.error("Download failed."); }
    setDownloadingManual(false);
  };

  useEffect(() => {
    const getProduct = async () => {
      try {
        const res = await userRequest.get("/products/find/" + id);
        setProduct(res.data);
      } catch (err) {}
    };
    getProduct();
  }, [id]);

  const handleAddToCart = () => {
    const price = product.discountedPrice || product.originalPrice;
    dispatch(addProduct({ ...product, quantity, price }));
    toast.success("Added to Ritual");
  };

  return (
    <div className="min-h-screen bg-white pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      {/* Marble Texture Background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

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
              ) : <div className="animate-pulse bg-gray-200 w-full h-full" />}
              
              {discountPercentage > 0 && (
                <div className="absolute top-0 left-0 bg-[#D4AF37] text-[#023020] px-6 py-2 text-[10px] font-black tracking-widest uppercase shadow-xl">
                  {discountPercentage}% OFF
                </div>
              )}
            </div>

            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
              {product.img?.map((img, i) => (
                <div 
                  key={i} 
                  onClick={() => setSelectedImage(i)}
                  className={`w-24 h-32 flex-shrink-0 cursor-pointer border-2 transition-all ${selectedImage === i ? 'border-[#D4AF37]' : 'border-transparent'}`}
                >
                  <img src={img} className="w-full h-full object-cover" alt="" />
                </div>
              ))}
            </div>
          </div>

          {/* Product Details */}
          <div className="flex-1 space-y-10">
            <div>
              <h4 className="text-[#D4AF37] font-bold tracking-[0.4em] text-[10px] uppercase mb-4">The Collection</h4>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#023020] leading-tight mb-4">
                {product.title}
              </h1>
              <div className="flex items-center gap-4 text-[#D4AF37]">
                <StarRatings rating={4.5} starRatedColor="#D4AF37" starDimension="16px" starSpacing="2px" />
                <span className="text-[10px] font-bold tracking-widest uppercase opacity-60">Verified Ritual</span>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-baseline gap-4">
                <span className="text-3xl font-bold text-[#023020]">Ksh {product.discountedPrice || product.originalPrice}</span>
                {product.discountedPrice && (
                  <span className="text-gray-300 line-through text-lg italic">Ksh {product.originalPrice}</span>
                )}
              </div>
              <p className="text-[#023020]/70 text-lg font-light leading-relaxed italic">
                {product.desc?.split('\n')[0]}
              </p>
            </div>

            {/* Ritual Setup (Quantity) */}
            <div className="flex items-center gap-8 py-8 border-y border-[#023020]/5">
              <div className="flex items-center border border-[#023020]/20 rounded-full px-6 py-3">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-[#023020] hover:text-[#D4AF37]"><FaMinus /></button>
                <span className="px-8 font-bold text-[#023020]">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="text-[#023020] hover:text-[#D4AF37]"><FaPlus /></button>
              </div>
              <button 
                onClick={handleAddToCart}
                className="flex-1 bg-[#023020] text-[#D4AF37] py-5 font-bold text-[11px] tracking-[0.4em] uppercase hover:bg-[#05402a] transition-all shadow-xl"
              >
                Add to Ritual
              </button>
            </div>

            {/* Utility Actions */}
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={downloadManual}
                className="flex items-center justify-center gap-3 border border-[#023020]/20 py-4 text-[10px] font-bold tracking-widest uppercase hover:bg-[#f9f5f0]"
              >
                <FaDownload className="text-[#D4AF37]" /> {downloadingManual ? 'Printing...' : 'Ritual Manual'}
              </button>
              <button 
                onClick={() => setShowSharePopup(true)}
                className="flex items-center justify-center gap-3 border border-[#023020]/20 py-4 text-[10px] font-bold tracking-widest uppercase hover:bg-[#f9f5f0]"
              >
                <FaShare className="text-[#D4AF37]" /> Share
              </button>
            </div>

            {/* Ritual Information */}
            <div className="space-y-6 pt-10">
               <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-[#f9f5f0] flex items-center justify-center text-[#D4AF37]">🌿</div>
                  <div>
                    <h5 className="text-[11px] font-bold tracking-widest uppercase">Ethical Formulation</h5>
                    <p className="text-xs text-gray-500">Cruelty-free and scientifically extracted botanical ingredients.</p>
                  </div>
               </div>
               <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-[#f9f5f0] flex items-center justify-center text-[#D4AF37]">✨</div>
                  <div>
                    <h5 className="text-[11px] font-bold tracking-widest uppercase">Visible Radiance</h5>
                    <p className="text-xs text-gray-500">Clinically tested to improve skin architecture within 14 days.</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Product;