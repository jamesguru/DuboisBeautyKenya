import { useState, useEffect } from "react";
import { userRequest } from "../requestMethods";
import { Link, useNavigate } from "react-router-dom";
import { trackPageView, trackButtonClick } from "../utils/analytics";

const Packages = () => {
  const [bundles, setBundles] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Color Palette Constants
  const colors = {
    green: "#023020",
    gold: "#D4AF37",
    marble: "#fcfaf7"
  };

  useEffect(() => {
    trackPageView('packages_page');
  }, []);

  useEffect(() => {
    const getBundles = async () => {
      setIsLoading(true);
      try {
        const res = await userRequest.get("/bundles");
        setBundles(res.data);
      } catch (error) {
        console.log("Error fetching bundles:", error);
      } finally {
        setIsLoading(false);
      }
    };
    getBundles();
  }, []);

  // Auto-rotation logic for Hero section
  useEffect(() => {
    if (isHovered || bundles.length === 0) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % bundles.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isHovered, bundles.length]);

  // --- Handlers (Fixed & Defined) ---
  const handleContactExpert = () => {
    trackButtonClick('contact_beauty_expert_click', { source: 'packages_page_cta' });
    navigate("/contact"); // Adjust route as needed
  };

  const handleCreateCustomPackage = () => {
    trackButtonClick('create_custom_package_click', { source: 'packages_page_cta' });
    navigate("/custom-package"); // Adjust route as needed
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-white overflow-hidden pb-24 font-sans">
      {/* Marble Texture Overlay */}
      <div className="absolute inset-0 opacity-30 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="max-w-7xl mx-auto px-6 relative z-10 pt-32">
        {/* Header Section */}
        <div className="text-center mb-20">
          <h4 className="text-[#D4AF37] font-bold tracking-[0.4em] text-[10px] uppercase mb-4">
            The Ritual Collectives
          </h4>
          <h2 className="text-4xl md:text-6xl font-serif font-bold text-[#023020] mb-6">
            Curated <span className="italic text-[#D4AF37]">Excellence</span>
          </h2>
          <div className="w-24 h-[1px] bg-[#D4AF37] mx-auto mb-6 opacity-50"></div>
          <p className="text-[#023020]/70 text-lg max-w-2xl mx-auto font-light leading-relaxed">
            Discover expertly assembled suites designed to simplify your journey to flawless, radiant skin.
          </p>
        </div>
        
        {/* Featured Hero Showcase */}
        {bundles.length > 0 && (
          <div 
            className="relative h-[550px] mb-24 overflow-hidden border border-[#D4AF37]/20 shadow-2xl group rounded-sm"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {bundles.map((bundle, index) => (
              <div
                key={bundle._id}
                className={`absolute inset-0 transition-all duration-1000 ease-in-out
                  ${index === activeIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-[10000ms] group-hover:scale-110"
                  style={{ backgroundImage: `url(${bundle.image})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#023020]/95 via-[#023020]/40 to-transparent" />
                
                <div className="absolute inset-y-0 left-0 w-full md:w-3/5 flex items-center p-12 lg:p-20">
                  <div className={`transition-all duration-700 delay-300 ${index === activeIndex ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
                    <span className="inline-block px-4 py-1 bg-[#D4AF37] text-[#023020] text-[10px] font-black tracking-widest uppercase mb-6 shadow-lg">
                      {bundle.badge || 'FEATURED COLLECTION'}
                    </span>
                    <h3 className="text-4xl lg:text-6xl font-serif font-bold text-white mb-6 leading-tight">
                      {bundle.name}
                    </h3>
                    <p className="text-white/80 text-lg mb-8 font-light line-clamp-2 max-w-md">
                      {bundle.description}
                    </p>
                    
                    <div className="flex items-center gap-6 mb-10">
                      <span className="text-3xl font-bold text-[#D4AF37]">Ksh {bundle.discountedPrice}</span>
                      {bundle.originalPrice > bundle.discountedPrice && (
                        <span className="text-white/40 line-through text-lg italic">Ksh {bundle.originalPrice}</span>
                      )}
                    </div>
                    
                    <Link 
                      to={`/package/${bundle._id}`}
                      className="inline-block bg-[#D4AF37] text-[#023020] py-4 px-12 font-bold uppercase tracking-widest text-[11px] hover:bg-white hover:text-[#023020] transition-all duration-300 shadow-xl"
                    >
                      Explore the Ritual
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Minimal Slide Indicators */}
            <div className="absolute bottom-10 right-12 z-20 flex space-x-4">
              {bundles.map((_, index) => (
                <button
                  key={index}
                  className={`h-[3px] transition-all duration-500 rounded-full ${index === activeIndex ? 'w-16 bg-[#D4AF37]' : 'w-6 bg-white/30'}`}
                  onClick={() => setActiveIndex(index)}
                />
              ))}
            </div>
          </div>
        )}
        
        {/* Secondary Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
          {bundles.map((bundle) => (
            <div 
              key={bundle._id}
              className="group flex flex-col items-center text-center"
            >
              <div className="relative w-full aspect-[3/4] overflow-hidden mb-8 border border-[#D4AF37]/10 shadow-sm transition-all duration-500 group-hover:shadow-2xl">
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                  style={{ backgroundImage: `url(${bundle.image})` }}
                />
                <div className="absolute inset-0 bg-[#023020]/10 group-hover:bg-transparent transition-colors duration-500" />
                
                {bundle.badge && (
                  <span className="absolute top-0 right-0 bg-[#D4AF37] text-[#023020] px-4 py-2 text-[9px] font-black tracking-widest uppercase">
                    {bundle.badge}
                  </span>
                )}
              </div>
              
              <h3 className="text-2xl font-serif font-bold text-[#023020] mb-3 group-hover:text-[#D4AF37] transition-colors duration-300">
                {bundle.name}
              </h3>
              
              <div className="flex items-center justify-center gap-4 mb-8">
                <span className="text-xl font-bold text-[#023020]">Ksh {bundle.discountedPrice}</span>
                <span className="text-[#023020]/30 line-through text-sm">Ksh {bundle.originalPrice}</span>
              </div>
              
              <Link 
                to={`/package/${bundle._id}`}
                className="w-full py-4 border border-[#023020]/20 text-[#023020] font-bold text-[10px] tracking-[0.4em] uppercase hover:bg-[#023020] hover:text-[#D4AF37] hover:border-[#023020] transition-all duration-300"
              >
                View Collection
              </Link>
            </div>
          ))}
        </div>

        {/* Bespoke Consultation Section */}
        <div className="mt-40 relative py-24 px-8 bg-[#023020] text-center overflow-hidden border border-[#D4AF37]/30 shadow-2xl">
          {/* Subtle Inner Pinstripe Pattern */}
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]" />
          
          <div className="relative z-10">
            <h4 className="text-[#D4AF37] font-bold tracking-[0.3em] text-[10px] uppercase mb-6">Personalized Service</h4>
            <h3 className="text-4xl md:text-5xl font-serif text-white mb-8 italic">Bespeak Your <span className="text-[#D4AF37] not-italic">Daily Ritual</span></h3>
            <p className="text-white/60 max-w-xl mx-auto mb-12 font-light leading-relaxed text-lg">
              Our beauty specialists are available for private consultation to craft a bespoke collective tailored exclusively to your skin's unique needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-8 justify-center items-center">
              <button 
                onClick={handleContactExpert}
                className="bg-[#D4AF37] text-[#023020] px-12 py-5 font-bold text-[11px] tracking-widest uppercase hover:bg-white transition-all duration-300 shadow-xl w-64"
              >
                Consult an Expert
              </button>
              <button
                onClick={handleCreateCustomPackage}
                className="border border-[#D4AF37]/50 text-[#D4AF37] px-12 py-5 font-bold text-[11px] tracking-widest uppercase hover:bg-[#D4AF37]/10 transition-all duration-300 w-64"
              >
                Bespoke Design
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Packages;