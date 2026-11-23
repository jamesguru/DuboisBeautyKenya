import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FaGift, 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaSearch, 
  FaBoxOpen,
  FaUsers,
  FaDollarSign,
  FaStar,
  FaSync,
  FaCheckCircle,
  FaExclamationCircle,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa';
import { userRequest } from '../requestMethods';

const Bundles = () => {
  const [bundles, setBundles] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'prebuilt' | 'custom'
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const showNotice = (text, type = "success") => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Fetch bundles from database
  const getBundles = async () => {
    setIsLoading(true);
    try {
      const res = await userRequest.get("/bundles");
      const bundlesData = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setBundles(bundlesData);
    } catch (error) {
      console.error("Error fetching bundles:", error);
      showNotice("Could not load beauty bundles.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getBundles();
  }, []);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeTab]);

  // Derived statistics
  const totalBundles = bundles.length;
  const prebuiltBundles = bundles.filter(bundle => bundle.isPrebuilt).length;
  const customBundles = bundles.filter(bundle => !bundle.isPrebuilt).length;
  const totalRevenue = bundles.reduce((total, bundle) => {
    return total + ((bundle.discountedPrice || 0) * (bundle.sales || 0));
  }, 0);

  // Filtered bundles
  const filteredBundles = bundles.filter(bundle => {
    const matchesSearch =
      !searchTerm ||
      bundle.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bundle.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'prebuilt' ? bundle.isPrebuilt : !bundle.isPrebuilt);

    return matchesSearch && matchesTab;
  });

  // Pagination slice
  const totalPages = Math.max(1, Math.ceil(filteredBundles.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const paginatedBundles = filteredBundles.slice(startIndex, startIndex + itemsPerPage);

  const getBadgeStyle = (badge) => {
    switch (badge) {
      case 'BEST VALUE':
        return 'bg-[#023020] text-[#D4AF37] border border-[#D4AF37]';
      case 'POPULAR':
        return 'bg-[#D4AF37] text-[#023020]';
      case 'PREMIUM':
        return 'bg-[#023020] text-white border border-white/30';
      case 'NEW':
        return 'bg-emerald-800 text-white';
      default:
        return 'bg-[#023020]/90 text-[#D4AF37]';
    }
  };

  const calculateSavings = (bundle) => {
    return (bundle.originalPrice || 0) - (bundle.discountedPrice || 0);
  };

  const handleDeleteBundle = async (bundleId, bundleName) => {
    if (window.confirm(`Are you sure you want to delete "${bundleName}"?`)) {
      try {
        await userRequest.delete(`/bundles/${bundleId}`);
        setBundles(prev => prev.filter(bundle => bundle._id !== bundleId));
        showNotice('Bundle deleted successfully.');
      } catch (error) {
        console.error('Error deleting bundle:', error);
        showNotice('Failed to delete bundle.', 'error');
      }
    }
  };

  const formatPrice = (price) => {
    return `KES ${(price || 0).toLocaleString()}`;
  };

  return (
    <div className="flex-1 p-6 md:p-10 bg-[#FAF9F6] min-h-screen relative">
      {/* Custom Built-In Notification Toast */}
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-sm shadow-2xl border text-xs font-bold uppercase tracking-wider transition-all ${
            notification.type === "error"
              ? "bg-red-900 text-white border-red-400"
              : "bg-[#023020] text-[#D4AF37] border-[#D4AF37]"
          }`}
        >
          {notification.type === "error" ? <FaExclamationCircle /> : <FaCheckCircle />}
          <span>{notification.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-6 border-b border-[#023020]/10">
          <div>
            <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-1">
              Dubois Admin Suite
            </span>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#023020]">
              Beauty Bundles & Sets
            </h1>
            <p className="text-sm text-[#023020]/65 mt-1">
              Curate skincare value sets, gift packages, and custom routine bundles.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={getBundles}
              className="inline-flex items-center px-4 py-3 border border-[#023020]/20 bg-white text-[#023020] rounded-sm text-xs font-bold uppercase tracking-wider hover:border-[#023020] transition-all"
            >
              <FaSync className={`mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link
              to="/bundles/create"
              className="bg-[#023020] text-[#D4AF37] px-5 py-3 rounded-sm hover:bg-[#05402a] transition-all flex items-center justify-center space-x-2 text-xs font-bold uppercase tracking-wider shadow-md"
            >
              <FaPlus className="text-xs" />
              <span>Create New Bundle</span>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">Total Bundles</p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">{totalBundles}</p>
              <p className="text-xs text-[#023020]/60 mt-1">Active packages</p>
            </div>
            <div className="w-11 h-11 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center">
              <FaGift className="text-lg" />
            </div>
          </div>

          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">Prebuilt Sets</p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">{prebuiltBundles}</p>
              <p className="text-xs text-[#023020]/60 mt-1">Store curated</p>
            </div>
            <div className="w-11 h-11 bg-[#D4AF37]/20 text-[#023020] rounded-sm flex items-center justify-center">
              <FaBoxOpen className="text-lg" />
            </div>
          </div>

          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">Custom Sets</p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">{customBundles}</p>
              <p className="text-xs text-[#023020]/60 mt-1">Client built</p>
            </div>
            <div className="w-11 h-11 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center">
              <FaUsers className="text-lg" />
            </div>
          </div>

          <div className="bg-[#023020] rounded-sm shadow-md p-6 border border-[#D4AF37]/40 flex items-center justify-between text-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]/80">Bundle Revenue</p>
              <p className="text-2xl font-serif font-bold text-white mt-1">
                KES {totalRevenue.toLocaleString()}
              </p>
              <p className="text-xs text-[#D4AF37] mt-1">Total package sales</p>
            </div>
            <div className="w-11 h-11 bg-[#D4AF37] text-[#023020] rounded-sm flex items-center justify-center">
              <FaDollarSign className="text-lg" />
            </div>
          </div>
        </div>

        {/* Filters and Search Toolbar */}
        <div className="bg-white rounded-sm shadow-sm border border-[#023020]/10 p-5 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-4 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === 'all' 
                    ? 'bg-[#023020] text-[#D4AF37]' 
                    : 'bg-[#FAF9F6] text-[#023020]/70 hover:text-[#023020]'
                }`}
              >
                All Bundles ({totalBundles})
              </button>
              <button
                onClick={() => setActiveTab('prebuilt')}
                className={`px-4 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === 'prebuilt' 
                    ? 'bg-[#023020] text-[#D4AF37]' 
                    : 'bg-[#FAF9F6] text-[#023020]/70 hover:text-[#023020]'
                }`}
              >
                Prebuilt ({prebuiltBundles})
              </button>
              <button
                onClick={() => setActiveTab('custom')}
                className={`px-4 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === 'custom' 
                    ? 'bg-[#023020] text-[#D4AF37]' 
                    : 'bg-[#FAF9F6] text-[#023020]/70 hover:text-[#023020]'
                }`}
              >
                Custom ({customBundles})
              </button>
            </div>

            <div className="relative w-full md:w-80">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
              <input
                type="text"
                placeholder="Search bundles by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-[#FAF9F6] border border-[#023020]/15 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-sm border border-[#023020]/10 p-6 animate-pulse">
                <div className="h-48 bg-[#023020]/10 rounded-sm mb-4"></div>
                <div className="h-5 bg-[#023020]/10 rounded-sm w-2/3 mb-3"></div>
                <div className="h-4 bg-[#023020]/5 rounded-sm w-full mb-2"></div>
                <div className="h-4 bg-[#023020]/5 rounded-sm w-3/4"></div>
              </div>
            ))}
          </div>
        ) : paginatedBundles.length > 0 ? (
          <>
            {/* Bundles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedBundles.map((bundle) => {
                const savings = calculateSavings(bundle);
                return (
                  <div 
                    key={bundle._id} 
                    className="bg-white rounded-sm shadow-sm border border-[#023020]/10 overflow-hidden hover:border-[#D4AF37] hover:shadow-xl transition-all duration-300 flex flex-col group"
                  >
                    <div className="relative h-52 bg-[#023020] overflow-hidden">
                      {bundle.image ? (
                        <img 
                          src={bundle.image} 
                          alt={bundle.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#D4AF37]">
                          <span className="font-serif text-4xl font-bold">DB</span>
                          <span className="text-[10px] tracking-[0.3em] uppercase mt-1">Bundle Set</span>
                        </div>
                      )}

                      {/* Type Tag */}
                      <div className={`absolute top-3 left-3 px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider ${
                        bundle.isPrebuilt 
                          ? 'bg-[#023020]/90 text-[#D4AF37] border border-[#D4AF37]/40' 
                          : 'bg-white/95 text-[#023020] border border-[#023020]/20'
                      }`}>
                        {bundle.isPrebuilt ? 'Prebuilt' : 'Custom'}
                      </div>

                      {/* Badge */}
                      {bundle.badge && (
                        <div className={`absolute top-3 right-3 px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider shadow ${getBadgeStyle(bundle.badge)}`}>
                          {bundle.badge}
                        </div>
                      )}

                      {/* Savings Pill */}
                      {savings > 0 && (
                        <div className="absolute bottom-3 left-3 bg-[#D4AF37] text-[#023020] px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase tracking-wider shadow">
                          Save KES {savings.toLocaleString()}
                        </div>
                      )}
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <h3 className="font-serif font-bold text-xl text-[#023020] mb-1.5 line-clamp-1">
                        {bundle.name}
                      </h3>
                      <p className="text-[#023020]/65 text-xs mb-4 line-clamp-2 leading-relaxed">
                        {bundle.description}
                      </p>

                      {/* Pricing & Rating */}
                      <div className="flex items-baseline justify-between mb-4 pb-4 border-b border-[#023020]/10">
                        <div className="flex items-baseline space-x-2">
                          <span className="text-xl font-bold text-[#023020]">
                            {formatPrice(bundle.discountedPrice)}
                          </span>
                          {bundle.originalPrice > bundle.discountedPrice && (
                            <span className="text-[#023020]/40 line-through text-xs">
                              {formatPrice(bundle.originalPrice)}
                            </span>
                          )}
                        </div>
                        {bundle.rating && (
                          <div className="flex items-center space-x-1 text-[#D4AF37]">
                            <FaStar className="text-xs" />
                            <span className="text-xs font-bold text-[#023020]">{bundle.rating}</span>
                          </div>
                        )}
                      </div>

                      {/* Product & Sales Meta */}
                      <div className="flex items-center justify-between text-xs text-[#023020]/70 mb-4">
                        <div className="flex items-center space-x-1.5 font-medium">
                          <FaBoxOpen className="text-[#D4AF37]" />
                          <span>{bundle.products?.length || 0} products included</span>
                        </div>
                        <div className="flex items-center space-x-1.5 font-medium">
                          <FaUsers className="text-[#D4AF37]" />
                          <span>{bundle.sales || 0} sold</span>
                        </div>
                      </div>

                      {/* Tags */}
                      {(bundle.categories?.length > 0 || bundle.concern?.length > 0) && (
                        <div className="mb-5">
                          <div className="flex flex-wrap gap-1.5">
                            {bundle.categories?.slice(0, 2).map(category => (
                              <span key={category} className="bg-[#023020]/5 text-[#023020] px-2.5 py-0.5 rounded-sm text-[11px] font-semibold">
                                {category}
                              </span>
                            ))}
                            {bundle.concern?.slice(0, 2).map(concern => (
                              <span key={concern} className="bg-[#D4AF37]/15 text-[#023020] px-2.5 py-0.5 rounded-sm text-[11px] font-semibold">
                                {concern}
                              </span>
                            ))}
                            {(bundle.categories?.length > 2 || bundle.concern?.length > 2) && (
                              <span className="bg-[#FAF9F6] border border-[#023020]/10 text-[#023020]/60 px-2 py-0.5 rounded-sm text-[11px]">
                                +{(Math.max(0, (bundle.categories?.length || 0) - 2)) + (Math.max(0, (bundle.concern?.length || 0) - 2))} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="mt-auto flex space-x-2.5 pt-2">
                        <Link 
                          to={`/bundles/edit/${bundle._id}`}
                          className="flex-1 bg-[#023020] text-[#D4AF37] py-2.5 rounded-sm hover:bg-[#05402a] transition-colors flex items-center justify-center space-x-1.5 text-xs font-bold uppercase tracking-wider"
                        >
                          <FaEdit className="text-xs" />
                          <span>Edit</span>
                        </Link>
                        <button 
                          onClick={() => handleDeleteBundle(bundle._id, bundle.name)}
                          className="px-4 py-2.5 bg-red-50 text-red-700 rounded-sm hover:bg-red-700 hover:text-white transition-colors flex items-center justify-center space-x-1.5 text-xs font-bold uppercase tracking-wider"
                        >
                          <FaTrash className="text-xs" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-8 bg-white px-5 py-4 rounded-sm border border-[#023020]/10 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-[#023020]/70">
                  Showing <span className="font-bold text-[#023020]">{startIndex + 1}</span> to{" "}
                  <span className="font-bold text-[#023020]">
                    {Math.min(startIndex + itemsPerPage, filteredBundles.length)}
                  </span>{" "}
                  of <span className="font-bold text-[#023020]">{filteredBundles.length}</span> bundles
                </p>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="px-3 py-2 rounded-sm border border-[#023020]/20 bg-white text-[#023020] text-xs font-bold uppercase tracking-wider hover:border-[#023020] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1"
                  >
                    <FaChevronLeft className="text-[10px]" /> Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-sm text-xs font-bold transition-all ${
                        safeCurrentPage === page
                          ? "bg-[#023020] text-[#D4AF37]"
                          : "bg-white border border-[#023020]/15 text-[#023020] hover:border-[#D4AF37]"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={safeCurrentPage === totalPages}
                    className="px-3 py-2 rounded-sm border border-[#023020]/20 bg-white text-[#023020] text-xs font-bold uppercase tracking-wider hover:border-[#023020] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1"
                  >
                    Next <FaChevronRight className="text-[10px]" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Empty State */
          <div className="text-center py-14">
            <div className="bg-white rounded-sm shadow-md border border-[#023020]/10 p-10 max-w-md mx-auto">
              <div className="w-16 h-16 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center mx-auto mb-5">
                <FaGift className="text-2xl" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-[#023020] mb-2">
                {bundles.length === 0 ? 'No Bundles Created Yet' : 'No Bundles Found'}
              </h3>
              <p className="text-sm text-[#023020]/65 mb-6">
                {bundles.length === 0 
                  ? 'Get started by creating your first skincare bundle set.' 
                  : 'Try adjusting your search or filter criteria.'
                }
              </p>
              <Link
                to="/bundles/create"
                className="bg-[#023020] text-[#D4AF37] px-6 py-3 rounded-sm hover:bg-[#05402a] transition-colors inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider shadow"
              >
                <FaPlus className="text-xs" />
                <span>Create Bundle</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bundles;