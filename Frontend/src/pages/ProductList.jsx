import { useLocation } from "react-router-dom";
import Products from "../components/Products";
import { useState, useEffect } from "react";
import { userRequest } from "../requestMethods";
import { FaSearch, FaTimes } from "react-icons/fa";

const ProductList = () => {
  const location = useLocation();
  const urlQuery = decodeURIComponent(location.pathname.split("/")[2] || "");

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(urlQuery);
  const [brands, setBrands] = useState([]);
  const [filters, setFilters] = useState({
    concern: "",
    brand: "",
    skintype: "",
    category: "",
  });
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    setSearchInput(urlQuery);
    setDebouncedQuery(urlQuery);
  }, [urlQuery]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load real brands from database
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const res = await userRequest.get("/products/brands");
        if (Array.isArray(res.data)) setBrands(res.data);
      } catch (err) {
        console.error("Could not load brands:", err);
      }
    };
    fetchBrands();
  }, []);

  const handleFilters = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetAllFilters = () => {
    setSearchInput("");
    setDebouncedQuery("");
    setFilters({ concern: "", brand: "", skintype: "", category: "" });
    setSort("newest");
  };

  const hasActiveFilters =
    Boolean(searchInput) ||
    Object.values(filters).some((v) => Boolean(v));

  return (
    <div className="min-h-screen bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-32 pb-16 relative z-10">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h4 className="text-[#D4AF37] font-bold tracking-[0.4em] text-[10px] uppercase mb-3">
            The Collection
          </h4>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-[#023020] uppercase tracking-tight">
            {debouncedQuery ? debouncedQuery : "All Masterpieces"}
          </h1>
          <div className="w-16 h-[1px] bg-[#D4AF37] mx-auto mt-5 opacity-50" />
        </div>

        {/* Search + Filter + Sort Bar */}
        <div className="bg-[#FAF9F6] border border-[#023020]/10 rounded-sm p-5 mb-8 space-y-4">
          {/* Search Input */}
          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products, brands, ingredients, or skin concerns..."
              className="w-full pl-10 pr-10 py-3 bg-white border border-[#023020]/15 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#023020]/40 hover:text-[#023020]"
              >
                <FaTimes />
              </button>
            )}
          </div>

          {/* Filter Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              name="brand"
              value={filters.brand}
              onChange={handleFilters}
              className="bg-white border border-[#023020]/15 px-3 py-2.5 rounded-sm text-xs font-semibold text-[#023020] focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              name="concern"
              value={filters.concern}
              onChange={handleFilters}
              className="bg-white border border-[#023020]/15 px-3 py-2.5 rounded-sm text-xs font-semibold text-[#023020] focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="">All Skin Concerns</option>
              <option value="Acne">Acne &amp; Breakouts</option>
              <option value="Hyperpigmentation">Hyperpigmentation</option>
              <option value="Dark Spots">Dark Spots</option>
              <option value="Dry Skin">Dry Skin</option>
              <option value="Oil Control">Oil Control</option>
              <option value="Skin Brightening">Skin Brightening</option>
              <option value="Anti Aging">Anti Aging</option>
              <option value="UV Protection">UV Protection</option>
            </select>

            <select
              name="skintype"
              value={filters.skintype}
              onChange={handleFilters}
              className="bg-white border border-[#023020]/15 px-3 py-2.5 rounded-sm text-xs font-semibold text-[#023020] focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="">All Skin Types</option>
              <option value="Oily">Oily</option>
              <option value="Dry">Dry</option>
              <option value="Combination">Combination</option>
              <option value="Sensitive">Sensitive</option>
              <option value="Normal">Normal</option>
              <option value="Acne-Prone">Acne-Prone</option>
            </select>

            <select
              name="category"
              value={filters.category}
              onChange={handleFilters}
              className="bg-white border border-[#023020]/15 px-3 py-2.5 rounded-sm text-xs font-semibold text-[#023020] focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="">All Categories</option>
              <option value="Cleansers">Cleansers</option>
              <option value="Serums">Serums</option>
              <option value="Moisturizers">Moisturizers</option>
              <option value="Sunscreen">Sunscreen</option>
              <option value="Toners">Toners</option>
              <option value="Face Masks">Face Masks</option>
              <option value="Body Lotion">Body Lotion</option>
              <option value="Hair Care">Hair Care</option>
              <option value="Makeup">Makeup</option>
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-[#023020] text-[#D4AF37] px-3 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider focus:outline-none"
            >
              <option value="newest">Latest Arrivals</option>
              <option value="asc">Price: Low to High</option>
              <option value="desc">Price: High to Low</option>
              <option value="name_asc">Name: A – Z</option>
            </select>
          </div>

          {hasActiveFilters && (
            <div className="flex justify-end">
              <button
                onClick={resetAllFilters}
                className="text-xs font-bold text-[#023020] underline hover:text-[#D4AF37] uppercase tracking-wider"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>

        {/* Paginated Products Grid */}
        <Products
          query={debouncedQuery}
          filters={filters}
          sort={sort}
          onResetFilters={resetAllFilters}
        />
      </div>
    </div>
  );
};

export default ProductList;