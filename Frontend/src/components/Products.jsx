import { useEffect, useState, useMemo } from "react";
import Product from "./Product";
import PropTypes from "prop-types";
import { userRequest } from "../requestMethods";
import { Link } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const Products = ({ filters = {}, sort = "newest", query = "", onResetFilters }) => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const limit = 24;

  const filterKey = useMemo(() => JSON.stringify(filters || {}), [filters]);

  useEffect(() => {
    setPage(1);
  }, [query, sort, filterKey]);

  useEffect(() => {
    let isCancelled = false;

    const getProducts = async () => {
      setIsLoading(true);
      try {
        const parsedFilters = JSON.parse(filterKey);
        const params = new URLSearchParams();
        params.append("page", page);
        params.append("limit", limit);
        params.append("sort", sort || "newest");

        if (query && query.trim()) params.append("search", query.trim());
        if (parsedFilters.category) params.append("category", parsedFilters.category);
        if (parsedFilters.brand) params.append("brand", parsedFilters.brand);
        if (parsedFilters.concern) params.append("concern", parsedFilters.concern);
        if (parsedFilters.skintype) params.append("skintype", parsedFilters.skintype);
        if (parsedFilters.minPrice) params.append("minPrice", parsedFilters.minPrice);
        if (parsedFilters.maxPrice) params.append("maxPrice", parsedFilters.maxPrice);

        const res = await userRequest.get(`/products?${params.toString()}`);
        if (isCancelled) return;

        const payload = res?.data;

        if (Array.isArray(payload)) {
          setProducts(payload);
          setTotalProducts(payload.length);
          setTotalPages(1);
        } else {
          const list = Array.isArray(payload?.products)
            ? payload.products
            : Array.isArray(payload?.data)
            ? payload.data
            : [];
          setProducts(list);
          setTotalProducts(Number(payload?.total) || list.length);
          setTotalPages(Number(payload?.totalPages) || 1);
        }
      } catch (error) {
        if (!isCancelled) {
          console.error("Error fetching products:", error);
          setProducts([]);
          setTotalProducts(0);
          setTotalPages(1);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    getProducts();

    return () => {
      isCancelled = true;
    };
  }, [query, filterKey, sort, page]);

  const goToPage = (nextPage) => {
    const safePage = Math.min(Math.max(1, nextPage), totalPages);
    setPage(safePage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isLoading) {
    return (
      <div className="px-4 py-12 bg-white min-h-[60vh]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 animate-pulse">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="space-y-4">
                <div className="aspect-[3/4] bg-gray-100 border border-gray-100" />
                <div className="h-4 bg-gray-100 w-3/4" />
                <div className="h-4 bg-gray-100 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const safeProducts = Array.isArray(products) ? products : [];

  return (
    <div className="relative px-4 py-10 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-10 pb-4 border-b border-[#023020]/10">
          <span className="text-[11px] font-bold tracking-widest text-[#023020]/70 uppercase">
            Showing {safeProducts.length} of {totalProducts} masterpieces
          </span>
          <span className="text-[11px] font-bold tracking-widest text-[#D4AF37] uppercase">
            Page {page} of {totalPages}
          </span>
        </div>

        {safeProducts.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-[#D4AF37]/30 bg-[#FAF9F6] rounded-sm">
            <h3 className="text-2xl font-serif text-[#023020] mb-3 italic">
              {query || Object.values(filters || {}).some(Boolean)
                ? "No matches found"
                : "New Arrivals Coming Soon"}
            </h3>
            <p className="text-[#023020]/60 mb-6 text-sm">
              {query || Object.values(filters || {}).some(Boolean)
                ? "Try adjusting your search term or clearing a filter."
                : "We are restocking our curated skincare collection. Check back shortly!"}
            </p>
            {onResetFilters && (query || Object.values(filters || {}).some(Boolean)) && (
              <button
                onClick={onResetFilters}
                className="px-6 py-3 bg-[#023020] text-[#D4AF37] text-xs font-bold tracking-widest uppercase rounded-sm hover:bg-[#05402a] transition-all"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-14">
              {safeProducts.map((product) => (
                <Link
                  to={`/product/${product.slug || product._id}`}
                  key={product._id}
                  className="group"
                >
                  <div className="h-full flex flex-col">
                    <Product product={product} />
                  </div>
                </Link>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-16 pt-8 border-t border-[#023020]/10 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => goToPage(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2.5 border border-[#023020]/20 bg-white text-[#023020] text-xs font-bold uppercase tracking-wider rounded-sm hover:border-[#D4AF37] disabled:opacity-40 inline-flex items-center gap-1.5"
                >
                  <FaChevronLeft className="text-[10px]" /> Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                  .map((p, idx, arr) => {
                    const prev = arr[idx - 1];
                    return (
                      <span key={p} className="inline-flex items-center gap-2">
                        {prev && p - prev > 1 && (
                          <span className="px-1 text-[#023020]/40 text-xs">…</span>
                        )}
                        <button
                          onClick={() => goToPage(p)}
                          className={`w-10 h-10 rounded-sm text-xs font-bold transition-all ${
                            p === page
                              ? "bg-[#023020] text-[#D4AF37] shadow"
                              : "bg-white border border-[#023020]/15 text-[#023020] hover:border-[#D4AF37]"
                          }`}
                        >
                          {p}
                        </button>
                      </span>
                    );
                  })}

                <button
                  onClick={() => goToPage(page + 1)}
                  disabled={page === totalPages}
                  className="px-4 py-2.5 border border-[#023020]/20 bg-white text-[#023020] text-xs font-bold uppercase tracking-wider rounded-sm hover:border-[#D4AF37] disabled:opacity-40 inline-flex items-center gap-1.5"
                >
                  Next <FaChevronRight className="text-[10px]" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

Products.propTypes = {
  filters: PropTypes.object,
  sort: PropTypes.string,
  query: PropTypes.string,
  onResetFilters: PropTypes.func,
};

export default Products;