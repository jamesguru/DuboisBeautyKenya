import { useDispatch, useSelector } from "react-redux";
import { logOut } from '../redux/userRedux';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaLock, FaSignOutAlt, FaSave, FaShoppingBag, FaHeart, FaCog } from 'react-icons/fa';

const Myaccount = () => {
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logOut());
  };

  return (
    <div className="min-h-screen bg-white pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative">
      {/* Marble Texture Background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Editorial Header */}
        <div className="text-center mb-16">
          <h4 className="text-[#D4AF37] font-bold tracking-[0.4em] text-[10px] uppercase mb-4">Client Portal</h4>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#023020] mb-4">My Private <span className="italic text-[#D4AF37]">Suite</span></h1>
          <div className="w-20 h-[1px] bg-[#D4AF37] mx-auto opacity-40"></div>
        </div>

        <div className="bg-white border border-[#023020]/10 shadow-2xl overflow-hidden rounded-sm">
          {/* Account Profile Summary */}
          <div className="p-10 bg-[#023020] text-white flex flex-col md:flex-row items-center gap-8">
            <div className="w-24 h-24 border-2 border-[#D4AF37] p-1 rounded-full relative">
              <div className="w-full h-full bg-[#f9f5f0] rounded-full flex items-center justify-center">
                <FaUser className="text-[#023020] text-3xl" />
              </div>
              <div className="absolute bottom-0 right-0 w-6 h-6 bg-[#D4AF37] rounded-full border-2 border-[#023020] flex items-center justify-center">
                 <div className="w-2 h-2 bg-[#023020] rounded-full animate-pulse"></div>
              </div>
            </div>
            <div className="text-center md:text-left">
              <h2 className="text-3xl font-serif font-bold text-[#D4AF37] mb-1">{user.currentUser?.name}</h2>
              <p className="text-white/60 tracking-widest text-[11px] font-light uppercase">Premium Member / {user.currentUser?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 border-t border-[#023020]/10">
            {/* Personal Details */}
            <div className="p-10 lg:border-r border-[#023020]/10">
              <h3 className="text-xs font-bold text-[#023020] tracking-[0.3em] uppercase mb-10 flex items-center">
                <span className="w-8 h-[1px] bg-[#D4AF37] mr-3"></span>
                Profile Details
              </h3>
              <form className="space-y-8">
                {[
                  { label: "Full Name", icon: <FaUser />, value: user.currentUser?.name },
                  { label: "Email Address", icon: <FaEnvelope />, value: user.currentUser?.email },
                  { label: "Phone Number", icon: <FaPhone />, value: "+254 700 000000" },
                  { label: "Boutique Address", icon: <FaMapMarkerAlt />, value: "Nairobi, Kenya" }
                ].map((field, idx) => (
                  <div key={idx} className="group">
                    <label className="block text-[10px] font-black text-[#023020]/40 tracking-widest uppercase mb-2 group-focus-within:text-[#D4AF37] transition-colors">
                      {field.label}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center text-[#D4AF37] text-xs">
                        {field.icon}
                      </div>
                      <input 
                        type="text" 
                        defaultValue={field.value} 
                        className="w-full pl-8 py-3 border-b border-[#023020]/10 focus:outline-none focus:border-[#D4AF37] text-sm font-medium text-[#023020] bg-transparent transition-all"
                      />
                    </div>
                  </div>
                ))}

                <button 
                  type="submit" 
                  className="w-full bg-[#023020] text-[#D4AF37] py-4 font-bold text-[11px] tracking-[0.3em] uppercase hover:bg-[#05402a] transition-all shadow-xl flex items-center justify-center mt-4"
                >
                  <FaSave className="mr-3" />
                  Apply Changes
                </button>
              </form>
            </div>

            {/* Security Details */}
            <div className="p-10 bg-[#fcfaf7]">
              <h3 className="text-xs font-bold text-[#023020] tracking-[0.3em] uppercase mb-10 flex items-center">
                <span className="w-8 h-[1px] bg-[#D4AF37] mr-3"></span>
                Security Suite
              </h3>
              <form className="space-y-8">
                {["Current Password", "New Password", "Confirm Password"].map((label, idx) => (
                  <div key={idx} className="group">
                    <label className="block text-[10px] font-black text-[#023020]/40 tracking-widest uppercase mb-2 group-focus-within:text-[#D4AF37]">
                      {label}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center text-[#D4AF37] text-xs">
                        <FaLock />
                      </div>
                      <input 
                        type="password" 
                        placeholder="••••••••"
                        className="w-full pl-8 py-3 border-b border-[#023020]/10 focus:outline-none focus:border-[#D4AF37] text-sm bg-transparent transition-all placeholder:text-gray-300"
                      />
                    </div>
                  </div>
                ))}
                
                <button 
                  type="submit" 
                  className="w-full border border-[#023020]/20 text-[#023020] py-4 font-bold text-[11px] tracking-[0.3em] uppercase hover:bg-[#023020] hover:text-[#D4AF37] transition-all flex items-center justify-center"
                >
                  Update Security
                </button>
                
                <button 
                  type="button" 
                  onClick={handleLogout}
                  className="w-full bg-white border border-red-100 text-red-800 py-4 font-bold text-[11px] tracking-[0.3em] uppercase hover:bg-red-50 transition-all flex items-center justify-center mt-6"
                >
                  <FaSignOutAlt className="mr-3" />
                  Terminate Session
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Client Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {[
            { title: "Order Archives", desc: "View ritual history", icon: <FaShoppingBag /> },
            { title: "My Wishlist", desc: "Saved beauty items", icon: <FaHeart /> },
            { title: "Preferences", desc: "Custom experience", icon: <FaCog /> }
          ].map((card, idx) => (
            <div key={idx} className="bg-white border border-[#023020]/5 p-8 text-center hover:border-[#D4AF37]/40 transition-all group cursor-pointer shadow-sm hover:shadow-xl">
              <div className="w-14 h-14 bg-[#f9f5f0] text-[#D4AF37] flex items-center justify-center mx-auto mb-6 transition-transform duration-500 group-hover:rotate-[360deg]">
                {card.icon}
              </div>
              <h3 className="font-serif font-bold text-[#023020] mb-2">{card.title}</h3>
              <p className="text-[#023020]/40 text-[10px] font-bold tracking-widest uppercase">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Myaccount;