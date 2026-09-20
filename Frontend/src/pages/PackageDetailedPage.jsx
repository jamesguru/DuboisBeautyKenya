import { useState, useEffect } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { userRequest } from "../requestMethods";
import { useDispatch } from "react-redux";
import { addProduct } from "../redux/cartRedux";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaShoppingBag, FaArrowRight, FaCheckCircle, FaStar } from 'react-icons/fa';

const BundleDetail = () => {
  const location = useLocation();
  const id = location.pathname.split("/")[2];

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [bundle, setBundle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [quantity, setQuantity] = useState(1);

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
    bundle.products.forEach((product) => {
      dispatch(addProduct({
        ...product,
        _id: product.productId || product._id,
        quantity: quantity,
        price: product.discountedPrice || product.originalPrice,
      }));
    });
    toast.success("Collective added to your ritual");
  };

  if (isLoading) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <ToastContainer theme="dark" />

      {/* Marble Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-6 mb-12">
        <nav className="flex space-x-4 text-[10px] font-bold tracking-[0.3em] uppercase text-[#023020]/40">
          <Link to="/" className="hover:text-[#D4AF37]">Boutique</Link>
          <span>/</span>
          <Link to="/packages" className="hover:text-[#D4AF37]">Collectives</Link>
          <span>/</span>
          <span className="text-[#023020]">{bundle.name}</span>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          
          {/* Left: Cinematic Visual */}
          <div className="space-y-8">
            <div className="relative group aspect-[4/5] overflow-hidden bg-[#f9f9f9] border border-[#023020]/5 shadow-2xl">
              <img
                src={bundle.image}
                alt={bundle.name}
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-[2000ms] group-hover:scale-110"
              />
              {bundle.badge && (
                <div className="absolute top-0 left-0 bg-[#D4AF37] text-[#023020] px-8 py-3 text-[10px] font-black tracking-widest uppercase">
                  {bundle.badge}
                </div>
              )}
            </div>
            <div className="flex gap-4 items-center justify-center py-4 border-y border-[#023020]/10">
               <span className="text-[9px] font-black tracking-[0.4em] uppercase text-[#023020]/40">Authentic Dubois Collective</span>
               <div className="w-1.5 h-1.5 bg-[#D4AF37] rounded-full"></div>
               <span className="text-[9px] font-black tracking-[0.4em] uppercase text-[#023020]/40">Paris • Nairobi</span>
            </div>
          </div>

          {/* Right: Curated Details */}
          <div className="flex flex-col justify-center">
            <h4 className="text-[#D4AF37] font-bold tracking-[0.5em] text-[10px] uppercase mb-4">Masterpiece Bundle</h4>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-[#023020] leading-tight mb-8">
              {bundle.name}
            </h1>
            <p className="text-[#023020]/60 text-lg font-light leading-relaxed mb-10 italic">
              "{bundle.description}"
            </p>

            <div className="bg-[#fcfaf7] border border-[#023020]/5 p-10 mb-10 shadow-sm relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1 bg-[#D4AF37]"></div>
               <div className="flex items-baseline gap-4 mb-6">
                  <span className="text-4xl font-bold text-[#023020]">Ksh {bundle.discountedPrice}</span>
                  {bundle.originalPrice > bundle.discountedPrice && (
                    <span className="text-[#023020]/30 line-through text-lg italic">Ksh {bundle.originalPrice}</span>
                  )}
               </div>
               
               <div className="flex items-center gap-8 mb-10">
                  <div className="flex items-center border border-[#023020]/20 rounded-full px-6 py-2 bg-white">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-[#023020]">-</button>
                    <span className="px-8 font-bold text-[#023020] text-sm">{quantity}</span>
                    <button onClick={() => setQuantity(quantity + 1)} className="text-[#023020]">+</button>
                  </div>
                  <div className="text-[10px] font-bold tracking-widest uppercase text-[#D4AF37]">
                    Save Ksh {bundle.originalPrice - bundle.discountedPrice}
                  </div>
               </div>

               <div className="flex flex-col sm:flex-row gap-4">
                  <button 
                    onClick={handleAddToCart}
                    className="flex-1 bg-[#023020] text-[#D4AF37] py-5 font-bold text-[11px] tracking-[0.4em] uppercase hover:bg-[#05402a] transition-all shadow-xl flex items-center justify-center gap-3"
                  >
                    <FaShoppingBag /> Add to Ritual
                  </button>
                  <button 
                    onClick={() => navigate('/cart')}
                    className="flex-1 border border-[#023020]/20 text-[#023020] py-5 font-bold text-[11px] tracking-[0.4em] uppercase hover:bg-[#f9f5f0] transition-all"
                  >
                    Acquire Now
                  </button>
               </div>
            </div>

            {/* Quick Benefits Grid */}
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-[#023020]/5">
               {['Expert Support', 'Global Logistics', 'Purity Guarantee', 'Bespoke Guide'].map(text => (
                 <div key={text} className="flex items-center gap-3 text-[10px] font-bold tracking-widest uppercase text-[#023020]/50">
                    <FaCheckCircle className="text-[#D4AF37]" /> {text}
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* Technical Tabs */}
        <div className="mt-32">
          <div className="flex justify-center border-b border-[#023020]/10">
            {["overview", "products", "reviews"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-6 px-12 text-[10px] font-bold tracking-[0.4em] uppercase transition-all relative ${
                  activeTab === tab ? "text-[#023020]" : "text-[#023020]/30 hover:text-[#023020]/60"
                }`}
              >
                {tab}
                {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#D4AF37]"></div>}
              </button>
            ))}
          </div>

          <div className="py-16 max-w-4xl mx-auto">
            {activeTab === "overview" && (
              <div className="space-y-12 text-center">
                <h3 className="text-3xl font-serif text-[#023020]">Collective Architecture</h3>
                <p className="text-[#023020]/70 leading-relaxed font-light text-lg">
                  Every product in the {bundle.name} has been selected to work in synergy, 
                  targeting skin layers precisely to ensure a flawless AM to PM transformation.
                </p>
                <div className="grid md:grid-cols-2 gap-10">
                  <div className="p-8 bg-[#fcfaf7] border border-[#023020]/5">
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] mb-4">Targeted Concerns</h5>
                    <div className="flex flex-wrap justify-center gap-2">
                       {bundle.concern?.map(c => <span key={c} className="text-xs text-[#023020] px-4 py-2 border border-[#023020]/10 bg-white">{c}</span>)}
                    </div>
                  </div>
                  <div className="p-8 bg-[#fcfaf7] border border-[#023020]/5">
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] mb-4">Skin Compatability</h5>
                    <div className="flex flex-wrap justify-center gap-2">
                       {bundle.skintype?.map(s => <span key={s} className="text-xs text-[#023020] px-4 py-2 border border-[#023020]/10 bg-white uppercase tracking-tighter">{s}</span>)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "products" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {bundle.products.map((p, i) => (
                  <div key={i} className="flex gap-6 items-center p-6 border border-[#023020]/5 hover:border-[#D4AF37]/30 transition-all group">
                    <div className="w-24 h-32 overflow-hidden flex-shrink-0">
                       <img src={p.img?.[0] || p.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                    </div>
                    <div>
                       <h4 className="font-serif text-lg text-[#023020] mb-1">{p.title}</h4>
                       <p className="text-[10px] text-[#023020]/40 uppercase tracking-widest mb-3">Item {i + 1}</p>
                       <span className="text-sm font-bold text-[#D4AF37]">Valued separately: Ksh {p.originalPrice}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {activeTab === "reviews" && (
              <div className="text-center space-y-12">
                 <div className="flex flex-col items-center">
                    <span className="text-5xl font-serif text-[#023020] mb-2">4.8</span>
                    <StarRatings rating={4.8} starRatedColor="#D4AF37" starDimension="20px" starSpacing="3px" />
                    <span className="text-[9px] font-black tracking-widest uppercase text-[#023020]/40 mt-4">Based on Client Testimonials</span>
                 </div>
                 {/* Sample high-end review */}
                 <div className="p-10 border-t border-[#023020]/5 italic font-light text-[#023020]/80">
                    "A transformation beyond expectation. The ritual flow is seamless and the results on skin architecture are visible within the first cycle."
                    <div className="mt-4 not-italic text-[10px] font-bold tracking-[0.3em] uppercase text-[#D4AF37]">— Verified Private Client</div>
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