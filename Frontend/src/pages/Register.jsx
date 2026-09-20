import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { userRequest } from "../requestMethods"
import { toast, ToastContainer } from "react-toastify"
import 'react-toastify/dist/ReactToastify.css';
import { FaEye, FaEyeSlash, FaEnvelope, FaLock, FaUser, FaArrowLeft, FaPhone, FaStar } from 'react-icons/fa';
import { useDispatch } from "react-redux";
import { loginSuccess } from "../redux/userRedux";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [phone, setPhone] = useState("")
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handlePhoneChange = (e) => {
    // Basic Kenyan format logic
    let cleaned = e.target.value.replace(/\D/g, '');
    if (cleaned.startsWith('0')) cleaned = '254' + cleaned.slice(1);
    setPhone(cleaned);
  }

  const handleRegister = async (e) => {
    e.preventDefault()

    if (!name || !email || !password || !confirmPassword) {
      toast.error("All identifiers are required.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Keys do not match. Please verify passwords.");
      return;
    }

    if (!agreeToTerms) {
      toast.error("Agreement to the Collective Terms is required.");
      return;
    }

    try {
      setLoading(true);
      const registrationData = { name, email, password, phone };
      const response = await userRequest.post("/auth/register", registrationData);
      
      if (response.data) {
        dispatch(loginSuccess(response.data));
        localStorage.setItem('currentUser', JSON.stringify(response.data));
        setIsTransitioning(true);
        toast.success("Identity Registered. Welcome to the Collective.");
        
        setTimeout(() => {
          navigate("/");
          window.location.reload();
        }, 2000);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed.");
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

        <div className="bg-white border border-[#023020]/10 shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[700px] rounded-sm">
          
          {/* Brand Visual Side (The Vault) */}
          <div className="hidden md:flex md:w-5/12 bg-[#023020] relative items-center justify-center p-12 overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]" />
            
            <div className="relative z-10 text-center space-y-6">
               <span className="text-[#D4AF37] font-serif text-7xl font-bold block mb-4">DB</span>
               <div className="h-[1px] w-12 bg-[#D4AF37] mx-auto opacity-40" />
               <h2 className="text-white font-serif text-2xl italic leading-relaxed">Join the <br/> Ritual Collective</h2>
               <p className="text-white/40 text-[9px] tracking-[0.4em] uppercase font-bold">Member Acquisition</p>
            </div>

            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[8px] text-white/20 tracking-[0.5em] uppercase font-black">
              EST. 2026 • PARIS / NAIROBI
            </div>
          </div>

          {/* Form Side */}
          <div className="w-full md:w-7/12 p-10 md:p-14 flex flex-col justify-center bg-white">
            <div className="mb-10">
              <h4 className="text-[#D4AF37] font-bold tracking-[0.4em] text-[10px] uppercase mb-4">Account Creation</h4>
              <h1 className="text-4xl font-serif font-bold text-[#023020] mb-2">Register Identity</h1>
              <p className="text-[#023020]/50 text-sm font-light italic">Enter your details to access bespoke beauty rituals.</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div className="group">
                  <label className="block text-[#023020]/40 text-[9px] font-black tracking-[0.3em] uppercase mb-2 group-focus-within:text-[#D4AF37]">Full Name</label>
                  <div className="relative border-b border-[#023020]/10 group-focus-within:border-[#D4AF37] transition-all">
                    <input type="text" className="w-full py-3 bg-transparent text-[#023020] text-sm focus:outline-none" placeholder="Elizabeth Dubois" onChange={(e) => setName(e.target.value)} required />
                  </div>
                </div>
                {/* Phone */}
                <div className="group">
                  <label className="block text-[#023020]/40 text-[9px] font-black tracking-[0.3em] uppercase mb-2 group-focus-within:text-[#D4AF37]">Telephone</label>
                  <div className="relative border-b border-[#023020]/10 group-focus-within:border-[#D4AF37] transition-all">
                    <input type="tel" className="w-full py-3 bg-transparent text-[#023020] text-sm focus:outline-none" placeholder="254..." onChange={handlePhoneChange} />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="group">
                <label className="block text-[#023020]/40 text-[9px] font-black tracking-[0.3em] uppercase mb-2 group-focus-within:text-[#D4AF37]">Email Architecture</label>
                <div className="relative border-b border-[#023020]/10 group-focus-within:border-[#D4AF37] transition-all">
                  <input type="email" className="w-full py-3 bg-transparent text-[#023020] text-sm focus:outline-none" placeholder="elizabeth@dubois.com" onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Passwords */}
                <div className="group">
                  <label className="block text-[#023020]/40 text-[9px] font-black tracking-[0.3em] uppercase mb-2 group-focus-within:text-[#D4AF37]">Private Key</label>
                  <div className="relative border-b border-[#023020]/10 group-focus-within:border-[#D4AF37] transition-all flex items-center">
                    <input type={showPassword ? "text" : "password"} className="w-full py-3 bg-transparent text-[#023020] text-sm focus:outline-none" onChange={(e) => setPassword(e.target.value)} required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-[#023020]/20 hover:text-[#D4AF37]">{showPassword ? <FaEyeSlash /> : <FaEye />}</button>
                  </div>
                </div>
                <div className="group">
                  <label className="block text-[#023020]/40 text-[9px] font-black tracking-[0.3em] uppercase mb-2 group-focus-within:text-[#D4AF37]">Confirm Key</label>
                  <div className="relative border-b border-[#023020]/10 group-focus-within:border-[#D4AF37] transition-all flex items-center">
                    <input type={showConfirmPassword ? "text" : "password"} className="w-full py-3 bg-transparent text-[#023020] text-sm focus:outline-none" onChange={(e) => setConfirmPassword(e.target.value)} required />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="text-[#023020]/20 hover:text-[#D4AF37]">{showConfirmPassword ? <FaEyeSlash /> : <FaEye />}</button>
                  </div>
                </div>
              </div>

              <div className="py-4">
                <label className="flex items-center cursor-pointer group">
                  <input type="checkbox" className="sr-only" checked={agreeToTerms} onChange={(e) => setAgreeToTerms(e.target.checked)} />
                  <div className={`w-4 h-4 border ${agreeToTerms ? 'bg-[#023020] border-[#023020]' : 'border-[#023020]/20'} rounded-sm mr-3 flex items-center justify-center transition-all`}>
                    {agreeToTerms && <div className="w-1.5 h-1.5 bg-[#D4AF37] rounded-full"></div>}
                  </div>
                  <span className="text-[10px] text-[#023020]/60 font-bold uppercase tracking-widest">Accept Collective Terms & Privacy</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#023020] text-[#D4AF37] py-5 font-bold text-[11px] tracking-[0.5em] uppercase hover:bg-[#05402a] transition-all shadow-xl disabled:opacity-50"
              >
                {loading ? "Registering..." : "Initialize Membership"}
              </button>
            </form>

            <div className="mt-10 pt-6 border-t border-[#023020]/5 text-center">
              <p className="text-[#023020]/40 text-[10px] font-bold tracking-[0.2em] uppercase">
                Existing Member?{" "}
                <Link to="/login" className="text-[#D4AF37] hover:text-[#023020] transition-colors">Authorize Session</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register;