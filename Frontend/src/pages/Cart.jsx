import { FaMinus, FaPlus, FaTrashAlt, FaArrowLeft, FaShoppingBag, FaCreditCard, FaBox, FaInfoCircle, FaTimes, FaSpinner, FaStore, FaTruck, FaLock } from 'react-icons/fa';
import { useDispatch, useSelector } from "react-redux";
import { clearCart, removeProduct, updateQuantity } from '../redux/cartRedux';
import { paymentRequest, userRequest } from "../requestMethods";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { trackPageView, trackButtonClick, trackUserAction, trackPurchase } from '../utils/analytics';

const Cart = () => {
  const cart = useSelector((state) => state.cart);
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // State management
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [modalStep, setModalStep] = useState(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [showPaymentIframe, setShowPaymentIframe] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState('');
  const [isIframeLoading, setIsIframeLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState(null);
  const [phoneError, setPhoneError] = useState('');
  
  const [orderDetails, setOrderDetails] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    payNow: false,
    pickupOption: '',
    locationType: ''
  });

  // Analytics: Track page view and cart state
  useEffect(() => {
    trackPageView('cart_page');
    trackButtonClick('cart_view', {
      cart_items_count: cart.products?.length || 0,
      cart_total: cart.total || 0,
      cart_quantity: cart.quantity || 0,
      user_logged_in: !!user.currentUser
    });
  }, []);

  // Analytics: Track cart updates
  useEffect(() => {
    if (cart.products?.length > 0) {
      trackUserAction('cart_updated', 'cart_update', {
        cart_items_count: cart.products.length,
        cart_total: cart.total,
        cart_quantity: cart.quantity,
        products: cart.products.map(p => ({
          product_id: p._id || p.productId,
          product_name: p.title,
          quantity: p.quantity,
          price: p.price
        }))
      });
    }
  }, [cart.products, cart.total, cart.quantity]);

  // Modal animation handling
  useEffect(() => {
    if (showOrderModal) {
      requestAnimationFrame(() => setIsModalVisible(true));
    } else {
      setIsModalVisible(false);
    }
  }, [showOrderModal]);

  // Payment status polling
  useEffect(() => {
    let intervalId;
    
    if (showPaymentIframe && currentOrderId) {
      intervalId = setInterval(async () => {
        try {
          const response = await userRequest.get(`/pesapal/status?trackingId=${currentOrderId}&reference=${currentOrderId}`);
          
          if (response.data.status === 'COMPLETED') {
            clearInterval(intervalId);
            toast.success('🎉 Payment completed successfully!');
            
            trackPurchase({
              order_id: currentOrderId,
              amount: cart.total + calculateShippingFee(),
              payment_method: 'pesapal',
              products_count: cart.products?.length || 0,
              currency: 'KES'
            });
            
            dispatch(clearCart());
            setShowPaymentIframe(false);
            navigate('/myorders');
          }
        } catch (error) {
          console.error('Error checking payment status:', error);
        }
      }, 3000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [showPaymentIframe, currentOrderId, navigate, dispatch, cart.total, cart.products]);

  // Helper functions
  const validatePhoneNumber = (phone) => {
    const cleanedPhone = phone.replace(/\D/g, '');
    const kenyanRegex = /^(254|0)(7[0-9]|1[0-1])[0-9]{7}$/;
    
    if (!cleanedPhone) {
      return { isValid: false, message: 'Phone number is required' };
    }
    
    if (!kenyanRegex.test(cleanedPhone)) {
      return { isValid: false, message: 'Please enter a valid Kenyan phone number' };
    }
    
    let formattedPhone = cleanedPhone;
    if (cleanedPhone.startsWith('0')) {
      formattedPhone = '254' + cleanedPhone.substring(1);
    }
    
    return { isValid: true, formatted: formattedPhone };
  };

  const calculateShippingFee = () => {
    if (orderDetails.pickupOption === 'pickup') {
      return 0;
    } else if (orderDetails.locationType === 'nairobi') {
      return 200;
    } else if (orderDetails.locationType === 'outside') {
      return 350;
    }
    return 0;
  };

  // Cart actions with analytics
  const handleRemoveProduct = (product) => {
    dispatch(removeProduct({ _id: product._id || product.productId }));
    
    trackButtonClick('remove_from_cart', {
      product_id: product._id || product.productId,
      product_name: product.title,
      product_price: product.price,
      quantity: product.quantity,
      remaining_items: (cart.products?.length || 0) - 1
    });
    
    toast.success('Item removed from cart');
  };

  const handleClearCart = () => {
    const previousItems = cart.products?.length || 0;
    dispatch(clearCart());
    
    trackButtonClick('clear_cart', {
      previous_items_count: previousItems,
      cart_total: cart.total || 0
    });
    
    toast.info('Cart cleared');
  };

  const handleQuantityChange = (product, change) => {
    const newQuantity = product.quantity + change;
    
    if (newQuantity < 1) {
      handleRemoveProduct(product);
      return;
    }
    
    dispatch(updateQuantity({ 
      _id: product._id || product.productId, 
      quantity: newQuantity 
    }));
    
    trackButtonClick('update_cart_quantity', {
      product_id: product._id || product.productId,
      product_name: product.title,
      old_quantity: product.quantity,
      new_quantity: newQuantity,
      change_type: change > 0 ? 'increase' : 'decrease'
    });
  };

  // Form handlers with analytics
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === 'phone') {
      const numbersOnly = value.replace(/\D/g, '');
      const validation = validatePhoneNumber(numbersOnly);
      setPhoneError(validation.isValid ? '' : validation.message);
      
      setOrderDetails(prev => ({
        ...prev,
        [name]: numbersOnly
      }));
      return;
    }
    
    setOrderDetails(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handlePickupOptionChange = (option) => {
    setOrderDetails(prev => ({
      ...prev,
      pickupOption: option,
      ...(option === 'pickup' && { locationType: '' })
    }));
    
    trackButtonClick('shipping_option_selected', {
      option: option,
      cart_total: cart.total || 0,
      shipping_fee: calculateShippingFee()
    });
  };

  const handleLocationTypeChange = (location) => {
    setOrderDetails(prev => ({
      ...prev,
      locationType: location
    }));
    
    trackButtonClick('delivery_location_selected', {
      location: location,
      shipping_fee: calculateShippingFee()
    });
  };

  // Checkout flow with analytics
  const handleProceedToCheckout = () => {
    if (!user.currentUser) {
      trackButtonClick('checkout_attempt_without_login', {
        cart_items_count: cart.products?.length || 0,
        cart_total: cart.total || 0
      });
      toast.error("Please login to place an order");
      return;
    }
    
    trackButtonClick('checkout_initiated', {
      cart_items_count: cart.products?.length || 0,
      cart_total: cart.total || 0,
      cart_quantity: cart.quantity || 0
    });
    
    setModalStep(1);
    setShowOrderModal(true);
  };

  const handleCloseModal = () => {
    if (!isProcessing) {
      trackButtonClick('checkout_modal_closed', {
        modal_step: modalStep,
        cart_items_count: cart.products?.length || 0
      });
      
      setIsModalVisible(false);
      setTimeout(() => {
        setShowOrderModal(false);
        setModalStep(1);
        setOrderDetails({
          name: '',
          phone: '',
          email: '',
          address: '',
          payNow: false,
          pickupOption: '',
          locationType: ''
        });
        setPhoneError('');
      }, 300);
    }
  };

  const handlePaymentChoice = (payNow) => {
    setOrderDetails(prev => ({ ...prev, payNow }));
    
    trackButtonClick('payment_method_selected', {
      method: payNow ? 'pay_now' : 'pay_later',
      cart_total: cart.total || 0,
      shipping_fee: calculateShippingFee(),
      total_amount: cart.total + calculateShippingFee()
    });
    
    setModalStep(2);
  };

  const handleClosePaymentIframe = () => {
    trackButtonClick('payment_iframe_closed', {
      order_id: currentOrderId,
      payment_status: 'cancelled_by_user'
    });
    
    setShowPaymentIframe(false);
    setPaymentUrl('');
    setCurrentOrderId(null);
    setIsIframeLoading(true);
  };

  const handleIframeLoad = () => {
    setIsIframeLoading(false);
    trackButtonClick('payment_iframe_loaded', {
      order_id: currentOrderId
    });
  };

  const handlePlaceOrder = async () => {
    if (!orderDetails.pickupOption) {
      toast.error('Please choose pickup or delivery');
      return;
    }

    if (orderDetails.pickupOption === 'delivery' && !orderDetails.locationType) {
      toast.error('Please specify your delivery location');
      return;
    }

    const phoneValidation = validatePhoneNumber(orderDetails.phone);
    if (!phoneValidation.isValid) {
      toast.error(phoneValidation.message);
      return;
    }

    if (!orderDetails.name || !orderDetails.phone || !orderDetails.address) {
      toast.error('Please fill in all required details (name, phone, address)');
      return;
    }

    setIsProcessing(true);

    try {
      const subtotal = cart.total || 0;
      const shippingFee = calculateShippingFee();
      const totalInKES = subtotal + shippingFee;
      const formattedPhone = phoneValidation.formatted;

      const sanitizedProducts = cart.products.map(product => {
        const targetId = product._id || product.productId;
        const targetPrice = Number(product.price || product.discountedPrice || product.originalPrice || 0);
        const targetImage = Array.isArray(product.img) ? product.img[0] : (product.img || product.image || "");

        if (!targetId) {
          throw new Error(`Missing identification parameters for item: "${product.title || 'Unknown Item'}"`);
        }
        if (targetPrice <= 0) {
          throw new Error(`Invalid price evaluation parameters for item: "${product.title}"`);
        }

        return {
          productId: targetId,
          title: product.title || "Custom Formulation Set",
          quantity: Number(product.quantity || 1),
          price: targetPrice,
          img: targetImage
        };
      });

      const orderData = {
        userId: user.currentUser._id,
        name: orderDetails.name,
        phone: formattedPhone.toString(),
        email: orderDetails.email || user.currentUser.email,
        address: orderDetails.address,
        products: sanitizedProducts,
        total: totalInKES,
        subtotal: subtotal,
        shippingFee: shippingFee,
        pickupOption: orderDetails.pickupOption,
        locationType: orderDetails.locationType,
        status: orderDetails.payNow ? 0 : 1,
      };

      const orderResponse = await userRequest.post("/orders", orderData);
      
      trackButtonClick('order_created', {
        order_id: orderResponse.data._id,
        payment_method: orderDetails.payNow ? 'online' : 'pay_later',
        total_amount: totalInKES,
        shipping_fee: shippingFee,
        pickup_option: orderDetails.pickupOption,
        location_type: orderDetails.locationType,
        products_count: cart.products?.length || 0
      });

      if (orderDetails.payNow) {
        const paymentData = {
          email: orderDetails.email || user.currentUser.email,
          reference: orderResponse.data._id,
          phone: formattedPhone.toString(),
          first_name: orderDetails.name.split(' ')[0],
          last_name: orderDetails.name.split(' ').slice(1).join(' ') || 'Customer',
          amount: totalInKES,
          description: `Order for ${orderDetails.name} - ${cart.products.length} items`
        };

        const paymentResponse = await paymentRequest.post("/payment", paymentData);
        
        if (paymentResponse.data) {
          setCurrentOrderId(orderResponse.data._id);
          setPaymentUrl(paymentResponse.data);
          setShowPaymentIframe(true);
          setIsIframeLoading(true);
          
          trackButtonClick('payment_initiated', {
            order_id: orderResponse.data._id,
            amount: totalInKES,
            payment_gateway: 'pesapal'
          });
          
          handleCloseModal();
        } else {
          throw new Error('No redirect URL received from payment gateway');
        }
      } else {
        let successMessage = '🎉 Order placed successfully! ';
        if (orderDetails.pickupOption === 'pickup') {
          successMessage += 'We look forward to seeing you at our shop!';
        } else {
          successMessage += 'We will contact you for payment when your order is ready.';
        }
        
        trackPurchase({
          order_id: orderResponse.data._id,
          amount: totalInKES,
          payment_method: 'pay_later',
          products_count: cart.products?.length || 0,
          currency: 'KES',
          pickup_option: orderDetails.pickupOption,
          location_type: orderDetails.locationType
        });
        
        toast.success(successMessage);
        dispatch(clearCart());
        handleCloseModal();
        navigate('/myorders');
      }

    } catch (error) {
      console.error('Error placing order:', error);
      
      trackButtonClick('order_error', {
        error_type: error.response?.status === 400 ? 'validation_error' : 'server_error',
        error_message: error.message,
        payment_method: orderDetails.payNow ? 'online' : 'pay_later',
        cart_total: cart.total || 0
      });
      
      const parsedApiMessage = error.response?.data?.message || error.message;
      if (error.response?.status === 400) {
        toast.error(`Order creation failed. ${parsedApiMessage}`);
      } else if (error.message.includes('redirect URL')) {
        toast.error('Payment gateway timeout. Complete your payment collection on arrival.');
        dispatch(clearCart());
        handleCloseModal();
      } else {
        toast.error(`Transaction interruption. ${parsedApiMessage}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const subtotal = cart.total || 0;
  const shippingFee = calculateShippingFee();
  const total = subtotal + shippingFee;

  // Modal content renderer
  const renderModalContent = () => {
    if (modalStep === 1) {
      return (
        <div className="text-center py-2">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-950 to-emerald-900 rounded-full flex items-center justify-center mx-auto mb-5 shadow-xl border border-amber-400/40">
            <FaLock className="w-8 h-8 text-amber-400" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2 font-serif tracking-tight">Secure Checkout</h3>
          <p className="text-slate-500 text-sm mb-8 max-w-xs mx-auto leading-relaxed">Select your preferred transaction settlement framework to complete fulfillment.</p>

          <div className="space-y-4">
            <button
              onClick={() => handlePaymentChoice(true)}
              className="w-full bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-900 hover:from-emerald-800 hover:to-emerald-800 text-white py-4 rounded-xl font-bold tracking-wide transition-all shadow-lg hover:shadow-emerald-900/10 flex items-center justify-center border border-amber-400/30 group"
            >
              <FaCreditCard className="mr-3 text-amber-400 group-hover:scale-110 transition-transform" />
              Pay Online Now (KES {total.toLocaleString()})
            </button>

            <button
              onClick={() => handlePaymentChoice(false)}
              className="w-full bg-white hover:bg-slate-50/80 text-emerald-950 py-4 rounded-xl font-bold tracking-wide transition-all border-2 border-slate-200/80 hover:border-emerald-800 flex items-center justify-center group"
            >
              <FaBox className="mr-3 text-slate-400 group-hover:text-amber-500 transition-colors" />
              Pay on Delivery or Pickup
            </button>
          </div>

          <div className="mt-6 p-4 bg-gradient-to-br from-amber-50/50 to-amber-100/30 rounded-xl border border-amber-200/60 text-left flex items-start gap-3">
            <FaInfoCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-900/90 leading-relaxed">
              <strong>Please Note:</strong> Pay on Delivery requests are subjected to telephonic verification by our operations desk prior to package initialization.
            </p>
          </div>

          <button
            onClick={handleCloseModal}
            className="w-full text-slate-400 hover:text-slate-700 text-xs font-semibold uppercase tracking-wider transition-colors mt-6"
          >
            Return to Bag
          </button>
        </div>
      );
    }

    return (
      <>
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
          <button 
            onClick={() => setModalStep(1)}
            className="flex items-center text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-emerald-800 transition-colors group"
            disabled={isProcessing}
          >
            <FaArrowLeft className="mr-1.5 transform group-hover:-translate-x-0.5 transition-transform" /> Back
          </button>
          <h3 className="text-lg font-bold text-slate-900 font-serif tracking-tight">Fulfillment Metrics</h3>
          <button 
            onClick={handleCloseModal}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition-colors"
            disabled={isProcessing}
          >
            <FaTimes className="w-4 h-4" />
          </button>
        </div>

        {/* Custom Premium Stepper */}
        <div className="mb-6 flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-widest">
          <span className="text-slate-400">01 Payment</span>
          <div className="w-4 h-[1px] bg-slate-200" />
          <span className="text-amber-600 bg-amber-50 border border-amber-200/60 px-2.5 py-1 rounded-full">02 Shipping Details</span>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Fulfillment Framework *
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handlePickupOptionChange('pickup')}
                className={`p-4 border rounded-xl text-center transition-all ${
                  orderDetails.pickupOption === 'pickup'
                    ? 'border-emerald-800 bg-emerald-50/30 text-emerald-950 shadow-sm ring-1 ring-emerald-800/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300'
                }`}
              >
                <FaStore className={`w-5 h-5 mx-auto mb-2 ${orderDetails.pickupOption === 'pickup' ? 'text-amber-500' : 'text-slate-400'}`} />
                <span className="font-bold text-xs block uppercase tracking-wider">Store Collection</span>
                <p className="text-[11px] mt-0.5 text-emerald-700 font-medium">Complimentary</p>
              </button>
              
              <button
                type="button"
                onClick={() => handlePickupOptionChange('delivery')}
                className={`p-4 border rounded-xl text-center transition-all ${
                  orderDetails.pickupOption === 'delivery'
                    ? 'border-emerald-800 bg-emerald-50/30 text-emerald-950 shadow-sm ring-1 ring-emerald-800/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300'
                }`}
              >
                <FaTruck className={`w-5 h-5 mx-auto mb-2 ${orderDetails.pickupOption === 'delivery' ? 'text-amber-500' : 'text-slate-400'}`} />
                <span className="font-bold text-xs block uppercase tracking-wider">Courier Delivery</span>
                <p className="text-[11px] mt-0.5 text-slate-500">Zonal Pricing</p>
              </button>
            </div>
          </div>

          {orderDetails.pickupOption === 'delivery' && (
            <div className="animate-fadeIn p-4 bg-slate-50 rounded-xl border border-slate-200/50">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Destination Distribution Zone *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleLocationTypeChange('nairobi')}
                  className={`p-3 border rounded-xl text-center transition-all text-xs font-bold tracking-wide uppercase ${
                    orderDetails.locationType === 'nairobi'
                      ? 'border-amber-500 bg-white text-amber-900 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Intra-Nairobi <span className="block text-[10px] font-medium text-slate-400 normal-case mt-0.5">KES 200</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => handleLocationTypeChange('outside')}
                  className={`p-3 border rounded-xl text-center transition-all text-xs font-bold tracking-wide uppercase ${
                    orderDetails.locationType === 'outside'
                      ? 'border-amber-500 bg-white text-amber-900 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Extra-Nairobi <span className="block text-[10px] font-medium text-slate-400 normal-case mt-0.5">KES 350</span>
                </button>
              </div>
            </div>
          )}

          {[
            { label: 'Recipient Full Name *', name: 'name', type: 'text', placeholder: 'e.g. Jane Doe' },
            { label: 'Kenyan Mobile Interface *', name: 'phone', type: 'tel', placeholder: 'e.g. 0712345678' },
            { label: 'Digital Mailing Address', name: 'email', type: 'email', placeholder: 'e.g. name@domain.com (optional)' },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">{field.label}</label>
              <input
                type={field.type}
                name={field.name}
                value={orderDetails[field.name]}
                onChange={handleInputChange}
                className={`w-full px-4 py-2.5 border rounded-xl focus:ring-1 focus:ring-emerald-800 focus:border-emerald-800 bg-slate-50/50 transition-all text-sm text-slate-800 placeholder-slate-400 ${
                  field.name === 'phone' && phoneError ? 'border-red-300 bg-red-50/20' : 'border-slate-200'
                }`}
                placeholder={field.placeholder}
                inputMode={field.name === 'phone' ? 'numeric' : 'text'}
              />
              {field.name === 'phone' && phoneError && <p className="text-red-600 text-[11px] font-medium mt-1">{phoneError}</p>}
              {field.name === 'phone' && !phoneError && orderDetails.phone && <p className="text-emerald-700 text-[11px] font-medium mt-1">✓ Country network structure verified</p>}
            </div>
          ))}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {orderDetails.pickupOption === 'pickup' ? 'Contact Address Details' : 'Physical Delivery Address *'}
            </label>
            <textarea
              name="address"
              value={orderDetails.address}
              onChange={handleInputChange}
              rows={2}
              className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50/50 rounded-xl focus:ring-1 focus:ring-emerald-800 focus:border-emerald-800 transition-all text-sm text-slate-800"
              placeholder={orderDetails.pickupOption === 'pickup' ? "Optional supplementary processing notes" : "Apartment, House Specification, Street Node, Town Designation"}
            />
          </div>

          <div className="bg-gradient-to-br from-emerald-950 to-emerald-900 text-amber-100 p-4 rounded-xl shadow-inner border border-amber-400/20 space-y-2 text-xs">
            <div className="flex justify-between opacity-80">
              <span>Items Total Vector</span>
              <span className="font-bold text-white">KES {subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between opacity-80">
              <span>Fulfillment Courier Cost</span>
              <span className="font-bold text-white">{shippingFee === 0 ? 'COMPLIMENTARY' : `KES ${shippingFee.toLocaleString()}`}</span>
            </div>
            <div className="border-t border-amber-400/20 pt-2.5 mt-1.5 flex justify-between items-baseline">
              <span className="font-bold tracking-wide uppercase text-amber-400 text-xs">Aggregate Payable</span>
              <span className="text-xl font-black text-white">KES {total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={handlePlaceOrder}
            disabled={isProcessing || phoneError || !orderDetails.pickupOption || (orderDetails.pickupOption === 'delivery' && !orderDetails.locationType)}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-600 disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 text-emerald-950 py-3.5 rounded-xl font-black uppercase tracking-wider text-xs transition-all shadow-md active:scale-[0.99]"
          >
            {isProcessing ? (
              <span className="flex items-center justify-center gap-2">
                <FaSpinner className="animate-spin" /> Finalizing Verification...
              </span>
            ) : (
              `Authorize Order Payload`
            )}
          </button>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white pt-28 pb-16 px-4 sm:px-6 lg:px-8 text-slate-800">
      <div className="max-w-5xl mx-auto">
        <ToastContainer position="top-right" autoClose={3000} theme="light" />

        {/* Payment Iframe Modal */}
        {showPaymentIframe && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-emerald-950/40 backdrop-blur-md">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col border border-slate-100 overflow-hidden animate-scaleUp">
              <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
                <h3 className="text-sm font-bold text-emerald-950 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" /> Secure Gateway Processing
                </h3>
                <button onClick={handleClosePaymentIframe} className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-colors">
                  <FaTimes className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 p-3 bg-slate-50 relative">
                {isIframeLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/90">
                    <div className="text-center">
                      <FaSpinner className="animate-spin text-emerald-950 text-4xl mb-3 mx-auto" />
                      <p className="text-xs uppercase tracking-widest text-slate-400 font-bold">Synchronizing Handshake...</p>
                    </div>
                  </div>
                )}
                <iframe
                  src={paymentUrl}
                  className="w-full h-full rounded-2xl bg-white shadow-sm border border-slate-200/40"
                  title="Pesapal Payment"
                  sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
                  onLoad={handleIframeLoad}
                  style={{ display: isIframeLoading ? 'none' : 'block' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Order Modal */}
        {showOrderModal && (
          <div className={`fixed inset-0 flex items-center justify-center z-40 p-4 transition-all duration-300 backdrop-blur-sm bg-emerald-950/30 ${isModalVisible ? 'opacity-100' : 'opacity-0'}`}>
            <div className={`relative bg-white rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto transform transition-all duration-300 p-6 md:p-8 border border-slate-100 max-w-md w-full ${isModalVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
              {renderModalContent()}
            </div>
          </div>
        )}

        {/* Header Layout */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-slate-200/80">
          <div>
            <Link to="/" onClick={() => trackButtonClick('continue_shopping_from_cart', { cart_items_count: cart.products?.length || 0 })} className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-emerald-800 hover:text-emerald-950 group mb-3 transition-colors">
              <FaArrowLeft className="mr-2 transform group-hover:-translate-x-0.5 transition-transform" /> Back to Formulations
            </Link>
            <h1 className="text-4xl font-serif font-bold text-emerald-950 tracking-tight">Your Selection</h1>
          </div>
          {cart.products?.length > 0 && (
            <div className="flex items-center gap-2 self-start md:self-auto bg-emerald-50 border border-emerald-100/60 px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase text-emerald-900 shadow-inner">
              <FaShoppingBag className="text-amber-500" />
              <span>{cart.quantity} {cart.quantity === 1 ? 'Item Allocated' : 'Items Allocated'}</span>
            </div>
          )}
        </div>

        {/* Main Interface Content Split */}
        {(!cart.products || cart.products.length === 0) ? (
          <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center max-w-md mx-auto shadow-sm mt-12">
            <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm">
              <FaShoppingBag className="text-slate-300 text-xl" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 font-serif mb-1">Your allocation matrix is empty</h2>
            <p className="text-slate-400 text-sm mb-8 max-w-xs mx-auto">Integrate high-grade holistic formulations into your package profile.</p>
            <Link to="/" className="inline-block bg-emerald-900 hover:bg-emerald-950 text-white text-xs font-bold uppercase tracking-wider px-6 py-3.5 rounded-xl shadow-md transition-all">
              Initialize Line Items
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Products Interactive Section */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200/50 overflow-hidden">
                <div className="px-6 py-4 bg-slate-50/60 border-b border-slate-100 flex justify-between items-center text-[11px] font-black uppercase tracking-widest text-slate-400">
                  <span>Staged Line Manifest</span>
                  <button onClick={handleClearCart} className="text-slate-400 hover:text-red-600 transition-colors flex items-center gap-1.5 normal-case font-bold text-xs">
                    <FaTrashAlt className="w-3 h-3 text-slate-300 group-hover:text-red-500" /> Clear Manifest
                  </button>
                </div>
                
                <div className="divide-y divide-slate-100">
                  {cart.products.map((product) => {
                    const parsedId = product._id || product.productId;
                    const parsedPrice = product.price || 0;
                    const parsedImage = Array.isArray(product.img) ? product.img[0] : (product.img || product.image);

                    return (
                      <div key={parsedId} className="p-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-6 group transition-all hover:bg-slate-50/20">
                        <div className="w-24 h-24 bg-slate-50/50 rounded-2xl overflow-hidden p-2 border border-slate-100 flex-shrink-0 flex items-center justify-center shadow-inner group-hover:bg-white transition-colors">
                          <img src={parsedImage} alt={product.title} className="max-h-full max-w-full object-contain transform group-hover:scale-102 transition-transform duration-300" />
                        </div>
                        
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                          <div>
                            <h3 className="font-bold text-slate-900 text-lg leading-snug group-hover:text-emerald-900 transition-colors truncate">{product.title}</h3>
                            {product.isBundle && (
                              <span className="inline-block text-[9px] font-black tracking-widest uppercase text-amber-800 bg-amber-50 border border-amber-200/40 px-2 py-0.5 rounded-md mt-1">
                                Curated Composition
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-slate-400 mt-1.5">KES {parsedPrice.toLocaleString()}</p>
                        </div>
                        
                        {/* Elegant Item Counters */}
                        <div className="flex items-center border border-slate-200/80 rounded-xl bg-white p-1 self-start sm:self-auto shadow-sm">
                          <button onClick={() => handleQuantityChange(product, -1)} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                            <FaMinus className="w-2.5 h-2.5" />
                          </button>
                          <span className="px-3 text-xs font-black text-slate-800 min-w-[1.75rem] text-center font-mono">
                            {product.quantity}
                          </span>
                          <button onClick={() => handleQuantityChange(product, 1)} className="p-2 text-slate-400 hover:text-emerald-800 transition-colors">
                            <FaPlus className="w-2.5 h-2.5" />
                          </button>
                        </div>

                        {/* Financial Subtotals */}
                        <div className="text-left sm:text-right flex sm:flex-col justify-between sm:justify-center border-t border-dashed border-slate-100 sm:border-0 pt-4 sm:pt-0 mt-2 sm:mt-0">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block sm:hidden">Allocation Cost</span>
                          <p className="font-bold text-emerald-950 text-lg font-mono">
                            KES {(parsedPrice * product.quantity).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Premium Sticky Side Card Invoice Window */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200/50 p-6 md:p-8 space-y-6 lg:sticky lg:top-28">
              <h3 className="font-bold text-lg text-emerald-950 font-serif tracking-tight pb-3 border-b border-slate-100">
                Financial Summary
              </h3>

              <div className="space-y-4 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span className="font-medium">Gross Aggregation Subtotal</span>
                  <span className="font-bold text-slate-900 font-mono">KES {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Fulfillment Dispatch Logistics</span>
                  <span className="font-bold text-emerald-800 uppercase tracking-wide text-[10px]">Pending Zone Choice</span>
                </div>
                
                <div className="border-t border-slate-100 pt-4 flex justify-between items-baseline">
                  <span className="font-bold text-slate-900 text-sm uppercase tracking-wide">Estimated Subtotal</span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-emerald-950 block font-mono">
                      KES {subtotal.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

             <img  src="https://res.cloudinary.com/dap91fhxh/image/upload/v1780758763/images_elzno3.jpg" alt='pesapal logo' />

              <div className="space-y-3 pt-2">
                <button
                  onClick={handleProceedToCheckout}
                  className="w-full bg-gradient-to-r from-emerald-950 to-emerald-900 hover:from-emerald-900 hover:to-emerald-900 text-white font-bold uppercase tracking-wider text-xs py-4 rounded-xl transition-all shadow-md hover:shadow-emerald-950/10 flex items-center justify-center gap-2 border border-amber-400/20 active:scale-[0.99]"
                >
                  <FaCreditCard className="text-amber-400" /> Secure Checkout Pipeline
                </button>
              </div>
              
              <div className="text-center bg-slate-50 rounded-xl p-3 border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider inline-flex items-center gap-1.5 justify-center">
                  🔒 End-to-End Encrypted Handshakes via Pesapal API
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;