import { useEffect, useState } from "react";
import Product from "./Product";
import PropTypes from "prop-types";
import { userRequest } from "../requestMethods";
import { Link } from "react-router-dom";

const Products = ({ filters, sort, query }) => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const getProducts = async () => {
      setIsLoading(true);
      setPage(1); 
      try {
        let res;
        if (query) {
          res = await userRequest.get(`/products?search=${query}&page=1&limit=32`);
        } else {
          res = await userRequest.get("/products?page=1&limit=32");
        }
        setProducts(res.data);
        setHasMore(res.data.length === 32);
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };
    getProducts();
  }, [query]);

  const loadMoreProducts = async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    try {
      const nextPage = page + 1;
      let res;
      if (query) {
        res = await userRequest.get(`/products?search=${query}&page=${nextPage}&limit=32`);
      } else {
        res = await userRequest.get(`/products?page=${nextPage}&limit=32`);
      }
      const newProducts = res.data;
      setProducts(prevProducts => [...prevProducts, ...newProducts]);
      setPage(nextPage);
      setHasMore(newProducts.length === 32);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    let tempProducts = [...products];

    if (filters) {
      tempProducts = tempProducts.filter((item) =>
        Object.entries(filters).every(([key, value]) => {
          if (!value) return true;
          return item[key]?.includes(value);
        })
      );
    }

    if (sort === "newest") {
      tempProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sort === "asc") {
      tempProducts.sort((a, b) => a.discountedPrice - b.discountedPrice);
    } else if (sort === "desc") {
      tempProducts.sort((a, b) => b.discountedPrice - a.discountedPrice);
    }

    setFilteredProducts(tempProducts);
  }, [products, filters, sort]);

  if (isLoading) {
    return (
      <div className="px-6 py-20 bg-white min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-pulse">
            <div className="h-4 bg-gray-100 w-32 mx-auto mb-4 rounded"></div>
            <div className="h-10 bg-gray-100 w-64 mx-auto rounded"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="space-y-4">
                <div className="aspect-[3/4] bg-gray-50 border border-gray-100"></div>
                <div className="h-4 bg-gray-50 w-3/4"></div>
                <div className="h-4 bg-gray-50 w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative px-6 py-20 bg-white min-h-screen overflow-hidden">
      {/* Subtle Marble Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Results Header */}
        <div className="text-center mb-20">
          <h4 className="text-[#D4AF37] font-bold tracking-[0.4em] text-[10px] uppercase mb-4">
            {query ? "Search Results" : "The Dubois Collection"}
          </h4>
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#023020] mb-6">
            {query ? `Results for "${query}"` : "Our Curated Selection"}
          </h2>
          <div className="w-20 h-[1px] bg-[#D4AF37] mx-auto opacity-40"></div>
          
          <div className="mt-10 inline-flex items-center text-[11px] font-bold tracking-widest text-[#023020]/60 uppercase">
            <span>Displaying {filteredProducts.length} masterpieces</span>
            {hasMore && <span className="ml-2 text-[#D4AF37]">/ more available</span>}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-32 border border-dashed border-[#D4AF37]/20 bg-[#fcfaf7]">
            <h3 className="text-2xl font-serif text-[#023020] mb-4 italic">No matches found</h3>
            <p className="text-[#023020]/60 mb-8 font-light">Refine your criteria to discover our beauty rituals.</p>
            <button className="text-[#023020] border-b border-[#023020] pb-1 text-xs font-bold tracking-widest hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all">
              RESET FILTERS
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-16">
              {filteredProducts.map((product) => (
                <Link 
                  to={`/product/${product._id}`} 
                  key={product._id}
                  className="group"
                >
                  <div className="h-full flex flex-col">
                    <Product product={product} />
                  </div>
                </Link>
              ))}
            </div>

            {/* Load More Button */}
            {hasMore && (
              <div className="text-center mt-24">
                <button 
                  onClick={loadMoreProducts}
                  disabled={isLoadingMore}
                  className="relative px-12 py-5 bg-[#023020] text-[#D4AF37] text-[11px] font-bold tracking-[0.3em] uppercase overflow-hidden transition-all hover:bg-[#05402a] disabled:opacity-50"
                >
                  {isLoadingMore ? (
                    <span className="flex items-center">
                      <svg className="animate-spin h-4 w-4 mr-3 text-[#D4AF37]" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Loading...
                    </span>
                  ) : (
                    "Load More Products"
                  )}
                </button>
                <p className="text-[#023020]/30 mt-6 text-[10px] tracking-widest font-medium uppercase">
                  Page {page} of {Math.ceil(products.length / 32) + (hasMore ? 1 : 0)}
                </p>
              </div>
            )}
          </>
        )}

        {/* End of Collection Message */}
        {!hasMore && filteredProducts.length > 0 && (
          <div className="text-center mt-20 pt-10 border-t border-[#D4AF37]/10">
            <p className="text-[#023020]/40 text-[10px] font-bold tracking-[0.4em] uppercase">
              You have viewed the complete collection
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

Products.propTypes = {
  filters: PropTypes.object,
  sort: PropTypes.string,
  query: PropTypes.string
};

export default Products;