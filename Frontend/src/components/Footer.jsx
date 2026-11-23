import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="relative bg-[#023020] text-white pt-20 pb-12 overflow-hidden">
      {/* Gold Top Accent Line */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-60" />
      
      {/* Subtle Pattern Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-16">
          
          {/* Brand Column */}
          <div className="space-y-6">
            <div className="flex flex-col">
              <span className="text-[#D4AF37] font-serif text-4xl font-bold tracking-tighter">DB</span>
              <span className="text-[#D4AF37] text-xs tracking-[0.35em] font-bold uppercase mt-1">
                Dubois Beauty
              </span>
            </div>
            <p className="text-white/75 text-sm leading-relaxed">
              Trusted skincare made to nourish, brighten, and protect melanin-rich skin. Simple daily routines with real results.
            </p>
            <div className="flex space-x-5 pt-1">
              {['Instagram', 'Facebook', 'TikTok', 'Twitter'].map((social) => (
                <a 
                  key={social}
                  href="#" 
                  className="text-white/60 hover:text-[#D4AF37] transition-all duration-300 text-xs font-bold tracking-wider uppercase border-b border-transparent hover:border-[#D4AF37] pb-0.5"
                  aria-label={`Follow us on ${social}`}
                >
                  {social}
                </a>
              ))}
            </div>
          </div>

          {/* Shop & Services */}
          <div>
            <h3 className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase mb-6">
              Shop & Services
            </h3>
            <ul className="space-y-3.5">
              {[
                { name: 'All Skincare', path: '/products/skincare' },
                { name: 'Skincare Packages', path: '/packages' },
                { name: 'Skin Clinic (Doctor Check)', path: '/skin-clinic' },
                { name: '7-Day Routine Planner', path: '/skincare-timetable' },
                { name: 'Face Washes & Cleansers', path: '/products/cleansers' },
                { name: 'Moisturizers & Creams', path: '/products/moisturizers' }
              ].map((item) => (
                <li key={item.name}>
                  <Link 
                    to={item.path} 
                    className="text-white/75 hover:text-[#D4AF37] transition-all duration-300 text-sm flex items-center group"
                  >
                    <span className="w-0 group-hover:w-3 h-[1px] bg-[#D4AF37] mr-0 group-hover:mr-2.5 transition-all duration-300" />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase mb-6">
              Customer Care
            </h3>
            <ul className="space-y-3.5">
              {[
                { name: 'Talk to Us', path: '/contact' },
                { name: 'Common Questions (FAQs)', path: '/faqs' },
                { name: 'Delivery & Shipping', path: '/shipping' },
                { name: 'Returns & Exchanges', path: '/returns' }
              ].map((item) => (
                <li key={item.name}>
                  <Link 
                    to={item.path} 
                    className="text-white/75 hover:text-[#D4AF37] transition-all duration-300 text-sm flex items-center group"
                  >
                    <span className="w-0 group-hover:w-3 h-[1px] bg-[#D4AF37] mr-0 group-hover:mr-2.5 transition-all duration-300" />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Visit & Newsletter */}
          <div className="space-y-8">
            <div>
              <h3 className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase mb-4">
                Visit Our Shop
              </h3>
              <p className="text-white/80 text-sm leading-relaxed">
                Nairobi CBD, Near Manchester Coach<br />
                Nairobi, Kenya<br />
                <a 
                  href="tel:+254727632051" 
                  className="text-[#D4AF37] font-bold hover:underline inline-block mt-1.5"
                >
                  Call / WhatsApp: +254 727 632051
                </a>
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-2">
                Get Skincare Tips & Offers
              </h4>
              <p className="text-white/60 text-xs mb-3">
                Join our list for discounts and simple skincare advice.
              </p>
              {subscribed ? (
                <p className="text-[#D4AF37] text-xs font-semibold py-2">
                  Asante! You are subscribed.
                </p>
              ) : (
                <form onSubmit={handleSubscribe} className="relative">
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email..." 
                    required
                    className="w-full bg-transparent border-b border-white/30 py-2.5 pr-10 text-sm text-white focus:outline-none focus:border-[#D4AF37] transition-all placeholder:text-white/40"
                  />
                  <button 
                    type="submit" 
                    aria-label="Subscribe"
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-[#D4AF37] hover:text-white transition-colors p-1"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="border-t border-white/15 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/50 text-xs">
            &copy; 2026 Dubois Beauty Kenya. All Rights Reserved.
          </p>
          <div className="flex space-x-6">
            {[
              { name: 'Privacy Policy', path: '/privacy' },
              { name: 'Terms of Use', path: '/terms' }
            ].map((legal) => (
              <Link 
                key={legal.name}
                to={legal.path} 
                className="text-white/50 hover:text-[#D4AF37] text-xs transition-colors"
              >
                {legal.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;