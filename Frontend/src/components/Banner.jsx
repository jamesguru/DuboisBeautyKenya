import React, { useState, useRef, useEffect } from "react";
import { userRequest } from "../requestMethods";
import { useNavigate, Link } from "react-router-dom";
import { trackButtonClick } from "../utils/analytics";

const Banner = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [discovery, setDiscovery] = useState(null);
  const [showDiscovery, setShowDiscovery] = useState(false);
  const [bannerData, setBannerData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Slider State
  const [currentSlide, setCurrentSlide] = useState(0);

  // Typewriter States
  const [displayedTitle, setDisplayedTitle] = useState("");
  const [currentTitleIndex, setCurrentTitleIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);

  const wheelRef = useRef(null);
  const navigate = useNavigate();

  // Clear, Welcoming Banner Slides
  const sliderBanners = [
    {
      img: "https://res.cloudinary.com/dap91fhxh/image/upload/v1780317002/Screenshot_from_2026-06-01_15-28-03_ynn9ap.png",
      tag: "NEW ARRIVALS",
      title: "Healthy, Glowing Skin Made Simple",
    },
    {
      img: "https://res.cloudinary.com/dap91fhxh/image/upload/v1780237680/Gemini_Generated_Image_dukjb1dukjb1dukj_1_szohcf.png",
      tag: "TOP PICKS",
      title: "Trusted Skincare Made for Melanin-Rich Skin",
    }
  ];

  const productCategories = [
    { name: "ORGANIC", searchTerm: "organic", description: "100% Natural Care" },
    { name: "MAKEUP", searchTerm: "cosmetics", description: "Everyday Beauty" },
    { name: "HAIR CARE", searchTerm: "hair", description: "Healthy Hair & Scalp" },
    { name: "BODY CARE", searchTerm: "body", description: "Smooth, Soft Skin" },
    { name: "FRAGRANCE", searchTerm: "fragrance", description: "Signature Scents" },
    { name: "WELLNESS", searchTerm: "wellness", description: "Glow From Within" },
    { name: "MEN'S CARE", searchTerm: "men", description: "Men's Grooming" },
    { name: "SKINCARE", searchTerm: "skincare", description: "Daily Face Care" },
  ];

  const defaultTitleOptions = [
    "SAFE FOR MELANIN SKIN",
    "REAL VISIBLE RESULTS",
    "DOCTOR RECOMMENDED",
    "GENTLE & EFFECTIVE"
  ];

  useEffect(() => {
    const fetchBannerData = async () => {
      try {
        const response = await userRequest.get("/banner");
        setBannerData(response.data);
        setIsLoading(false);
      } catch (error) {
        setBannerData({
          subtitle: "WELCOME TO DUBOIS BEAUTY KENYA",
          titleOptions: defaultTitleOptions,
        });
        setIsLoading(false);
      }
    };
    fetchBannerData();
  }, []);

  // Auto-slide logic for left banners
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % sliderBanners.length);
    }, 6000);
    return () => clearInterval(slideInterval);
  }, []);

  // Typewriter Logic
  useEffect(() => {
    if (!bannerData) return;
    let timeout;
    const titles = bannerData.titleOptions || defaultTitleOptions;
    const currentTitle = titles[currentTitleIndex];

    if (isTyping) {
      if (displayedTitle.length < currentTitle.length) {
        timeout = setTimeout(() => {
          setDisplayedTitle(currentTitle.substring(0, displayedTitle.length + 1));
        }, 100);
      } else {
        timeout = setTimeout(() => setIsTyping(false), 2000);
      }
    } else {
      if (displayedTitle.length > 0) {
        timeout = setTimeout(() => {
          setDisplayedTitle(currentTitle.substring(0, displayedTitle.length - 1));
        }, 50);
      } else {
        setCurrentTitleIndex((prev) => (prev + 1) % titles.length);
        setIsTyping(true);
      }
    }
    return () => clearTimeout(timeout);
  }, [displayedTitle, isTyping, bannerData, currentTitleIndex]);

  const startSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setShowDiscovery(false);
    const spinDegrees = 1800 + Math.floor(Math.random() * 360);
    
    if (wheelRef.current) {
      wheelRef.current.style.transition = "transform 6s cubic-bezier(0.1, 0.8, 0.1, 1)";
      wheelRef.current.style.transform = `rotate(${spinDegrees}deg)`;
    }
    
    setTimeout(() => {
      setIsSpinning(false);
      const discoveryIndex = Math.floor(Math.random() * productCategories.length);
      setDiscovery(productCategories[discoveryIndex]);
      setShowDiscovery(true);
      setTimeout(() => navigate(`/products/${productCategories[discoveryIndex].searchTerm}`), 3000);
    }, 6000);
  };

  if (isLoading) return <div className="h-screen bg-[#023020] animate-pulse" />;

  return (
    <section className="relative w-full min-h-screen bg-[#faf8f5] overflow-hidden flex items-center pt-28 pb-20">
      {/* Subtle Gold Top Divider */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent z-50 opacity-40" />

      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 opacity-[0.25] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="max-w-[1440px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center px-6 lg:px-12 relative z-10">
        
        {/* PART 1: MAIN SHOWCASE & QUICK ACTIONS (7 Columns) */}
        <div className="lg:col-span-7 flex flex-col justify-center w-full h-full">
          {/* Welcome Tag */}
          <div className="flex items-center space-x-3 opacity-90 pl-1 mb-4">
            <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase">
              {bannerData?.subtitle || "KARIBU • DUBOIS BEAUTY KENYA"}
            </span>
            <div className="w-10 h-[1px] bg-[#D4AF37]/50" />
          </div>

          {/* Image Slider */}
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] overflow-hidden shadow-[0_25px_60px_rgba(2,48,32,0.15)] rounded-sm bg-[#023020]">
            {sliderBanners.map((slide, idx) => (
              <div
                key={idx}
                className={`absolute inset-0 transition-all duration-[1200ms] ease-out
                  ${idx === currentSlide ? "opacity-100 scale-100 z-10" : "opacity-0 scale-105 z-0"}`}
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-[8000ms] ease-out"
                  style={{ 
                    backgroundImage: `url(${slide.img})`,
                    transform: idx === currentSlide ? 'scale(1.04)' : 'scale(1)'
                  }}
                />
                
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#023020]/90 via-[#023020]/30 to-transparent" />
                
                {/* Slide Text & Action Buttons */}
                <div className="absolute bottom-0 left-0 w-full p-6 sm:p-10 space-y-4">
                  <span className="inline-block text-[#D4AF37] text-[10px] font-bold tracking-[0.25em] uppercase bg-[#023020]/80 backdrop-blur-sm px-3 py-1 border border-[#D4AF37]/30 rounded-sm">
                    {slide.tag}
                  </span>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white max-w-xl leading-tight">
                    {slide.title}
                  </h1>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      to="/products/skincare"
                      onClick={() => trackButtonClick && trackButtonClick("Banner Shop Skincare")}
                      className="bg-[#D4AF37] text-[#023020] px-6 py-3 rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#c49f2c] transition-all shadow-md"
                    >
                      Shop Skincare
                    </Link>
                    <Link
                      to="/skin-clinic"
                      onClick={() => trackButtonClick && trackButtonClick("Banner Skin Clinic")}
                      className="bg-[#023020]/90 text-white border border-[#D4AF37]/60 px-6 py-3 rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#023020] hover:text-[#D4AF37] transition-all"
                    >
                      Ask a Skin Doctor
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {/* Slide Progress Indicators */}
            <div className="absolute top-6 left-6 z-20 flex items-center space-x-2.5 bg-black/20 backdrop-blur-md p-2 rounded-sm border border-white/10">
              {sliderBanners.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className="relative group flex items-center focus:outline-none"
                  aria-label={`Go to slide ${idx + 1}`}
                >
                  <div className={`h-[2.5px] rounded-full transition-all duration-500 ${
                    idx === currentSlide ? "w-10 bg-[#D4AF37]" : "w-4 bg-white/40 group-hover:bg-white/70"
                  }`} />
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Promise Bar */}
          <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between border-t border-[#023020]/10 pt-5 pl-1 mt-5 gap-3">
            <h2 className="text-lg md:text-xl font-serif font-medium text-[#023020] min-h-[32px] flex items-center">
              <span className="mr-2.5 text-xs font-bold tracking-wider text-[#023020]/60 font-sans uppercase">
                OUR PROMISE:
              </span>
              <span className="text-[#D4AF37] tracking-wide font-bold">{displayedTitle}</span>
              <span className="inline-block w-[2px] h-5 bg-[#D4AF37] ml-1.5 animate-blink align-middle" />
            </h2>
          </div>
        </div>

        {/* PART 2: INTERACTIVE CATEGORY WHEEL (5 Columns) */}
        <div className="hidden lg:col-span-5 lg:flex flex-col items-center justify-center w-full h-full pl-6 self-center relative">
          <div className="w-full text-center mb-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#023020]/60">
              Not sure where to start?
            </span>
          </div>
          
          <div className="relative w-[400px] h-[400px] xl:w-[440px] xl:h-[440px]">
            {/* Outer Ring */}
            <div className="absolute inset-[-16px] rounded-full border border-[#D4AF37]/20 pointer-events-none" />
            
            {/* Spinning Wheel */}
            <div 
              ref={wheelRef}
              className="w-full h-full rounded-full border-[12px] border-[#D4AF37] shadow-[0_25px_70px_rgba(2,48,32,0.18)] overflow-hidden bg-white relative"
            >
              {productCategories.map((category, index) => {
                const rotation = (index / productCategories.length) * 360;
                return (
                  <div
                    key={index}
                    className="absolute top-0 left-1/2 w-1/2 h-1/2 origin-bottom-left transition-colors duration-300"
                    style={{
                      transform: `rotate(${rotation}deg)`,
                      background: index % 2 === 0 ? "#ffffff" : "#faf6f0",
                      borderLeft: "1px solid rgba(212,175,55,0.18)"
                    }}
                  >
                    <span 
                      className="absolute top-14 left-5 text-[10px] font-bold text-[#023020] tracking-[0.18em] uppercase block whitespace-nowrap"
                      style={{ transform: `rotate(${(360 / productCategories.length) / 2}deg)` }}
                    >
                      {category.name}
                    </span>
                  </div>
                );
              })}

              {/* Center Hub */}
              <div className="absolute inset-[33%] bg-[#023020] rounded-full border-[3px] border-[#D4AF37] flex flex-col items-center justify-center shadow-2xl z-10">
                <span className="text-[#D4AF37] font-serif text-4xl xl:text-5xl font-bold leading-none select-none tracking-tight">DB</span>
                <div className="w-10 h-[1px] bg-[#D4AF37]/40 my-1.5" />
                <span className="text-[#D4AF37]/80 text-[9px] tracking-[0.25em] font-bold uppercase select-none">Explore</span>
              </div>
            </div>

            {/* Top Pointer Arrow */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.2)]">
              <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[26px] border-t-[#D4AF37]" />
            </div>

            {/* Spin Button */}
            <button
              onClick={startSpin}
              disabled={isSpinning}
              className={`absolute -bottom-14 left-1/2 -translate-x-1/2 whitespace-nowrap px-10 py-4 rounded-full font-bold tracking-wider text-xs transition-all duration-300 shadow-xl uppercase border border-[#D4AF37]/50 ${
                isSpinning 
                ? "bg-gray-200 text-gray-500 border-transparent cursor-not-allowed" 
                : "bg-[#023020] text-[#D4AF37] hover:bg-[#05402a] hover:scale-105"
              }`}
            >
              {isSpinning ? "Spinning..." : "Spin to Pick a Category"}
            </button>
          </div>

          {/* Result Popup */}
          {showDiscovery && discovery && (
            <div className="absolute -bottom-32 bg-[#023020] border border-[#D4AF37] p-4 text-center animate-fade-in shadow-2xl min-w-[240px] rounded-sm z-40">
              <span className="text-[#D4AF37] text-[10px] tracking-widest font-bold block mb-1 uppercase">
                We Picked For You!
              </span>
              <h3 className="text-white font-serif text-lg mb-0.5">{discovery.description}</h3>
              <p className="text-[#D4AF37] tracking-wider font-bold text-xs uppercase">
                Opening {discovery.name}...
              </p>
            </div>
          )}
        </div>

      </div>

      <style>{`
        @keyframes blink {
          50% { opacity: 0; }
        }
        .animate-blink {
          animation: blink 1s step-end infinite;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </section>
  );
};

export default Banner;