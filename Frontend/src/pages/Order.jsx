import { FaCheckCircle, FaShoppingBag, FaTruck, FaCreditCard, FaStar, FaChevronDown, FaChevronUp, FaArrowLeft } from 'react-icons/fa';
import StarRatings from 'react-star-ratings';
import { useEffect, useState } from "react";
import { userRequest } from "../requestMethods";
import { useSelector } from "react-redux";
import { Link } from 'react-router-dom';

const Order = () => {
  const user = useSelector((state) => state.user);
  const [orders, setOrders] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [activeOrder, setActiveOrder] = useState(null);
  const [activeProduct, setActiveProduct] = useState(null);
  const [expandedOrders, setExpandedOrders] = useState({});
  const [expandedItems, setExpandedItems] = useState({});

  useEffect(() => {
    const getUserOrder = async () => {
      try {
        const res = await userRequest.get(
          `/orders/find/${user.currentUser._id}`
        );
        setOrders(res.data);
      } catch (error) {
        console.log(error);
      }
    };

    if (user.currentUser) {
      getUserOrder();
    }
  }, [user]);

  const handleRating = async (productId) => {
    if (!rating) {
      alert("Please select a rating configuration state");
      return;
    }

    const singleRating = {
      star: rating,
      name: user.currentUser.name,
      postedBy: user.currentUser.name,
      comment: comment,
    };
    
    try {
      await userRequest.put(`/products/rating/${productId}`, singleRating);
      setComment("");
      setRating(0);
      setActiveProduct(null);
      alert("Thank you for your testimonial submission.");
    } catch (error) {
      console.log(error);
      alert("Submission error. Re-verify secure network channels.");
    }
  }

  const calculateOrderTotal = (order) => {
    return order.products.reduce((total, product) => {
      return total + (product.price * product.quantity);
    }, 0);
  }

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  const toggleOrderExpansion = (orderId) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  }

  const toggleItemsExpansion = (orderId) => {
    setExpandedItems(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  }

  const getVisibleProducts = (order, orderId) => {
    const isExpanded = expandedItems[orderId];
    return isExpanded ? order.products : order.products.slice(0, 2);
  }

  return (
    <div className="min-h-screen bg-white pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative">
      {/* High-Fidelity Marble Background Layer */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Editorial Title Header */}
        <div className="text-center mb-16">
          <div className="w-14 h-14 bg-[#f9f5f0] border border-[#D4AF37]/30 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <FaCheckCircle className="text-[#D4AF37] text-xl" />
          </div>
          <h4 className="text-[#D4AF37] font-bold tracking-[0.4em] text-[10px] uppercase mb-3">Client Ledger</h4>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-[#023020] mb-4">Acquisition Archives</h1>
          <div className="w-20 h-[1px] bg-[#D4AF37] mx-auto opacity-40 mb-4" />
          <p className="text-gray-500 text-xs tracking-wide max-w-md mx-auto font-light leading-relaxed">
            Review and track your registered historical beauty suites and personalized formula routines.
          </p>
        </div>

        {orders.length === 0 ? (
          /* Empty Archives State */
          <div className="bg-white border border-[#023020]/10 p-12 text-center shadow-sm max-w-2xl mx-auto rounded-sm">
            <div className="w-16 h-16 bg-[#f9f5f0] border border-[#D4AF37]/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaShoppingBag className="w-6 h-6 text-[#D4AF37]" />
            </div>
            <h2 className="text-2xl font-serif text-[#023020] mb-3">Archives Vacant</h2>
            <p className="text-gray-500 text-sm max-w-sm mx-auto leading-relaxed mb-8">
              No structural acquisition logs are currently registered to your premium client account profile parameters.
            </p>
            <Link 
              to="/products" 
              className="bg-[#023020] text-[#D4AF37] px-10 py-4 font-bold text-[10px] tracking-[0.3em] uppercase hover:bg-[#05402a] transition-all shadow-md"
            >
              Discover Collections
            </Link>
          </div>
        ) : (
          /* Orders Registry Record List */
          <div className="space-y-8">
            {orders.map((order) => (
              <div key={order._id} className="bg-white border border-[#023020]/10 shadow-lg rounded-sm overflow-hidden transition-all duration-300 hover:border-[#D4AF37]/30">
                
                {/* Order Block Header Summary row */}
                <div className="bg-[#fcfaf7] p-6 border-b border-[#023020]/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative">
                  {/* Subtle top horizontal rule layout frame */}
                  <div className="absolute top-0 left-0 w-full h-[1.5px] bg-[#023020]/10" />
                  
                  <div className="flex-1">
                    <h2 className="text-sm font-bold tracking-widest text-[#023020] uppercase">Suite Registry #{order._id.slice(-8).toUpperCase()}</h2>
                    <p className="text-gray-400 font-mono text-[10px] mt-1 uppercase">Logged: {formatDate(order.createdAt)}</p>
                    <p className="text-[#023020]/60 text-xs font-medium mt-1">
                      Allocations: {order.products.length} Units • Total Valuation: <span className="font-bold text-[#023020]">{formatCurrency(calculateOrderTotal(order) + (order.shippingFee || 500))}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="bg-[#023020] text-[#D4AF37] px-4 py-1.5 text-[9px] font-black tracking-widest uppercase rounded-sm border border-[#D4AF37]/20">
                      {order.status || "Dispatched"}
                    </span>
                    <button
                      onClick={() => toggleOrderExpansion(order._id)}
                      className="text-[#023020] hover:text-[#D4AF37] p-2 transition-colors duration-300"
                    >
                      {expandedOrders[order._id] ? <FaChevronUp className="text-xs" /> : <FaChevronDown className="text-xs" />}
                    </button>
                  </div>
                </div>

                {/* Collapsible Order Inner Details Sheet */}
                {expandedOrders[order._id] && (
                  <>
                    {/* Staged Items Portfolio Loop */}
                    <div className="p-6 md:p-8">
                      <h3 className="text-[10px] font-black tracking-widest text-[#023020] uppercase mb-6 flex items-center">
                        <FaShoppingBag className="text-[#D4AF37] mr-3" />
                        Allocated Formulations ({order.products.length})
                      </h3>
                      
                      <div className="space-y-6 divide-y divide-[#023020]/5">
                        {getVisibleProducts(order, order._id).map((product, pIdx) => (
                          <div key={pIdx} className={`flex flex-col sm:flex-row items-start gap-6 w-full ${pIdx > 0 ? 'pt-6' : ''}`}>
                            <img
                              src={product.img || "https://images.unsplash.com/photo-1608248597481-496100c80836?auto=format&fit=crop&q=80&w=100"}
                              alt=""
                              className="w-16 aspect-[3/4] object-cover border border-[#023020]/5"
                            />
                            
                            <div className="flex-1 w-full">
                              <h4 className="font-serif text-lg text-[#023020] tracking-tight">{product.title}</h4>
                              <p className="text-gray-400 font-mono text-[10px] uppercase mt-0.5">Quantity Vector: {product.quantity}</p>
                              <p className="text-sm font-bold text-[#023020] mt-1">
                                {formatCurrency(product.price * product.quantity)}
                              </p>
                              
                              {/* Clinical Testimonial Review Form Section */}
                              <div className="mt-4">
                                <button
                                  onClick={() => {
                                    setActiveProduct(activeProduct === product._id ? null : product._id);
                                    setActiveOrder(order._id);
                                  }}
                                  className="text-[#D4AF37] hover:text-[#023020] text-[10px] font-black tracking-widest uppercase flex items-center transition-colors"
                                >
                                  <FaStar className="mr-2 text-[9px]" />
                                  {activeProduct === product._id ? "Close Review Input" : "Submit Product Testimonial"}
                                </button>
                                
                                {activeProduct === product._id && (
                                  <div className="mt-4 p-5 bg-[#fcfaf7] border border-[#D4AF37]/20 rounded-sm animate-pop-in">
                                    <h5 className="text-[10px] font-black tracking-widest text-[#023020] uppercase mb-3">Formula Rating Parameters</h5>
                                    <div className="scale-90 origin-left mb-4">
                                      <StarRatings
                                        numberOfStars={5}
                                        starDimension="20px"
                                        starSpacing="3px"
                                        rating={rating}
                                        isSelectable={true}
                                        starRatedColor="#D4AF37"
                                        changeRating={(newRating) => setRating(newRating)}
                                      />
                                    </div>
                                    <textarea
                                      placeholder="Share complex skin reaction matrices or routine evaluation logs..."
                                      className="w-full p-4 border border-[#023020]/10 text-xs bg-transparent focus:outline-none focus:border-[#D4AF37] resize-none placeholder:text-gray-300"
                                      rows="3"
                                      value={comment}
                                      onChange={(e) => setComment(e.target.value)}
                                    />
                                    <div className="flex gap-3 mt-4">
                                      <button
                                        onClick={() => handleRating(product._id)}
                                        className="bg-[#023020] text-[#D4AF37] px-6 py-2.5 font-bold text-[10px] tracking-widest uppercase hover:bg-[#05402a] transition-all"
                                      >
                                        Log Testimonial
                                      </button>
                                      <button
                                        onClick={() => {
                                          setActiveProduct(null);
                                          setComment("");
                                          setRating(0);
                                        }}
                                        className="border border-[#023020]/10 text-gray-500 px-6 py-2.5 font-bold text-[10px] tracking-widest uppercase hover:bg-white transition-all"
                                      >
                                        Dismiss
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Show More Products Pagination Toggle */}
                        {order.products.length > 2 && (
                          <div className="text-center pt-4 border-t border-[#023020]/5">
                            <button
                              onClick={() => toggleItemsExpansion(order._id)}
                              className="text-[#D4AF37] hover:text-[#023020] text-[10px] font-black tracking-widest uppercase flex items-center justify-center gap-2 mx-auto transition-colors"
                            >
                              {expandedItems[order._id] ? (
                                <>
                                  <FaChevronUp /> Collapse Registry
                                </>
                              ) : (
                                <>
                                  <FaChevronDown /> Display All {order.products.length} Commodities
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Logistics and Valuation Breakdowns Block */}
                    <div className="bg-[#fcfaf7] p-6 md:p-8 border-t border-[#023020]/5">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div>
                          <h3 className="text-[10px] font-black tracking-widest text-[#023020] uppercase mb-3 flex items-center">
                            <FaTruck className="text-[#D4AF37] mr-2.5" />
                            Logistics Destination
                          </h3>
                          <p className="text-xs text-[#023020]/80 font-medium">{user.currentUser?.name}</p>
                          <p className="text-xs text-gray-400 font-mono mt-0.5">{user.currentUser?.email}</p>
                          {order.address && (
                            <div className="mt-3 text-xs text-gray-500 font-light leading-relaxed border-l-2 border-[#D4AF37]/30 pl-3">
                              <p>{order.address.street || order.address}</p>
                              {order.address.city && <p>{order.address.city}, {order.address.postalCode}</p>}
                            </div>
                          )}
                        </div>
                        
                        <div>
                          <h3 className="text-[10px] font-black tracking-widest text-[#023020] uppercase mb-3 flex items-center">
                            <FaCreditCard className="text-[#D4AF37] mr-2.5" />
                            Transaction Method
                          </h3>
                          <p className="text-xs text-[#023020]/80 font-mono uppercase">{order.paymentMethod || 'Pesapal gateway'}</p>
                          <p className="text-xs text-gray-400 mt-2">
                            Authorization: <span className="font-bold uppercase text-[#023020]">{order.paymentStatus || 'Verified'}</span>
                          </p>
                        </div>
                        
                        <div className="bg-white p-5 border border-[#023020]/5 shadow-inner">
                          <h3 className="text-[10px] font-black tracking-widest text-[#023020] uppercase mb-4">Financial Ledger Summary</h3>
                          <div className="flex justify-between text-xs text-gray-500 mb-2">
                            <span>Subtotal Valuation:</span>
                            <span className="font-mono text-[#023020]">{formatCurrency(calculateOrderTotal(order))}</span>
                          </div>
                          <div className="flex justify-between text-xs text-gray-500 mb-2 pb-2 border-b border-[#023020]/5">
                            <span>Logistics Routing:</span>
                            <span className="font-mono text-[#023020]">{formatCurrency(order.shippingFee || 500)}</span>
                          </div>
                          {order.discount > 0 && (
                            <div className="flex justify-between text-xs text-green-700 mb-2">
                              <span>Foil Discount Credit:</span>
                              <span className="font-mono">-{formatCurrency(order.discount)}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-base font-bold text-[#023020] pt-2 font-serif">
                            <span>Aggregate:</span>
                            <span className="text-[#D4AF37]">
                              {formatCurrency((calculateOrderTotal(order) + (order.shippingFee || 500) - (order.discount || 0)))}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {orders.length > 0 && (
          <div className="text-center mt-12">
            <Link 
              to="/products" 
              className="inline-flex items-center text-[10px] font-bold tracking-[0.3em] uppercase text-[#023020] border border-[#023020]/20 px-10 py-4 hover:bg-[#023020] hover:text-[#D4AF37] transition-all"
            >
              <FaArrowLeft className="mr-3 text-[9px]" /> Continue Exploring Boutique
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Order;