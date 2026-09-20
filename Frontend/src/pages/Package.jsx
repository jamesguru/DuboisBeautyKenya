import { useState, useEffect, useRef } from "react";
import { userRequest } from "../requestMethods";
import { useDispatch, useSelector } from "react-redux";
import { addProduct } from "../redux/cartRedux";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import { showAverageRating } from "../components/Ratings";

const Packages = () => {
  const [step, setStep] = useState(1);
  const [products, setProducts] = useState([]);
  const [bundles, setBundles] = useState([]); 
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [bundlesLoading, setBundlesLoading] = useState(true);
  const [showAddAnimation, setShowAddAnimation] = useState(false);
  const [animatingProduct, setAnimatingProduct] = useState(null);
  const [activeTab, setActiveTab] = useState("prebuilt"); 

  const dispatch = useDispatch();

  // Branding Constants
  const brandGreen = "#023020";
  const brandGold = "#D4AF37";

  useEffect(() => {
    const getBundles = async () => {
      setBundlesLoading(true);
      try {
        const res = await userRequest.get("/bundles");
        const prebuiltBundles = res.data.filter(bundle => bundle.isPrebuilt);
        setBundles(prebuiltBundles);
      } catch (error) {
        toast.error("Failed to load curated collections");
      } finally {
        setBundlesLoading(false);
      }
    };
    getBundles();
  }, []);

  useEffect(() => {
    const getProducts = async () => {
      setIsLoading(true);
      try {
        const res = await userRequest.get("/products");
        setProducts(res.data);
        setFilteredProducts(res.data);
      } catch (error) {
        toast.error("Inventory error");
      } finally {
        setIsLoading(false);
      }
    };
    getProducts();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = products.filter(product =>
        product.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.categories?.some(cat => cat.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [searchTerm, products]);

  const handleAddToPackage = (product) => {
    setAnimatingProduct(product);
    setShowAddAnimation(true);
    setTimeout(() => {
      setSelectedProducts(prev => {
        const exists = prev.find(p => p._id === product._id);
        if (!exists) return [...prev, { ...product, quantity: 1 }];
        return prev;
      });
      setShowAddAnimation(false);
      toast.success(`${product.title} added to ritual`);
    }, 2000);
  };

  // Step navigation helper
  const handleProceedToStep2 = () => {
    if (selectedProducts.length === 0) {
      toast.warn("Please add at least one formulation to your collective.");
      return;
    }
    setStep(2);
  };

  // Removes a formulation row inside the step 2 confirmation layout or floating drawer
  const handleRemoveProduct = (id) => {
    setSelectedProducts(prev => prev.filter(p => p._id !== id));
    toast.info("Formulation removed from draft");
    
    // Fallback step safety if user clears all items manually
    if (selectedProducts.length <= 1) {
      setStep(1);
    }
  };

  // Determines accurate cost property matrix
  const getProductPrice = (product) => {
    return product.discountedPrice || product.originalPrice || 0;
  };

  // Maps cumulative pricing aggregates for custom selections
  const getPackageTotal = () => {
    return selectedProducts.reduce((acc, current) => {
      return acc + (getProductPrice(current) * (current.quantity || 1));
    }, 0);
  };

  // Dispatches prebuilt package objects safely to your global Redux store
  const handleAddPrebuiltPackageToCart = (bundle) => {
    dispatch(addProduct({
      _id: bundle._id,
      title: bundle.name,
      img: [bundle.image],
      price: bundle.discountedPrice || bundle.originalPrice,
      quantity: 1,
      isBundle: true
    }));
    toast.success(`${bundle.name} added to cart`);
  };

  const handlePlaceOrder = () => {
    selectedProducts.forEach(product => {
      dispatch(addProduct({ 
        ...product, 
        quantity: 1, 
        price: getProductPrice(product) 
      }));
    });
    toast.success("Collective added to cart");
    setTimeout(() => { window.location.href = '/cart'; }, 1500);
  };

  // Add to Package Animation (Dubois Box Edition)
  const AddToPackageAnimation = () => {
    if (!animatingProduct) return null;
    return (
      <div className="fixed inset-0 z-[999] flex items-center justify-center pointer-events-none">
        <div className="relative">
          {/* Dubois Gold-Trimmed Box */}
          <div className="w-40 h-40 bg-[#023020] rounded-sm relative shadow-2xl border border-[#D4AF37]/50 flex items-center justify-center">
            <div className="text-[#D4AF37] font-serif text-3xl font-bold">DB</div>
            {/* Box Lid */}
            <div className="absolute top-0 left-0 w-full h-2 bg-[#D4AF37] opacity-50"></div>
          </div>
          
          {/* Flying Product */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-32 animate-fly-to-bag">
            <div className="bg-white rounded-sm shadow-2xl border border-[#D4AF37]/30 p-2 transform rotate(12deg)">
              <img src={animatingProduct.img?.[0]} alt="" className="w-20 h-20 object-cover" />
            </div>
          </div>

          <div className="absolute top-10 left-10 text-[#D4AF37] animate-sparkle-1">✦</div>
          <div className="absolute top-5 right-10 text-[#D4AF37] animate-sparkle-2">✦</div>
        </div>
      </div>
    );
  };

  // Prebuilt Packages Section (Grid)
  const renderPrebuiltPackages = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mt-12">
      {bundles.map(bundle => (
        <div key={bundle._id} className="group bg-white border border-[#023020]/10 hover:border-[#D4AF37]/50 transition-all duration-500 overflow-hidden shadow-sm hover:shadow-2xl">
          <div className="relative h-64 overflow-hidden">
            <img src={bundle.image} alt={bundle.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-110" />
            <div className="absolute inset-0 bg-[#023020]/20 group-hover:bg-transparent transition-colors"></div>
            {bundle.badge && (
              <div className="absolute top-4 right-4 px-4 py-1 bg-[#D4AF37] text-[#023020] text-[9px] font-black tracking-widest uppercase">
                {bundle.badge}
              </div>
            )}
          </div>
          <div className="p-8">
            <h3 className="font-serif text-2xl text-[#023020] mb-3">{bundle.name}</h3>
            <p className="text-[#023020]/60 text-sm font-light mb-6 leading-relaxed">{bundle.description}</p>
            <div className="flex items-center justify-between mb-8">
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-[#023020]">KES {bundle.discountedPrice}</span>
                {bundle.originalPrice > bundle.discountedPrice && (
                  <span className="text-gray-400 line-through text-sm italic">Was KES {bundle.originalPrice}</span>
                )}
              </div>
            </div>
            <button
              onClick={() => handleAddPrebuiltPackageToCart(bundle)}
              className="w-full bg-[#023020] text-[#D4AF37] py-4 text-[10px] font-bold tracking-[0.3em] uppercase hover:bg-white hover:text-[#023020] border border-[#023020] transition-all"
            >
              Acquire Ritual
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="relative px-4 py-24 bg-white min-h-screen overflow-hidden">
      <ToastContainer theme="dark" />
      {showAddAnimation && <AddToPackageAnimation />}

      {/* Subtle Marble Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <h4 className="text-[#D4AF37] font-bold tracking-[0.5em] text-[10px] uppercase">The Collection</h4>
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-[#023020]">
            Ritual <span className="italic text-[#D4AF37]">Architect</span>
          </h1>
          <p className="text-[#023020]/60 max-w-xl mx-auto font-light leading-relaxed">
            Select a curated masterpiece or architect your own personalized skincare suite.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex justify-center mb-20">
          <div className="inline-flex border border-[#023020]/10 p-1 bg-[#f9f5f0]">
            <button
              onClick={() => { setActiveTab("prebuilt"); setStep(1); }}
              className={`px-10 py-3 text-[10px] font-bold tracking-widest uppercase transition-all ${activeTab === "prebuilt" ? "bg-[#023020] text-[#D4AF37]" : "text-[#023020]/40 hover:text-[#023020]"}`}
            >
              Curated Sets
            </button>
            <button
              onClick={() => setActiveTab("custom")}
              className={`px-10 py-3 text-[10px] font-bold tracking-widest uppercase transition-all ${activeTab === "custom" ? "bg-[#023020] text-[#D4AF37]" : "text-[#023020]/40 hover:text-[#023020]"}`}
            >
              Bespoke Builder
            </button>
          </div>
        </div>

        {/* Steps for Custom Builder */}
        {activeTab === "custom" && (
          <div className="max-w-xl mx-auto mb-20">
            <div className="flex justify-between items-center relative">
              <div className="absolute top-1/2 left-0 w-full h-[1px] bg-[#023020]/10 -z-10"></div>
              {[1, 2, 3].map((num) => (
                <div key={num} className={`w-10 h-10 rounded-full flex items-center justify-center text-[11px] font-bold border-2 transition-all duration-500 ${step >= num ? 'bg-[#023020] border-[#D4AF37] text-[#D4AF37] shadow-xl' : 'bg-white border-[#023020]/10 text-[#023020]/20'}`}>
                  {num}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-4 text-[9px] font-black tracking-widest uppercase text-[#023020]/40">
              <span className={step >= 1 ? "text-[#023020]" : ""}>Curation</span>
              <span className={step >= 2 ? "text-[#023020]" : ""}>Verification</span>
              <span className={step >= 3 ? "text-[#023020]" : ""}>Acquisition</span>
            </div>
          </div>
        )}

        {/* Dynamic Content */}
        {activeTab === "prebuilt" ? renderPrebuiltPackages() : (
           step === 1 && (
             <div className="space-y-12 pb-32"> {/* Added padding to clear floating dock */}
               <div className="max-w-2xl mx-auto relative">
                 <input
                   type="text"
                   placeholder="Refine inventory..."
                   onChange={(e) => setSearchTerm(e.target.value)}
                   className="w-full bg-transparent border-b border-[#023020]/20 py-4 px-10 focus:outline-none focus:border-[#D4AF37] text-sm italic transition-all"
                 />
                 <svg className="absolute left-0 top-4 w-5 h-5 text-[#D4AF37]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
               </div>
               
               <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                 {filteredProducts.map(product => (
                   <div key={product._id} className="group flex flex-col space-y-4">
                     <div className="relative aspect-[3/4] bg-[#fcfaf7] overflow-hidden border border-[#023020]/5 group-hover:border-[#D4AF37]/30 transition-all">
                       <img src={product.img?.[0]} alt={product.title} className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105" />
                       <button
                         onClick={() => handleAddToPackage(product)}
                         className="absolute bottom-0 left-0 w-full bg-[#023020] text-[#D4AF37] py-3 text-[9px] font-bold tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-all"
                       >
                         Add to Collective
                       </button>
                     </div>
                     <div className="text-center">
                       <h5 className="text-[11px] font-bold text-[#023020] tracking-tight uppercase line-clamp-1">{product.title}</h5>
                       <p className="text-[10px] text-[#D4AF37] font-black">KES {product.discountedPrice || product.originalPrice}</p>
                     </div>
                   </div>
                 ))}
               </div>
             </div>
           )
        )}

        {/* PREMIUM VISUAL FLOATING MULTI-PRODUCT DOCK PANEL */}
        {selectedProducts.length > 0 && activeTab === "custom" && step === 1 && (
          <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-gradient-to-t from-[#023020] via-[#023020]/98 to-[#023020]/90 backdrop-blur-md border-t-2 border-[#D4AF37]/40 shadow-[0_-15px_30px_rgba(0,0,0,0.3)] animate-slide-up">
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-4 justify-between">
              
              {/* Product Layout Track */}
              <div className="flex flex-col items-start w-full md:w-auto">
                <span className="text-[9px] text-[#D4AF37] tracking-[0.2em] font-bold uppercase mb-2">
                  Collective Composition ({selectedProducts.length})
                </span>
                <div className="flex items-center gap-3 overflow-x-auto max-w-full pb-1 scrollbar-thin">
                  {selectedProducts.map((p) => (
                    <div key={p._id} className="relative group/thumb flex-shrink-0 w-12 h-14 bg-white/5 border border-white/10 rounded-sm overflow-hidden p-0.5">
                      <img src={p.img?.[0]} className="w-full h-full object-cover" alt="" />
                      <button 
                        onClick={() => handleRemoveProduct(p._id)}
                        className="absolute -top-1 -right-1 bg-red-600 text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity shadow-md font-bold"
                        title="Remove product"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interaction Call to Action */}
              <div className="flex items-center justify-between w-full md:w-auto gap-6 border-t md:border-t-0 border-white/10 pt-2 md:pt-0">
                <div className="text-left hidden sm:block">
                  <p className="text-[9px] text-white/40 tracking-wider uppercase">Running Valuation</p>
                  <p className="text-xl font-serif text-[#D4AF37] font-bold">KES {getPackageTotal()}</p>
                </div>
                <button
                  onClick={handleProceedToStep2}
                  className="w-full sm:w-auto bg-[#D4AF37] text-[#023020] px-8 py-3.5 text-[10px] font-black tracking-[0.25em] uppercase shadow-xl hover:bg-white transition-all flex items-center justify-center gap-3 border-2 border-transparent hover:border-[#023020]"
                >
                  Verify Collective
                  <span className="text-xs">✦</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {activeTab === "custom" && step === 2 && (
          <div className="max-w-4xl mx-auto bg-white border border-[#023020]/10 p-12 shadow-2xl">
            <h2 className="font-serif text-4xl text-[#023020] mb-12 text-center underline underline-offset-8 decoration-[#D4AF37]/30">The Collective Draft</h2>
            <div className="space-y-6 mb-12">
              {selectedProducts.map(p => (
                <div key={p._id} className="flex items-center gap-6 pb-6 border-b border-[#023020]/5">
                  <img src={p.img?.[0]} className="w-20 h-24 object-cover" alt="" />
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-[#023020] uppercase">{p.title}</h4>
                    <p className="text-xs text-[#D4AF37] font-bold">KES {getProductPrice(p)}</p>
                  </div>
                  <button onClick={() => handleRemoveProduct(p._id)} className="text-[10px] text-red-800 font-bold uppercase tracking-widest opacity-40 hover:opacity-100">Remove</button>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mb-12">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#023020]/40">Total Valuation</span>
              <span className="text-4xl font-serif font-bold text-[#023020]">KES {getPackageTotal()}</span>
            </div>
            <div className="flex gap-6">
              <button onClick={() => setStep(1)} className="flex-1 border border-[#023020]/20 py-4 text-[10px] font-bold uppercase tracking-widest">Add more Items</button>
              <button onClick={() => setStep(3)} className="flex-1 bg-[#023020] text-[#D4AF37] py-4 text-[10px] font-bold uppercase tracking-widest transition-all">Proceed to Acquisition</button>
            </div>
          </div>
        )}

        {activeTab === "custom" && step === 3 && (
          <div className="max-w-2xl mx-auto text-center space-y-12 py-12 bg-[#023020] text-white p-16 border-2 border-[#D4AF37]/40 shadow-2xl">
            <h2 className="font-serif text-5xl text-[#D4AF37]">The Ritual is Ready</h2>
            <p className="text-white/60 font-light tracking-wide italic leading-relaxed">
              Your bespoke selection has been curated according to the Dubois standard. Proceed to acquisition to begin your journey.
            </p>
            <div className="py-8 border-y border-white/10 flex justify-between text-xs tracking-widest uppercase">
              <span>Items for Acquisition: {selectedProducts.length}</span>
              <span className="text-[#D4AF37] font-bold">Valuation: KES {getPackageTotal()}</span>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setStep(2)} className="flex-1 border border-white/20 text-white py-6 font-bold uppercase tracking-[0.2em] text-[10px]">Review Layout</button>
              <button 
                onClick={handlePlaceOrder}
                className="flex-[2] bg-[#D4AF37] text-[#023020] py-6 font-black tracking-[0.4em] uppercase hover:bg-white transition-all shadow-2xl"
              >
                Confirm Acquisition
              </button>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fly-to-bag {
          0% { transform: translate(-50%, -80px) scale(1) rotate(12deg); opacity: 1; }
          100% { transform: translate(-50%, 60px) scale(0.8) rotate(0deg); opacity: 0; }
        }
        @keyframes sparkle-1 {
          0%, 100% { opacity: 0; transform: scale(0); }
          50% { opacity: 1; transform: scale(1.5); }
        }
        @keyframes slide-up {
          0% { transform: translateY(100%); }
          100% { transform: translateY(0); }
        }
        .animate-fly-to-bag { animation: fly-to-bag 2s ease-in-out forwards; }
        .animate-sparkle-1 { animation: sparkle-1 2s ease-in-out infinite; }
        .animate-sparkle-2 { animation: sparkle-1 2s ease-in-out 0.4s infinite; }
        .animate-slide-up { animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        /* Custom horizontal layout utility scroll treatment */
        .scrollbar-thin::-webkit-scrollbar {
          height: 3px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background-color: rgba(212, 175, 55, 0.3);
          border-radius: 9px;
        }
      `}</style>
    </div>
  );
};

export default Packages;