import React, { useState, useRef, useEffect } from "react";
import { userRequest } from "../requestMethods";
import { useNavigate } from "react-router-dom";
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

  // Premium Banner Collections with descriptive narratives
  const sliderBanners = [
    {
      img: "https://res.cloudinary.com/dap91fhxh/image/upload/v1780317002/Screenshot_from_2026-06-01_15-28-03_ynn9ap.png",
      tag: "THE NEW ERA",
      title: "Parisian Elegance Meets Scientific Precision",
    },
    {
      img: "https://res.cloudinary.com/dap91fhxh/image/upload/v1780237680/Gemini_Generated_Image_dukjb1dukjb1dukj_1_szohcf.png",
      tag: "SIGNATURE COLLECTION",
      title: "Curated Masterpieces For Skin Architecture",
    }
  ];

  const productCategories = [
    { name: "ORGANIC", searchTerm: "organic", description: "Purely Natural" },
    { name: "MAKEUP", searchTerm: "cosmetics", description: "Artistry in Beauty" },
    { name: "HAIR CARE", searchTerm: "hair", description: "Crown of Luxury" },
    { name: "BODY CARE", searchTerm: "body", description: "Total Rejuvenation" },
    { name: "FRAGRANCE", searchTerm: "fragrance", description: "Scented Elegance" },
    { name: "WELLNESS", searchTerm: "wellness", description: "Inner Radiance" },
    { name: "MEN'S CARE", searchTerm: "men", description: "The Grooming Suite" },
    { name: "SKINCARE", searchTerm: "skincare", description: "The Ritual of Glow" },
  ];

  const defaultTitleOptions = [
    "GOOD FOR SKIN",
    "PREMIUM QUALITY",
    "NATURAL BEAUTY",
    "VISIBLE RESULTS"
  ];

  useEffect(() => {
    const fetchBannerData = async () => {
      try {
        const response = await userRequest.get("/banner");
        setBannerData(response.data);
        setIsLoading(false);
      } catch (error) {
        setBannerData({
          subtitle: "A WEEKLY RITUAL PLAN FOR FLAWLESS SKIN",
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
      setTimeout(() => navigate(`/products/${productCategories[discoveryIndex].searchTerm}`), 3500);
    }, 6000);
  };

  if (isLoading) return <div className="h-screen bg-[#023020] animate-pulse" />;

  return (
    <section className="relative w-full min-h-screen bg-[#faf8f5] overflow-hidden flex items-center pt-24 pb-24">
      {/* Structural Gold Axis Divider */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent z-50 opacity-40" />

      {/* High-Fidelity Marble Background Layer */}
      <div className="absolute inset-0 opacity-[0.25] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="max-w-[1440px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-8 items-center px-6 lg:px-12 relative z-10">
        
        {/* PART 1: THE CULMINATING EDITORIAL SHOWCASE (7 Columns) */}
        <div className="lg:col-span-7 flex flex-col justify-center w-full h-full">
          {/* Subtle upper badge alignment marker */}
          <div className="flex items-center space-x-4 opacity-80 pl-1 mb-6">
            <span className="text-[#D4AF37] text-[10px] font-bold tracking-[0.5em] uppercase">
              {bannerData?.subtitle || "L'ATELIER DUBOIS"}
            </span>
            <div className="w-12 h-[1px] bg-[#D4AF37]/40" />
          </div>

          {/* Slider Base Container (Completely border-free layout) */}
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] overflow-hidden shadow-[0_30px_70px_rgba(2,48,32,0.12)] rounded-sm bg-[#023020]">
            {sliderBanners.map((slide, idx) => (
              <div
                key={idx}
                className={`absolute inset-0 transition-all duration-[1200ms] cubic-bezier(0.25, 1, 0.5, 1)
                  ${idx === currentSlide ? "opacity-100 scale-100 z-10" : "opacity-0 scale-105 z-0"}`}
              >
                {/* Full-bleed responsive image layer */}
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-[8000ms] ease-out"
                  style={{ 
                    backgroundImage: `url(${slide.img})`,
                    transform: idx === currentSlide ? 'scale(1.04)' : 'scale(1)'
                  }}
                />
                
                {/* Balanced Linear Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#023020]/90 via-[#023020]/30 to-transparent" />
                
                {/* Typography Overlay */}
                <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 space-y-3 transform translation-all duration-700">
                  <span className="inline-block text-[#D4AF37] text-[9px] font-black tracking-[0.3em] uppercase bg-black/20 backdrop-blur-sm px-3 py-1 border border-[#D4AF37]/20">
                    {slide.tag}
                  </span>
                  <h3 className="text-xl md:text-3xl font-serif font-bold text-white max-w-xl leading-tight">
                    {slide.title}
                  </h3>
                </div>
              </div>
            ))}

            {/* Contemporary Slide Progress Rails */}
            <div className="absolute top-8 left-8 z-20 flex items-center space-x-3 bg-black/10 backdrop-blur-md p-2 rounded-sm border border-white/5">
              {sliderBanners.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className="relative group flex items-center focus:outline-none"
                  aria-label={`Maps to slide ${idx + 1}`}
                >
                  <div className={`h-[2px] rounded-full transition-all duration-500 ${
                    idx === currentSlide ? "w-12 bg-[#D4AF37]" : "w-4 bg-white/30 group-hover:bg-white/60"
                  }`} />
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Typographic Context Section */}
          <div className="w-full flex items-center justify-between border-t border-[#023020]/5 pt-6 pl-1 mt-6">
            <h2 className="text-xl md:text-2xl font-serif font-medium text-[#023020] min-h-[36px] flex items-center">
              <span className="italic opacity-40 mr-3 text-sm tracking-[0.3em] font-sans uppercase">PHILOSOPHY:</span>
              <span className="text-[#D4AF37] tracking-wider font-semibold">{displayedTitle}</span>
              <span className="inline-block w-[1.5px] h-5 bg-[#D4AF37] ml-2 animate-blink align-middle" />
            </h2>
          </div>
        </div>

        {/* PART 2: THE COMPREHENSIVE DYNAMIC DESIGN WHEEL (5 Columns) */}
        <div className="hidden lg:col-span-5 lg:flex flex-col items-center justify-center w-full h-full pl-6 self-center">
          {/* Alignment structural offset space matching left layouts */}
          <div className="w-full h-4 mb-6 hidden lg:block" />
          
          <div className="relative w-[420px] h-[420px] xl:w-[460px] xl:h-[460px]">
            {/* Outer Subtle Radial Pulsing Halo */}
            <div className="absolute inset-[-20px] rounded-full border border-[#D4AF37]/10 animate-pulse pointer-events-none" />
            
            {/* The Main High-End Dial */}
            <div 
              ref={wheelRef}
              className="w-full h-full rounded-full border-[14px] border-[#D4AF37] shadow-[0_35px_90px_rgba(212,175,55,0.18)] overflow-hidden bg-white relative"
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
                      borderLeft: "1px solid rgba(212,175,55,0.12)"
                    }}
                  >
                    <span 
                      className="absolute top-14 left-6 text-[10px] font-bold text-[#023020] tracking-[0.25em] uppercase -rotate-45 block whitespace-nowrap"
                      style={{ transform: `rotate(${(360/productCategories.length)/2}deg)` }}
                    >
                      {category.name}
                    </span>
                  </div>
                );
              })}

              {/* Center Core Identity Disk */}
              <div className="absolute inset-[33%] bg-[#023020] rounded-full border-[3px] border-[#D4AF37] flex flex-col items-center justify-center shadow-2xl z-10">
                <span className="text-[#D4AF37] font-serif text-4xl xl:text-5xl font-bold leading-none select-none tracking-tight">DB</span>
                <div className="w-10 h-[0.5px] bg-[#D4AF37]/30 my-2" />
                <span className="text-[#D4AF37]/70 text-[8px] tracking-[0.4em] font-black uppercase select-none">Rituals</span>
              </div>
            </div>

            {/* Micro Needle Pointer Architecture */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)]">
              <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[26px] border-t-[#D4AF37]" />
            </div>

            {/* Action Trigger Button */}
            <button
              onClick={startSpin}
              disabled={isSpinning}
              className={`absolute -bottom-14 left-1/2 -translate-x-1/2 whitespace-nowrap px-12 py-5 rounded-full font-bold tracking-[0.35em] text-[9px] transition-all duration-500 shadow-xl uppercase border border-[#D4AF37]/40 ${
                isSpinning 
                ? "bg-gray-100 text-gray-400 border-transparent cursor-not-allowed" 
                : "bg-[#023020] text-[#D4AF37] hover:bg-[#05402a] hover:tracking-[0.4em] hover:shadow-[0_20px_40px_rgba(2,48,32,0.25)]"
              }`}
            >
              {isSpinning ? "Consulting Essence..." : "Spin to Unveil Your Ritual"}
            </button>
          </div>

          {/* Reveal Result Module Container - Floating Absolute Overlay */}
          {showDiscovery && (
            <div className="absolute top-[108%] bg-[#023020] border border-[#D4AF37]/40 p-5 text-center animate-fade-in shadow-[0_25px_50px_rgba(0,0,0,0.2)] min-w-[240px] rounded-sm z-40">
              <span className="text-[#D4AF37] text-[8px] tracking-[0.4em] font-bold block mb-1 uppercase">Destiny Met</span>
              <h3 className="text-white font-serif italic text-lg mb-1">{discovery.description}</h3>
              <p className="text-[#D4AF37] tracking-[0.3em] font-bold text-[10px] uppercase">{discovery.name}</p>
            </div>
          )}
        </div>

      </div>

      <style jsx>{`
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
          animation: fade-in 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </section>
  );
};

export default Banner;