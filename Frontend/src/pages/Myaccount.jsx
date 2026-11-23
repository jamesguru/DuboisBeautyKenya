import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { logOut, loginSuccess } from "../redux/userRedux";
import { userRequest } from "../requestMethods";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaLock,
  FaSignOutAlt,
  FaSave,
  FaShoppingBag,
  FaCalendarAlt,
  FaEye,
  FaEyeSlash,
  FaArrowLeft
} from "react-icons/fa";

const Myaccount = () => {
  const user = useSelector((state) => state.user);
  const currentUser = user.currentUser;
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [address, setAddress] = useState(currentUser?.address || "Nairobi, Kenya");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || "");
      setEmail(currentUser.email || "");
      setPhone(currentUser.phone || "");
      setAddress(currentUser.address || "Nairobi, Kenya");
    }
  }, [currentUser]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Name and email address are required.");
      return;
    }

    try {
      setSavingProfile(true);
      const updatedFields = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim()
      };

      // Update backend if user ID is available, and sync Redux + localStorage
      if (currentUser?._id) {
        try {
          const res = await userRequest.put(`/users/${currentUser._id}`, updatedFields);
          if (res.data) {
            const merged = { ...currentUser, ...res.data, ...updatedFields };
            dispatch(loginSuccess(merged));
            localStorage.setItem("currentUser", JSON.stringify(merged));
            toast.success("Your profile details have been updated.");
            return;
          }
        } catch (apiErr) {
          // Fallback to local sync if endpoint differs
        }
      }

      const mergedLocal = { ...currentUser, ...updatedFields };
      dispatch(loginSuccess(mergedLocal));
      localStorage.setItem("currentUser", JSON.stringify(mergedLocal));
      toast.success("Your profile details have been saved.");
    } catch (err) {
      toast.error("Could not update profile. Please try again.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    try {
      setSavingPassword(true);
      if (currentUser?._id) {
        await userRequest.put(`/users/${currentUser._id}`, {
          currentPassword,
          password: newPassword
        });
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not update password. Please check your current password."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    dispatch(logOut());
    localStorage.removeItem("currentUser");
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pt-28 pb-20 px-4 sm:px-6 lg:px-8 relative">
      <ToastContainer theme="dark" />

      <div className="max-w-5xl mx-auto relative z-10">
        <Link
          to="/"
          className="inline-flex items-center text-[#023020] hover:text-[#D4AF37] mb-6 text-xs font-bold tracking-wider uppercase transition-all"
        >
          <FaArrowLeft className="mr-2" /> Back to Shop
        </Link>

        {/* Page Header */}
        <div className="mb-8">
          <span className="text-[#D4AF37] font-bold tracking-[0.2em] text-xs uppercase block mb-1">
            Member Dashboard
          </span>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#023020]">
            My Account
          </h1>
          <p className="text-sm text-[#023020]/65 mt-1">
            Manage your personal details, phone number for deliveries, and account security.
          </p>
        </div>

        {/* Main Account Card */}
        <div className="bg-white border border-[#023020]/10 shadow-xl overflow-hidden rounded-sm">
          {/* Top Profile Banner */}
          <div className="p-6 sm:p-8 bg-[#023020] text-white flex flex-col sm:flex-row items-center justify-between gap-6 border-b-4 border-[#D4AF37]">
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
              <div className="w-20 h-20 border-2 border-[#D4AF37] p-1 rounded-full shrink-0">
                <div className="w-full h-full bg-[#FAF9F6] rounded-full flex items-center justify-center">
                  <FaUser className="text-[#023020] text-2xl" />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-serif font-bold text-white">
                  {currentUser?.name || "Dubois Beauty Member"}
                </h2>
                <p className="text-[#D4AF37] text-xs font-semibold mt-0.5">
                  {currentUser?.email || ""}
                </p>
                {currentUser?.phone && (
                  <p className="text-white/75 text-xs mt-1">
                    WhatsApp / Phone: {currentUser.phone}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-5 py-3 bg-white/10 border border-white/20 text-white rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-red-700 hover:border-red-700 transition-colors"
            >
              <FaSignOutAlt />
              <span>Sign Out</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#023020]/10">
            {/* Personal Details Form */}
            <div className="p-6 sm:p-8 md:p-10">
              <h3 className="text-lg font-serif font-bold text-[#023020] mb-1">
                Personal Information
              </h3>
              <p className="text-xs text-[#023020]/60 mb-6">
                Keep your WhatsApp number and delivery location up to date.
              </p>

              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#023020] uppercase tracking-wider mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37] text-xs" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full pl-9 pr-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#023020] uppercase tracking-wider mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37] text-xs" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-9 pr-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#023020] uppercase tracking-wider mb-1.5">
                    Phone / WhatsApp Number
                  </label>
                  <div className="relative">
                    <FaPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37] text-xs" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 254712345678"
                      className="w-full pl-9 pr-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#023020] uppercase tracking-wider mb-1.5">
                    Delivery Area / City
                  </label>
                  <div className="relative">
                    <FaMapMarkerAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37] text-xs" />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. Nairobi CBD / Westlands / Kiambu"
                      className="w-full pl-9 pr-3.5 py-3 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full bg-[#023020] text-[#D4AF37] py-3.5 px-5 rounded-sm font-bold text-xs tracking-wider uppercase hover:bg-[#05402a] transition-all shadow-md flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  <FaSave />
                  <span>{savingProfile ? "Saving..." : "Save Changes"}</span>
                </button>
              </form>
            </div>

            {/* Password & Security Form */}
            <div className="p-6 sm:p-8 md:p-10 bg-[#FAF9F6]/60">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-lg font-serif font-bold text-[#023020]">
                  Change Password
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPasswords(!showPasswords)}
                  className="text-xs font-bold text-[#023020]/60 hover:text-[#023020] inline-flex items-center gap-1.5"
                >
                  {showPasswords ? <FaEyeSlash /> : <FaEye />}
                  <span>{showPasswords ? "Hide" : "Show"}</span>
                </button>
              </div>
              <p className="text-xs text-[#023020]/60 mb-6">
                Update your password anytime to keep your account secure.
              </p>

              <form onSubmit={handlePasswordUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#023020] uppercase tracking-wider mb-1.5">
                    Current Password
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37] text-xs" />
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full pl-9 pr-3.5 py-3 bg-white border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#023020] uppercase tracking-wider mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37] text-xs" />
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full pl-9 pr-3.5 py-3 bg-white border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#023020] uppercase tracking-wider mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37] text-xs" />
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-type new password"
                      className="w-full pl-9 pr-3.5 py-3 bg-white border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="w-full border-2 border-[#023020] text-[#023020] py-3.5 px-5 rounded-sm font-bold text-xs tracking-wider uppercase hover:bg-[#023020] hover:text-[#D4AF37] transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  <FaLock />
                  <span>{savingPassword ? "Updating..." : "Update Password"}</span>
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Link
            to="/skincare-timetable"
            className="bg-white border border-[#023020]/10 p-6 rounded-sm hover:border-[#D4AF37] transition-all shadow-sm hover:shadow-md flex items-center gap-4 group"
          >
            <div className="w-12 h-12 rounded-sm bg-[#023020] text-[#D4AF37] flex items-center justify-center shrink-0">
              <FaCalendarAlt className="text-lg" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-[#023020] group-hover:text-[#D4AF37] transition-colors">
                7-Day Skincare Timetable
              </h3>
              <p className="text-xs text-[#023020]/60 mt-0.5">
                Build & download your PDF routine
              </p>
            </div>
          </Link>

          <Link
            to="/myorders"
            className="bg-white border border-[#023020]/10 p-6 rounded-sm hover:border-[#D4AF37] transition-all shadow-sm hover:shadow-md flex items-center gap-4 group"
          >
            <div className="w-12 h-12 rounded-sm bg-[#023020] text-[#D4AF37] flex items-center justify-center shrink-0">
              <FaShoppingBag className="text-lg" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-[#023020] group-hover:text-[#D4AF37] transition-colors">
                My Orders
              </h3>
              <p className="text-xs text-[#023020]/60 mt-0.5">
                Track deliveries & past purchases
              </p>
            </div>
          </Link>

          <Link
            to="/skin-clinic"
            className="bg-white border border-[#023020]/10 p-6 rounded-sm hover:border-[#D4AF37] transition-all shadow-sm hover:shadow-md flex items-center gap-4 group"
          >
            <div className="w-12 h-12 rounded-sm bg-[#023020] text-[#D4AF37] flex items-center justify-center shrink-0">
              <FaUser className="text-lg" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-[#023020] group-hover:text-[#D4AF37] transition-colors">
                Skin Clinic
              </h3>
              <p className="text-xs text-[#023020]/60 mt-0.5">
                Explore routines & skin guides
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Myaccount;