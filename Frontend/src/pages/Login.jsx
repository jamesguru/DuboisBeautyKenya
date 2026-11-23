import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { useState, useEffect } from "react";
import { login } from "../redux/apiCalls";
import "react-toastify/dist/ReactToastify.css";
import { useDispatch, useSelector } from "react-redux";
import {
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
  FaArrowLeft,
  FaCheckCircle
} from "react-icons/fa";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redirect to homepage as soon as currentUser is set
  useEffect(() => {
    if (user.currentUser) {
      navigate("/", { replace: true });
    }
  }, [user.currentUser, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Please enter both your email and password.");
      return;
    }

    try {
      setLoading(true);
      await login(dispatch, { email: email.trim(), password });
    } catch (error) {
      toast.error("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Show a clear error toast if Redux flags a login failure
  useEffect(() => {
    if (user.error) {
      toast.error("Invalid email or password. Please check and try again.");
    }
  }, [user.error]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] pt-28 pb-16 px-4 flex items-center justify-center relative">
      <div className="max-w-5xl w-full relative z-10">
        <ToastContainer theme="dark" />

        <Link
          to="/"
          className="inline-flex items-center text-[#023020] hover:text-[#D4AF37] mb-6 text-xs font-bold tracking-wider uppercase transition-all"
        >
          <FaArrowLeft className="mr-2" /> Back to Shop
        </Link>

        <div className="bg-white border border-[#023020]/10 shadow-2xl overflow-hidden flex flex-col md:flex-row rounded-sm">
          
          {/* Left Brand Panel (Matches Register.jsx) */}
          <div className="hidden md:flex md:w-5/12 bg-[#023020] relative flex-col justify-between p-10 lg:p-12 overflow-hidden text-white">
            <div className="relative z-10">
              <span className="text-[#D4AF37] font-serif text-5xl font-bold block mb-3">DB</span>
              <div className="h-[2px] w-12 bg-[#D4AF37] mb-6" />
              <h2 className="text-white font-serif text-3xl font-bold leading-snug mb-3">
                Welcome Back to Dubois Beauty
              </h2>
              <p className="text-white/80 text-sm leading-relaxed">
                Sign in to view your saved 7-day skincare timetables, track your Nairobi & countrywide orders, and reorder your daily essentials in seconds.
              </p>
            </div>

            <div className="relative z-10 space-y-3 text-xs text-white/85 border-t border-white/10 pt-6">
              <div className="flex items-center gap-2.5">
                <FaCheckCircle className="text-[#D4AF37] shrink-0" />
                <span>Fast Nairobi CBD & Countrywide Delivery</span>
              </div>
              <div className="flex items-center gap-2.5">
                <FaCheckCircle className="text-[#D4AF37] shrink-0" />
                <span>Easy M-Pesa & Pay-on-Delivery</span>
              </div>
              <div className="flex items-center gap-2.5">
                <FaCheckCircle className="text-[#D4AF37] shrink-0" />
                <span>100% Authentic KEBS-Verified Skincare</span>
              </div>
            </div>
          </div>

          {/* Right Side: Clean, Simple Sign-In Form */}
          <div className="w-full md:w-7/12 p-6 sm:p-10 md:p-12 flex flex-col justify-center bg-white">
            <div className="mb-8">
              <span className="text-[#D4AF37] font-bold tracking-[0.2em] text-xs uppercase block mb-1.5">
                Karibu Tena
              </span>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#023020] mb-2">
                Sign In
              </h1>
              <p className="text-[#023020]/65 text-sm">
                Enter your email and password to access your account.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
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

              {/* Password */}
              <div>
                <label className="block text-[#023020] text-xs font-bold uppercase tracking-wider mb-1.5">
                  Password *
                </label>
                <div className="relative flex items-center">
                  <FaLock className="absolute left-3.5 text-[#D4AF37] text-xs" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#023020] w-4 h-4 mr-2 rounded-sm"
                  />
                  <span className="text-xs text-[#023020]/75">Keep me signed in</span>
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-bold text-[#023020] underline hover:text-[#D4AF37] transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading || user.isFetching}
                className="w-full bg-[#023020] text-[#D4AF37] py-4 px-6 rounded-sm font-bold text-xs tracking-widest uppercase hover:bg-[#05402a] transition-all shadow-lg disabled:opacity-50"
              >
                {loading || user.isFetching ? "Signing In..." : "Sign In"}
              </button>
            </form>

            <div className="mt-8 pt-5 border-t border-[#023020]/10 text-center">
              <p className="text-[#023020]/65 text-xs">
                Don’t have an account yet?{" "}
                <Link
                  to="/create-account"
                  className="text-[#023020] font-bold underline hover:text-[#D4AF37] transition-colors"
                >
                  Create Free Account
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