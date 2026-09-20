import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify"
import { useState, useEffect } from "react";
import { login } from "../redux/apiCalls";
import 'react-toastify/dist/ReactToastify.css';
import { useDispatch, useSelector } from "react-redux";
import { FaEye, FaEyeSlash, FaEnvelope, FaLock, FaArrowLeft, FaStar } from 'react-icons/fa';

const Login = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (user.currentUser) {
      navigate("/");
    }
  }, [user.currentUser, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error("Credentials required");
      return;
    }
    
    try {
      setLoading(true);
      await login(dispatch, { email, password });
      
      setTimeout(() => {
        if (user.currentUser) {
          setIsTransitioning(true);
          toast.success("Identity Verified. Welcome back.");
          setTimeout(() => navigate("/"), 800);
        } else {
          toast.error("The credentials provided do not match our archives.");
        }
      }, 1000);
    } catch (error) {
      toast.error("Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`min-h-screen bg-white pt-24 pb-12 px-4 flex items-center justify-center transition-all duration-700 ${isTransitioning ? 'opacity-0 scale-105' : 'opacity-100'}`}>
      {/* Marble Texture Background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="max-w-5xl w-full relative z-10">
        <ToastContainer theme="dark" />

        <Link 
          to="/" 
          className="inline-flex items-center text-[#023020] hover:text-[#D4AF37] mb-8 text-[10px] font-bold tracking-[0.3em] uppercase transition-all"
        >
          <FaArrowLeft className="mr-3" /> Return to Boutique
        </Link>

        <div className="bg-white border border-[#023020]/10 shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px] rounded-sm">
          
          {/* Brand Visual Side */}
          <div className="hidden md:flex md:w-5/12 bg-[#023020] relative items-center justify-center p-12 overflow-hidden">
            {/* Subtle Gold Foil Pattern Overlay */}
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]" />
            
            <div className="relative z-10 text-center space-y-6">
               <span className="text-[#D4AF37] font-serif text-7xl font-bold block mb-4">DB</span>
               <div className="h-[1px] w-12 bg-[#D4AF37] mx-auto opacity-40" />
               <h2 className="text-white font-serif text-2xl italic">The Beauty Sanctuary</h2>
               <p className="text-white/40 text-[9px] tracking-[0.4em] uppercase font-bold">Authenticated Access</p>
            </div>

            {/* Bottom floating serial indicator */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[8px] text-white/20 tracking-[0.5em] uppercase font-black">
              EST. 2026 • PARIS / NAIROBI
            </div>
          </div>

          {/* Form Side */}
          <div className="w-full md:w-7/12 p-10 md:p-16 flex flex-col justify-center bg-white">
            <div className="mb-12">
              <h4 className="text-[#D4AF37] font-bold tracking-[0.4em] text-[10px] uppercase mb-4 text-center md:text-left">
                Concierge
              </h4>
              <h1 className="text-4xl font-serif font-bold text-[#023020] mb-4 text-center md:text-left">
                Sign In
              </h1>
              <p className="text-[#023020]/50 text-sm font-light leading-relaxed text-center md:text-left italic">
                Access your bespoke rituals and curated collections.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-8">
              <div className="group">
                <label className="block text-[#023020]/40 text-[9px] font-black tracking-[0.3em] uppercase mb-2 group-focus-within:text-[#D4AF37] transition-colors">
                  Email Architecture
                </label>
                <div className="relative border-b border-[#023020]/10 group-focus-within:border-[#D4AF37] transition-all">
                  <div className="absolute inset-y-0 left-0 flex items-center text-[#D4AF37]">
                    <FaEnvelope className="text-xs" />
                  </div>
                  <input
                    type="email"
                    className="w-full pl-8 py-4 bg-transparent text-[#023020] text-sm focus:outline-none placeholder:text-gray-200"
                    placeholder="elizabeth@dubois.com"
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="group">
                <label className="block text-[#023020]/40 text-[9px] font-black tracking-[0.3em] uppercase mb-2 group-focus-within:text-[#D4AF37] transition-colors">
                  Private Key
                </label>
                <div className="relative border-b border-[#023020]/10 group-focus-within:border-[#D4AF37] transition-all">
                  <div className="absolute inset-y-0 left-0 flex items-center text-[#D4AF37]">
                    <FaLock className="text-xs" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full pl-8 pr-12 py-4 bg-transparent text-[#023020] text-sm focus:outline-none"
                    placeholder="••••••••"
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center text-[#023020]/20 hover:text-[#D4AF37] transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between py-2">
                <label className="flex items-center cursor-pointer group">
                  <input type="checkbox" className="sr-only" />
                  <div className="w-4 h-4 border border-[#023020]/20 rounded-sm mr-3 flex items-center justify-center group-hover:border-[#D4AF37] transition-all">
                     <div className="w-2 h-2 bg-[#D4AF37] opacity-0 group-hover:opacity-20"></div>
                  </div>
                  <span className="text-[10px] text-[#023020]/60 font-bold uppercase tracking-widest">Maintain Session</span>
                </label>

                <Link to="/forgot-password" title="Forgot Password" className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest hover:text-[#023020] transition-colors">
                  Recover Access
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#023020] text-[#D4AF37] py-5 font-bold text-[11px] tracking-[0.5em] uppercase hover:bg-[#05402a] transition-all shadow-xl disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Authorize Access"}
              </button>
            </form>

            <div className="mt-12 pt-8 border-t border-[#023020]/5 text-center">
              <p className="text-[#023020]/40 text-[10px] font-bold tracking-[0.2em] uppercase">
                New to the Collective?{" "}
                <Link to="/create-account" className="text-[#D4AF37] hover:text-[#023020] transition-colors">
                  Register Your Identity
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;