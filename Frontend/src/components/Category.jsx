import { useNavigate } from "react-router-dom";

const Category = () => {
  const navigate = useNavigate();

  const categories = [
    { 
      id: 5, 
      name: "Cleansers", 
      desc: "Purifying Rituals",
      img: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&q=80&w=400"
    },
    { 
      id: 6, 
      name: "Moisturizers", 
      desc: "Deep Hydration",
      img: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=400" 
    },
    { 
      id: 7, 
      name: "Masks", 
      tag: "Popular", 
      desc: "Revitalizing Treatments",
      img: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&q=80&w=400" 
    },
    { 
      id: 8, 
      name: "Sunscreen", 
      desc: "Solar Protection",
      img: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=400" 
    }
  ];

  const handleCategoryClick = (categoryName) => {
    navigate(`/products/${categoryName.toLowerCase()}`);
  };

  const CategoryCard = ({ name, tag, desc, img }) => {
    return (
      <div
        onClick={() => handleCategoryClick(name)}
        className="group relative w-72 h-[60vh] overflow-hidden cursor-pointer bg-[#023020]"
      >
        {/* Background Image with Ken Burns Effect */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-[2000ms] group-hover:scale-110 opacity-70 group-hover:opacity-40"
          style={{ backgroundImage: `url(${img})` }}
        />
        
        {/* Border Overlay (Appears on Hover) */}
        <div className="absolute inset-4 border border-[#D4AF37]/0 group-hover:border-[#D4AF37]/40 transition-all duration-700 z-10" />

        {/* Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 z-20">
          {tag && (
            <span className="absolute top-8 left-1/2 -translate-x-1/2 bg-[#D4AF37] text-[#023020] px-4 py-1 text-[9px] font-black tracking-[0.3em] uppercase">
              {tag}
            </span>
          )}
          
          <h3 className="text-white font-serif text-3xl mb-2 transition-transform duration-500 group-hover:-translate-y-2">
            {name}
          </h3>
          <p className="text-[#D4AF37] text-[10px] tracking-[0.4em] uppercase font-bold opacity-0 group-hover:opacity-100 transition-all duration-700 delay-100">
            {desc}
          </p>
          
          {/* Decorative Line */}
          <div className="w-0 h-[1px] bg-[#D4AF37] mt-4 transition-all duration-700 group-hover:w-12" />
        </div>
      </div>
    );
  };

  return (
    <div className="relative px-6 py-24 bg-white overflow-hidden">
      {/* Subtle Marble Texture */}
      <div className="absolute inset-0 opacity-30 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <h4 className="text-[#D4AF37] font-bold tracking-[0.5em] text-[10px] uppercase mb-4">
            Curation
          </h4>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-[#023020] mb-8">
            Shop By <span className="italic text-[#D4AF37]">Category</span>
          </h1>
          <div className="w-20 h-[1.5px] bg-[#D4AF37] mx-auto mb-8 opacity-40" />
          <p className="text-[#023020]/70 text-lg max-w-2xl mx-auto font-light leading-relaxed italic">
            "Discover our meticulously curated collectives, where science meets sensory indulgence."
          </p>
        </div>
        
        <div className="flex gap-6 justify-center flex-wrap">
          {categories.map((cat) => (
            <CategoryCard key={cat.id} {...cat} />
          ))}
        </div>

        {/* Bottom Decorative Element */}
        <div className="mt-20 flex justify-center items-center gap-4">
           <div className="h-[1px] w-20 bg-[#D4AF37]/20" />
           <span className="text-[#023020]/30 text-[9px] font-bold tracking-[0.5em] uppercase">The Dubois Standard</span>
           <div className="h-[1px] w-20 bg-[#D4AF37]/20" />
        </div>
      </div>
    </div>
  );
};

export default Category;