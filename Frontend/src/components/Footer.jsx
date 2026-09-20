import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="relative bg-[#023020] text-white pt-24 pb-12 overflow-hidden">
      {/* Decorative Marble Transition Top */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-60" />
      
      {/* Subtle Pinstripe Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 pb-20">
          
          {/* Brand Column */}
          <div className="space-y-8">
            <div className="flex flex-col">
              <span className="text-[#D4AF37] font-serif text-4xl font-bold tracking-tighter">DB</span>
              <span className="text-[#D4AF37] text-[10px] tracking-[0.5em] font-bold uppercase mt-1">Dubois Beauty</span>
            </div>
            <p className="text-white/60 text-sm leading-relaxed font-light italic">
              "Where Parisian elegance meets scientific precision. We curate rituals that celebrate your skin's natural architecture."
            </p>
            <div className="flex space-x-5">
              {['Twitter', 'Facebook', 'Instagram', 'Pinterest'].map((social) => (
                <a 
                  key={social}
                  href="#" 
                  className="text-white/40 hover:text-[#D4AF37] transition-all duration-300 transform hover:-translate-y-1"
                  aria-label={`Follow us on ${social}`}
                >
                  <div className="w-5 h-5 border-b border-current pb-1 text-[10px] font-bold uppercase tracking-widest">{social[0]}</div>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links - Shop */}
          <div>
            <h3 className="text-[#D4AF37] text-xs font-bold tracking-[0.4em] uppercase mb-10">The Collection</h3>
            <ul className="space-y-4">
              {[
                { name: 'Bespoke Rituals', path: '/rituals' },
                { name: 'Signature Cleansers', path: '/products/cleansers' },
                { name: 'Moisturizing Creams', path: '/products/moisturizers' },
                { name: 'Luxury Bundles', path: '/packages' },
                { name: 'Daily Planner', path: '/planner' }
              ].map((item) => (
                <li key={item.name}>
                  <Link 
                    to={item.path} 
                    className="text-white/50 hover:text-[#D4AF37] transition-all duration-300 text-xs font-medium tracking-widest uppercase flex items-center group"
                  >
                    <span className="w-0 group-hover:w-4 h-[1px] bg-[#D4AF37] mr-0 group-hover:mr-3 transition-all duration-300" />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-[#D4AF37] text-xs font-bold tracking-[0.4em] uppercase mb-10">Concierge</h3>
            <ul className="space-y-4">
              {[
                { name: 'Private Consultation', path: '/contact' },
                { name: 'Ritual FAQs', path: '/faqs' },
                { name: 'Shipping & Logistics', path: '/shipping' },
                { name: 'Return Policy', path: '/returns' }
              ].map((item) => (
                <li key={item.name}>
                  <Link 
                    to={item.path} 
                    className="text-white/50 hover:text-[#D4AF37] transition-all duration-300 text-xs font-medium tracking-widest uppercase flex items-center group"
                  >
                    <span className="w-0 group-hover:w-4 h-[1px] bg-[#D4AF37] mr-0 group-hover:mr-3 transition-all duration-300" />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter & Contact */}
          <div className="space-y-10">
            <div>
              <h3 className="text-[#D4AF37] text-xs font-bold tracking-[0.4em] uppercase mb-6">The Boutique</h3>
              <p className="text-white/60 text-xs font-light tracking-wide leading-relaxed">
                Nairobi CBD, Near Manchester Coach<br />
                Nairobi, Kenya<br />
                <span className="text-[#D4AF37] font-bold">+254 727 632051</span>
              </p>
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-[0.3em] mb-4">Join the Collective</h4>
              <div className="relative">
                <input 
                  type="email" 
                  placeholder="Enter Email Address" 
                  className="w-full bg-transparent border-b border-white/20 py-3 pr-10 text-xs font-light text-white focus:outline-none focus:border-[#D4AF37] transition-all placeholder:text-white/20"
                />
                <button className="absolute right-0 top-1/2 -translate-y-1/2 text-[#D4AF37] hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Legal Bar */}
        <div className="border-t border-white/10 pt-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-white/30 text-[10px] font-bold tracking-[0.2em] uppercase">
            &copy; 2026 Dubois Beauty Paris. All Rights Reserved.
          </p>
          <div className="flex space-x-8">
            {['Privacy', 'Terms', 'Sustainability'].map((legal) => (
              <a 
                key={legal}
                href="#" 
                className="text-white/30 hover:text-[#D4AF37] text-[10px] font-bold tracking-[0.2em] uppercase transition-colors"
              >
                {legal}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;