import { useLocation } from 'react-router-dom';
import Products from '../components/Products';
import { useState } from 'react';

const ProductList = () => {
  const location = useLocation();
  // Extracting search query or category from URL
  const query = location.pathname.split("/")[2];
  
  const [filters, setFilters] = useState({});
  // Fixed syntax: Destructuring useState requires [] not {}
  const [sort, setSort] = useState("newest");

  const handleFilters = (e) => {
    const value = e.target.value;
    setFilters({
      ...filters,
      [e.target.name]: value,
    });
  };

  return (
    <div className="min-h-screen bg-white relative">
      {/* Marble Texture Background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="max-w-7xl mx-auto px-6 pt-32 pb-12 relative z-10">
        
        {/* Page Header */}
        <div className="text-center mb-16">
          <h4 className="text-[#D4AF37] font-bold tracking-[0.4em] text-[10px] uppercase mb-4">
            The Collection
          </h4>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#023020] uppercase tracking-tight">
            {query ? query.replace(/%20/g, ' ') : "All Masterpieces"}
          </h1>
          <div className="w-16 h-[1px] bg-[#D4AF37] mx-auto mt-6 opacity-40" />
        </div>

        {/* Filter & Sort Bar */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-8 mb-12 py-6 border-y border-[#023020]/5 bg-[#fcfaf7]/50 backdrop-blur-sm px-6">
          
          {/* LEFT: FILTERS */}
          <div className="flex flex-col sm:flex-row items-center gap-6 w-full lg:w-auto">
            <span className="text-[10px] font-black tracking-[0.2em] text-[#023020] uppercase">
              Refine By:
            </span>
            
            <div className="flex gap-4 w-full sm:w-auto">
              <select 
                name="concern" 
                className="bg-transparent border-b border-[#023020]/20 py-2 text-xs font-medium text-[#023020] focus:outline-none focus:border-[#D4AF37] cursor-pointer transition-all min-w-[140px]" 
                onChange={handleFilters}
              >
                <option value="">Skin Concern</option>
                <option>Dry Skin</option>
                <option>Pigmentation</option>
                <option>Anti Acne</option>
                <option>Skin Brightening</option>
                <option>Night Routine</option>
                <option>UV Protection</option>
              </select>

              <select 
                name="brand" 
                className="bg-transparent border-b border-[#023020]/20 py-2 text-xs font-medium text-[#023020] focus:outline-none focus:border-[#D4AF37] cursor-pointer transition-all min-w-[140px]" 
                onChange={handleFilters}
              >
                <option value="">Our Brands</option>
                <option>Dubois Essentials</option>
                <option>Dr Rashel</option>
                <option>Garnier</option>
                <option>Luron</option>
                <option>Nivea</option>
              </select>
            </div>
          </div>

          {/* RIGHT: SORTING */}
          <div className="flex items-center gap-6 w-full lg:w-auto justify-end">
            <span className="text-[10px] font-black tracking-[0.2em] text-[#023020] uppercase">
              Sequence:
            </span>
            <select 
              className="bg-transparent border-b border-[#023020]/20 py-2 text-xs font-medium text-[#023020] focus:outline-none focus:border-[#D4AF37] cursor-pointer transition-all min-w-[140px]" 
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Latest Arrivals</option>
              <option value="asc">Price: Low to High</option>
              <option value="desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* PRODUCTS GRID SECTION */}
        <div className="mt-8">
          <Products query={query} filters={filters} sort={sort}/>
        </div>
      </div>
    </div>
  );
};

export default ProductList;