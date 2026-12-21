import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux"; 
import { logOut } from '../redux/userRedux';
import { 
  ShoppingBagIcon, 
  UserIcon, 
  Bars3Icon, 
  XMarkIcon,
  ArrowRightOnRectangleIcon,
  MagnifyingGlassIcon
} from "@heroicons/react/24/outline";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Typewriter Animation State
  const [placeholderText, setPlaceholderText] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const quantity = useSelector((state) => state.cart.quantity);
  const user = useSelector((state) => state.user.currentUser);

  // Easy-to-understand Skincare Search Terms
  const formulations = [
    "Brightening Toners",
    "Anti-aging Serums",
    "Oily skin routine",
    "Acne & dark spot treatment",
    "Gentle Face Wash",
    "Dry skin moisturizer",
    "Glow body oil",
    "Sunscreen SPF 50"
  ];
  
  const loopIdx = useRef(0);
  const charIdx = useRef(0);
  const isDeleting = useRef(false);
  const typingTimeout = useRef(null);

  // Scroll Tracking
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Typewriter Placeholder Animation
  useEffect(() => {
    if (isFocused) {
      setPlaceholderText("Search products (e.g. sunscreen, dark spots)...");
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
      return;
    }

    const handleType = () => {
      const currentFullText = formulations[loopIdx.current % formulations.length];
      
      if (!isDeleting.current) {
        setPlaceholderText(currentFullText.substring(0, charIdx.current + 1));
        charIdx.current++;

        if (charIdx.current === currentFullText.length) {
          typingTimeout.current = setTimeout(() => {
            isDeleting.current = true;
            handleType();
          }, 2000);
          return;
        }
      } else {
        setPlaceholderText(currentFullText.substring(0, charIdx.current - 1));
        charIdx.current--;

        if (charIdx.current === 0) {
          isDeleting.current = false;
          loopIdx.current++;
        }
      }

      const delta = isDeleting.current ? 35 : 70;
      typingTimeout.current = setTimeout(handleType, delta);
    };

    typingTimeout.current = setTimeout(handleType, 100);

    return () => {
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
    };
  }, [isFocused]);

  const handleLogout = () => {
    dispatch(logOut());
    setIsMobileMenuOpen(false);
    navigate("/login");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products/${encodeURIComponent(searchTerm.trim())}`);
      setIsMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Packages", path: "/packages" },
    { name: "Skincare", path: "/products/skincare" },
    { name: "Skin Conditions", path: "/skin-conditions" },
    { name: "Skin Clinic", path: "/skin-clinic" },
    { name: "Skincare Timetable", path: "/skincare-timetable" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? "py-3 bg-[#023020] shadow-2xl border-b border-[#D4AF37]/40" 
          : "py-5 bg-[#023020]/95 backdrop-blur-sm"
      }`}
    >
      {isScrolled && (
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-60" />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Brand Logo */}
          <div className="flex-shrink-0 flex flex-col items-center">
            <Link to="/" className="flex flex-col items-center">
              <span className="text-3xl font-serif font-bold text-[#D4AF37] leading-none tracking-tighter">
                DB
              </span>
              <div className="h-[1px] w-8 bg-[#D4AF37] mt-1 opacity-50"></div>
            </Link>
          </div>

          {/* Left Side: Desktop Links (Home, Packages, Skincare) */}
          <div className="hidden lg:flex items-center space-x-5 xl:space-x-6 ml-5">
            {navLinks.slice(0, 3).map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-[11px] font-bold tracking-[0.18em] uppercase transition-all duration-300 hover:text-[#D4AF37] whitespace-nowrap ${
                  location.pathname === link.path ? "text-[#D4AF37]" : "text-white/90"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex items-center flex-1 max-w-xs lg:max-w-sm xl:max-w-md mx-5">
            <form onSubmit={handleSearchSubmit} className="relative w-full shadow-lg rounded-sm">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder={placeholderText}
                className="w-full bg-[#fdfcfb] border-2 border-transparent rounded-sm py-2.5 pl-4 pr-11 text-sm text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 transition-all"
              />
              <button 
                type="submit" 
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#023020] hover:text-[#D4AF37] transition-colors p-1"
                aria-label="Search Products"
              >
                <MagnifyingGlassIcon className="w-5 h-5 stroke-[2.5]" />
              </button>
            </form>
          </div>

          {/* Right Side: Desktop Links (Skin Conditions, Skin Clinic, Timetable) & Account/Cart */}
          <div className="hidden md:flex items-center space-x-5 xl:space-x-6">
            <div className="hidden lg:flex items-center space-x-5 xl:space-x-6">
              {navLinks.slice(3).map((link) => {
                const isActive =
                  location.pathname === link.path ||
                  (link.path === "/skin-guide" && location.pathname.startsWith("/skin-guide/"));

                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`text-[11px] font-bold tracking-[0.18em] uppercase transition-all duration-300 hover:text-[#D4AF37] whitespace-nowrap ${
                      isActive
                        ? "text-[#D4AF37]"
                        : link.path === "/skin-clinic"
                          ? "text-[#D4AF37]/90 border-b border-[#D4AF37]/40 pb-0.5"
                          : "text-white/90"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>
            
            <div className="flex items-center space-x-5 border-l border-white/15 pl-5">
              {user ? (
                <Link to="/myaccount" title="My Account" className="text-white/90 hover:text-[#D4AF37] transition-colors">
                  <UserIcon className="w-5 h-5 stroke-[1.5]" />
                </Link>
              ) : (
                <Link to="/login" className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/95 hover:text-[#D4AF37] transition-colors">
                  Login
                </Link>
              )}
              
              <Link to="/cart" title="Shopping Bag" className="relative text-white/90 hover:text-[#D4AF37] transition-colors group">
                <ShoppingBagIcon className="w-5 h-5 stroke-[1.5]" />
                {quantity > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#D4AF37] text-[#023020] text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full animate-pop-in ring-2 ring-[#023020]">
                    {quantity}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Mobile Top Bar Actions */}
          <div className="md:hidden flex items-center space-x-4">
            {user ? (
              <Link to="/myaccount" className="text-white/90 hover:text-[#D4AF37] transition-colors">
                <UserIcon className="w-[22px] h-[22px] stroke-[1.5]" />
              </Link>
            ) : (
              <Link to="/login" className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#D4AF37] hover:text-white transition-colors">
                Login
              </Link>
            )}

            <Link to="/cart" className="relative text-white/90 hover:text-[#D4AF37] transition-colors">
              <ShoppingBagIcon className="w-[22px] h-[22px] stroke-[1.5]" />
              {quantity > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#D4AF37] text-[#023020] text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full animate-pop-in ring-1 ring-[#023020]">
                  {quantity}
                </span>
              )}
            </Link>

            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-[#D4AF37] p-1 focus:outline-none"
              aria-label="Open Menu"
            >
              {isMobileMenuOpen ? <XMarkIcon className="w-7 h-7" /> : <Bars3Icon className="w-7 h-7" />}
            </button>
          </div>

        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden mt-2 pt-1 pb-2">
          <form onSubmit={handleSearchSubmit} className="relative w-full shadow-lg rounded-sm">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={placeholderText}
              className="w-full bg-[#fdfcfb] border-2 border-transparent rounded-sm py-3 pl-4 pr-11 text-sm text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 transition-all"
            />
            <button 
              type="submit" 
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#023020] hover:text-[#D4AF37] p-1"
              aria-label="Search Products"
            >
              <MagnifyingGlassIcon className="w-5 h-5 stroke-[2.5]" />
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <div className={`md:hidden bg-[#023020] border-t border-[#D4AF37]/20 transition-all duration-500 overflow-hidden ${
        isMobileMenuOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0"
      }`}>
        <div className="px-6 py-8 space-y-5 flex flex-col items-center">
          {navLinks.map((link) => {
            const isActive =
              location.pathname === link.path ||
              (link.path === "/skin-conditions" && location.pathname.startsWith("/skin-conditions/"));

            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`text-base font-serif tracking-widest uppercase transition-colors ${
                  isActive
                    ? "text-[#D4AF37] font-bold"
                    : link.path === "/skin-clinic"
                      ? "text-[#D4AF37]"
                      : "text-white hover:text-[#D4AF37]"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
          
          {user && (
            <button 
              onClick={handleLogout}
              className="flex items-center space-x-2 pt-4 text-xs font-bold tracking-[0.2em] uppercase text-red-400 hover:text-red-300 transition-colors border-t border-white/10 w-full justify-center"
            >
              <ArrowRightOnRectangleIcon className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes pop-in {
          0% { transform: scale(0); }
          80% { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
        .animate-pop-in {
          animation: pop-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </nav>
  );
};

export default Navbar;