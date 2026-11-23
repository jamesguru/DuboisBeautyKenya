import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { userRequest } from "../requestMethods";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
  FaUser,
  FaArrowLeft,
  FaPhone,
  FaCheckCircle
} from "react-icons/fa";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../redux/userRedux";

const Register = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const prefill = location.state || {};

  const formatKenyanPhone = (raw = "") => {
    let cleaned = String(raw).replace(/\D/g, "");
    if (cleaned.startsWith("0")) cleaned = "254" + cleaned.slice(1);
    return cleaned;
  };

  const [name, setName] = useState(prefill.prefillName || "");
  const [email, setEmail] = useState(prefill.prefillEmail || "");
  const [phone, setPhone] = useState(formatKenyanPhone(prefill.prefillPhone || ""));
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  const clearTimetableSession = () => {
    try {
      sessionStorage.removeItem("dubois_last_timetable");
    } catch (err) {
      // Ignore storage errors
    }
  };

  // Pre-fill from sessionStorage if the user came from the timetable flow
  useEffect(() => {
    if (!prefill.prefillName && !prefill.prefillEmail) {
      try {
        const saved = sessionStorage.getItem("dubois_last_timetable");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.client) {
            if (!name && parsed.client.name) setName(parsed.client.name);
            if (!email && parsed.client.email) setEmail(parsed.client.email);
            if (!phone && parsed.client.phone) setPhone(formatKenyanPhone(parsed.client.phone));
          }
        }
      } catch (err) {
        // Ignore storage errors
      }
    }
  }, []);

  const handlePhoneChange = (e) => {
    let cleaned = e.target.value.replace(/\D/g, "");
    if (cleaned.startsWith("0")) cleaned = "254" + cleaned.slice(1);
    if (cleaned.length > 12) cleaned = cleaned.slice(0, 12);
    setPhone(cleaned);
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      toast.error("Please fill in your name, email, and password.");
      return;
    }

    if (password.length < 6) {
      toast.error("Please choose a password with at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Your passwords do not match. Please check and try again.");
      return;
    }

    if (!agreeToTerms) {
      toast.error("Please tick the box to accept our Terms & Privacy Policy.");
      return;
    }

    try {
      setLoading(true);
      const registrationData = {
        name: name.trim(),
        email: email.trim(),
        password,
        phone
      };

      const response = await userRequest.post("/auth/register", registrationData);

      if (response.status === 200 || response.status === 201 || response.data) {
        dispatch(loginSuccess(response.data));
        localStorage.setItem("currentUser", JSON.stringify(response.data));
        clearTimetableSession();

        navigate("/skincare-timetable", { replace: true });
        
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pt-28 pb-16 px-4 flex items-center justify-center relative">
      <div className="max-w-5xl w-full relative z-10">
        <ToastContainer theme="dark" />

        <Link
          to="/"
          onClick={clearTimetableSession}
          className="inline-flex items-center text-[#023020] hover:text-[#D4AF37] mb-6 text-xs font-bold tracking-wider uppercase transition-all"
        >
          <FaArrowLeft className="mr-2" /> Back to Shop
        </Link>

        <div className="bg-white border border-[#023020]/10 shadow-2xl overflow-hidden flex flex-col md:flex-row rounded-sm">
          
          {/* Left Brand Panel */}
          <div className="hidden md:flex md:w-5/12 bg-[#023020] relative flex-col justify-between p-10 lg:p-12 overflow-hidden text-white">
            <div className="relative z-10">
              <span className="text-[#D4AF37] font-serif text-5xl font-bold block mb-3">DB</span>
              <div className="h-[2px] w-12 bg-[#D4AF37] mb-6" />
              <h2 className="text-white font-serif text-3xl font-bold leading-snug mb-3">
                Welcome to Dubois Beauty
              </h2>
              <p className="text-white/80 text-sm leading-relaxed">
                Create your free account in 15 seconds to track your Nairobi & countrywide deliveries, save your skin routines, and get member-only bundle discounts.
              </p>
            </div>

            <div className="relative z-10 space-y-3 text-xs text-white/85 border-t border-white/10 pt-6">
              <div className="flex items-center gap-2.5">
                <FaCheckCircle className="text-[#D4AF37] shrink-0" />
                <span>Free 7-Day PDF Skincare Timetable</span>
              </div>
              <div className="flex items-center gap-2.5">
                <FaCheckCircle className="text-[#D4AF37] shrink-0" />
                <span>Easy M-Pesa & Pay-on-Delivery Checkout</span>
              </div>
              <div className="flex items-center gap-2.5">
                <FaCheckCircle className="text-[#D4AF37] shrink-0" />
                <span>100% Authentic KEBS-Verified Skincare</span>
              </div>
            </div>
          </div>

          {/* Right Side: Registration Form */}
          <div className="w-full md:w-7/12 p-6 sm:p-10 md:p-12 flex flex-col justify-center bg-white">
            <div className="mb-8">
              <span className="text-[#D4AF37] font-bold tracking-[0.2em] text-xs uppercase block mb-1.5">
                Karibu • Free Membership
              </span>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#023020] mb-2">
                Create Your Account
              </h1>
              <p className="text-[#023020]/65 text-sm">
                {prefill.prefillName
                  ? `We pre-filled your details from your timetable, ${prefill.prefillName.split(" ")[0]}! Just pick a password below.`
                  : "Fill in your details below to get started."}
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-[#023020] text-xs font-bold uppercase tracking-wider mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37] text-xs" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Wanjiku Kamau"
                      className="w-full pl-9 pr-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                {/* Phone / WhatsApp */}
                <div>
                  <label className="block text-[#023020] text-xs font-bold uppercase tracking-wider mb-1.5">
                    Phone / WhatsApp
                  </label>
                  <div className="relative">
                    <FaPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37] text-xs" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={handlePhoneChange}
                      placeholder="e.g. 0712345678"
                      className="w-full pl-9 pr-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-[#023020] text-xs font-bold uppercase tracking-wider mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37] text-xs" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. wanjiku@gmail.com"
                    className="w-full pl-9 pr-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                    required
                  />
                </div>
              </div>

              {/* Passwords */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#023020] text-xs font-bold uppercase tracking-wider mb-1.5">
                    Create Password *
                  </label>
                  <div className="relative flex items-center">
                    <FaLock className="absolute left-3.5 text-[#D4AF37] text-xs" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full pl-9 pr-10 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 text-[#023020]/40 hover:text-[#023020]"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[#023020] text-xs font-bold uppercase tracking-wider mb-1.5">
                    Confirm Password *
                  </label>
                  <div className="relative flex items-center">
                    <FaLock className="absolute left-3.5 text-[#D4AF37] text-xs" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-type password"
                      className="w-full pl-9 pr-10 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 text-[#023020]/40 hover:text-[#023020]"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="pt-1">
                <label className="flex items-center cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreeToTerms}
                    onChange={(e) => setAgreeToTerms(e.target.checked)}
                    className="accent-[#023020] w-4 h-4 mr-2.5 rounded-sm"
                  />
                  <span className="text-xs text-[#023020]/75">
                    I agree to the Dubois Beauty Terms & Privacy Policy
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#023020] text-[#D4AF37] py-4 px-6 rounded-sm font-bold text-xs tracking-widest uppercase hover:bg-[#05402a] transition-all shadow-lg disabled:opacity-50"
              >
                {loading ? "Creating Your Account..." : "Create Free Account"}
              </button>
            </form>

            <div className="mt-8 pt-5 border-t border-[#023020]/10 text-center">
              <p className="text-[#023020]/65 text-xs">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="text-[#023020] font-bold underline hover:text-[#D4AF37] transition-colors"
                >
                  Sign In Here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;