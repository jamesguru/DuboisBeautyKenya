import { useState, useEffect, useMemo } from "react";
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
  FaChevronRight,
  FaTimes,
  FaUpload,
  FaSpinner,
  FaYoutube,
} from "react-icons/fa";
import { userRequest } from "../requestMethods";

const CLOUDINARY_CLOUD_NAME = "dap91fhxh";
const CLOUDINARY_UPLOAD_PRESET = "uploads";

const SKIN_TYPE_OPTIONS = ["Dry", "Normal", "Combination", "Oily", "Sensitive"];
const AGE_BRACKET_OPTIONS = ["20-30", "30-40", "50-60+", "All Ages"];
const CONCERN_OPTIONS = [
  "Glow",
  "Acne",
  "Hyperpigmentation",
  "Large Pores / Texture",
  "Dullness / Uneven Tone",
  "Razor Bumps / Ingrown Hairs",
];
const BADGE_OPTIONS = ["", "BEST VALUE", "POPULAR", "PREMIUM", "NEW", "BEST SELLER"];

const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match
    ? `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0`
    : null;
};

const EMPTY_FORM = {
  name: "",
  sku: "",
  description: "",
  image: "",
  videoUrl: "",
  badge: "",
  originalPrice: "",
  discountedPrice: "",
  ageBracket: "All Ages",
  skintype: [],
  concern: ["Glow"],
  bonusGift: "FREE Luxury Hand Cream + Printed 2-3 Page AM/PM Routine Timetable",
  stockLeft: 5,
  isPrebuilt: true,
  products: [],
};

const Bundles = () => {
  const [bundles, setBundles] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const showNotice = (text, type = "success") => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 3500);
  };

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

  const getProducts = async () => {
    try {
      const res = await userRequest.get("/products?paginate=false");
      const payload = res.data;
      const productsData = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.products)
        ? payload.products
        : Array.isArray(payload?.data)
        ? payload.data
        : [];
      setAllProducts(productsData);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    getBundles();
    getProducts();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeTab]);

  const filteredStoreProducts = useMemo(() => {
    if (!productSearch.trim()) return allProducts.slice(0, 12);
    const q = productSearch.toLowerCase();
    return allProducts.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.categories?.some((c) => c.toLowerCase().includes(q))
    );
  }, [allProducts, productSearch]);

  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: data,
        }
      );

      if (!uploadRes.ok) {
        throw new Error("Image upload failed. Check your Cloudinary upload preset.");
      }

      const json = await uploadRes.json();
      setFormData((prev) => ({ ...prev, image: json.secure_url }));
      showNotice("Hero image uploaded successfully!");
    } catch (err) {
      console.error("Upload error:", err);
      showNotice(
        "Upload failed. Verify CLOUDINARY_UPLOAD_PRESET or paste an image URL.",
        "error"
      );
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleAddProductToForm = (product) => {
    setFormData((prev) => {
      const exists = prev.products.some(
        (item) => (item.productId?._id || item.productId) === product._id
      );
      if (exists) {
        showNotice(`${product.title} is already in this bundle.`, "error");
        return prev;
      }

      const newItem = {
        productId: product._id,
        title: product.title,
        desc: product.desc || "",
        img: Array.isArray(product.img) ? product.img : [product.img].filter(Boolean),
        originalPrice: Number(product.originalPrice || product.discountedPrice || 0),
        discountedPrice: Number(product.discountedPrice || product.originalPrice || 0),
        quantity: 1,
      };

      const updatedProducts = [...prev.products, newItem];
      const computedOriginal = updatedProducts.reduce(
        (sum, p) => sum + Number(p.originalPrice || 0) * Number(p.quantity || 1),
        0
      );

      return {
        ...prev,
        products: updatedProducts,
        originalPrice: computedOriginal,
      };
    });
  };

  const handleRemoveProductFromForm = (productId) => {
    setFormData((prev) => {
      const updatedProducts = prev.products.filter(
        (item) => (item.productId?._id || item.productId) !== productId
      );
      const computedOriginal = updatedProducts.reduce(
        (sum, p) => sum + Number(p.originalPrice || 0) * Number(p.quantity || 1),
        0
      );
      return {
        ...prev,
        products: updatedProducts,
        originalPrice: computedOriginal,
      };
    });
  };

  const openCreateModal = () => {
    setEditingId(null);
    setProductSearch("");
    setFormData(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (bundle) => {
    setEditingId(bundle._id);
    setProductSearch("");
    const normalizedProducts = (bundle.products || []).map((p) => ({
      productId: p.productId?._id || p.productId,
      title: p.title || p.productId?.title || "Product",
      desc: p.desc || p.productId?.desc || "",
      img: p.img || p.productId?.img || [],
      originalPrice: Number(p.originalPrice ?? p.productId?.originalPrice ?? 0),
      discountedPrice: Number(
        p.discountedPrice ?? p.productId?.discountedPrice ?? p.originalPrice ?? 0
      ),
      quantity: Number(p.quantity || 1),
    }));

    setFormData({
      name: bundle.name || "",
      sku: bundle.sku || "",
      description: bundle.description || "",
      image: bundle.image || "",
      videoUrl: bundle.videoUrl || "",
      badge: bundle.badge || "",
      originalPrice: bundle.originalPrice ?? "",
      discountedPrice: bundle.discountedPrice ?? "",
      ageBracket: bundle.ageBracket || "All Ages",
      skintype: Array.isArray(bundle.skintype) ? bundle.skintype : [],
      concern:
        Array.isArray(bundle.concern) && bundle.concern.length > 0
          ? bundle.concern
          : ["Glow"],
      bonusGift:
        bundle.bonusGift ||
        "FREE Luxury Hand Cream + Printed 2-3 Page AM/PM Routine Timetable",
      stockLeft: bundle.stockLeft ?? 5,
      isPrebuilt: bundle.isPrebuilt ?? true,
      products: normalizedProducts,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setProductSearch("");
    setFormData(EMPTY_FORM);
  };

  const toggleMultiSelect = (field, value) => {
    setFormData((prev) => {
      const exists = prev[field].includes(value);
      const updated = exists
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value];
      return { ...prev, [field]: updated };
    });
  };

  const handleSaveBundle = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.description.trim() || !formData.image.trim()) {
      showNotice("Name, description, and hero image are required.", "error");
      return;
    }

    if (formData.videoUrl.trim() && !getYouTubeEmbedUrl(formData.videoUrl.trim())) {
      showNotice("Please enter a valid YouTube video URL (watch, youtu.be, or shorts).", "error");
      return;
    }

    const payload = {
      ...formData,
      videoUrl: formData.videoUrl.trim(),
      badge: formData.badge || null,
      originalPrice: Number(formData.originalPrice) || 0,
      discountedPrice: Number(formData.discountedPrice) || 0,
      stockLeft: Number(formData.stockLeft) || 0,
      concern: formData.concern.length > 0 ? formData.concern : ["Glow"],
      products: formData.products.map((p) => ({
        productId: p.productId?._id || p.productId,
        title: p.title,
        desc: p.desc,
        img: p.img,
        originalPrice: Number(p.originalPrice || 0),
        discountedPrice: Number(p.discountedPrice || 0),
        quantity: Number(p.quantity || 1),
      })),
    };

    setIsSaving(true);
    try {
      if (editingId) {
        const res = await userRequest.put(`/bundles/${editingId}`, payload);
        setBundles((prev) =>
          prev.map((b) => (b._id === editingId ? res.data : b))
        );
        showNotice("Bundle updated successfully!");
      } else {
        const res = await userRequest.post("/bundles", payload);
        setBundles((prev) => [res.data, ...prev]);
        showNotice("New bundle created successfully!");
      }
      closeModal();
    } catch (error) {
      console.error("Save bundle error:", error);
      showNotice(
        error.response?.data?.message || "Failed to save bundle.",
        "error"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSeedAllReviews = async () => {
    if (
      !window.confirm(
        "Populate starter marketing reviews on all prebuilt bundles that currently have 0 reviews?"
      )
    ) {
      return;
    }
    try {
      const res = await userRequest.post("/bundles/all/seed-reviews");
      showNotice(res.data.message || "Starter reviews added!");
      getBundles();
    } catch (error) {
      showNotice("Failed to seed starter reviews.", "error");
    }
  };

  const totalBundles = bundles.length;
  const prebuiltBundles = bundles.filter((bundle) => bundle.isPrebuilt).length;
  const customBundles = bundles.filter((bundle) => !bundle.isPrebuilt).length;
  const totalRevenue = bundles.reduce((total, bundle) => {
    return total + (bundle.discountedPrice || 0) * (bundle.sales || 0);
  }, 0);

  const filteredBundles = bundles.filter((bundle) => {
    const matchesSearch =
      !searchTerm ||
      bundle.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bundle.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bundle.sku?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "prebuilt" ? bundle.isPrebuilt : !bundle.isPrebuilt);

    return matchesSearch && matchesTab;
  });

  const totalPages = Math.max(1, Math.ceil(filteredBundles.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const paginatedBundles = filteredBundles.slice(startIndex, startIndex + itemsPerPage);

  const getBadgeStyle = (badge) => {
    switch (badge) {
      case "BEST VALUE":
      case "BEST SELLER":
        return "bg-[#023020] text-[#D4AF37] border border-[#D4AF37]";
      case "POPULAR":
        return "bg-[#D4AF37] text-[#023020]";
      case "PREMIUM":
        return "bg-[#023020] text-white border border-white/30";
      case "NEW":
        return "bg-emerald-800 text-white";
      default:
        return "bg-[#023020]/90 text-[#D4AF37]";
    }
  };

  const calculateSavings = (bundle) => {
    return (bundle.originalPrice || 0) - (bundle.discountedPrice || 0);
  };

  const handleDeleteBundle = async (bundleId, bundleName) => {
    if (window.confirm(`Are you sure you want to delete "${bundleName}"?`)) {
      try {
        await userRequest.delete(`/bundles/${bundleId}`);
        setBundles((prev) => prev.filter((bundle) => bundle._id !== bundleId));
        showNotice("Bundle deleted successfully.");
      } catch (error) {
        console.error("Error deleting bundle:", error);
        showNotice("Failed to delete bundle.", "error");
      }
    }
  };

  const formatPrice = (price) => `KES ${(price || 0).toLocaleString()}`;
  const previewEmbedUrl = getYouTubeEmbedUrl(formData.videoUrl);

  return (
    <div className="flex-1 p-6 md:p-10 bg-[#FAF9F6] min-h-screen relative">
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-[60] flex items-center gap-3 px-5 py-3.5 rounded-sm shadow-2xl border text-xs font-bold uppercase tracking-wider transition-all ${
            notification.type === "error"
              ? "bg-red-900 text-white border-red-400"
              : "bg-[#023020] text-[#D4AF37] border-[#D4AF37]"
          }`}
        >
          {notification.type === "error" ? <FaExclamationCircle /> : <FaCheckCircle />}
          <span>{notification.text}</span>
        </div>
      )}

      {/* ADD / EDIT BUNDLE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-sm shadow-2xl border border-[#D4AF37]/40 overflow-hidden my-8">
            <div className="bg-[#023020] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
                  Dubois Admin Suite
                </p>
                <h2 className="text-xl font-serif font-bold">
                  {editingId ? "Edit Bundle, Video & Products" : "Add New Bundle"}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="text-white/70 hover:text-[#D4AF37] text-lg p-1"
              >
                <FaTimes />
              </button>
            </div>

            <form
              onSubmit={handleSaveBundle}
              className="p-6 space-y-5 max-h-[80vh] overflow-y-auto"
            >
              {/* Name & SKU */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                    Bundle Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Dry Skin Glow & Hydrate"
                    className="w-full border border-[#023020]/20 px-3 py-2.5 text-sm rounded-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                    SKU Code
                  </label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="e.g. DB-DRY-20"
                    className="w-full border border-[#023020]/20 px-3 py-2.5 text-sm rounded-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                  Description *
                </label>
                <textarea
                  rows="2"
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Short benefit-focused summary..."
                  className="w-full border border-[#023020]/20 px-3 py-2.5 text-sm rounded-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              {/* HERO IMAGE UPLOAD + URL FALLBACK */}
              <div className="bg-[#FAF9F6] border border-[#023020]/15 p-4 rounded-sm space-y-3">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020]">
                  Hero Image (Upload File or Paste URL) *
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#023020] text-[#D4AF37] text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer hover:bg-[#05402a] transition">
                    {isUploadingImage ? (
                      <>
                        <FaSpinner className="animate-spin" /> Uploading...
                      </>
                    ) : (
                      <>
                        <FaUpload /> Upload Image
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      disabled={isUploadingImage}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="Or paste image URL (https://...)"
                    className="flex-1 w-full border border-[#023020]/20 bg-white px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                {formData.image && (
                  <div className="relative w-full h-40 rounded-sm overflow-hidden border border-[#023020]/10 bg-white">
                    <img
                      src={formData.image}
                      alt="Hero preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, image: "" })}
                      className="absolute top-2 right-2 bg-red-700 text-white p-1.5 rounded-sm text-xs hover:bg-red-800"
                      title="Remove image"
                    >
                      <FaTimes />
                    </button>
                  </div>
                )}
              </div>

              {/* YOUTUBE HOW-TO VIDEO URL + LIVE PREVIEW */}
              <div className="bg-[#FAF9F6] border border-[#023020]/15 p-4 rounded-sm space-y-3">
                <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#023020]">
                  <FaYoutube className="text-red-600 text-sm" />
                  How-To YouTube Video URL (Optional)
                </label>
                <input
                  type="text"
                  value={formData.videoUrl}
                  onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/... or Shorts link"
                  className="w-full border border-[#023020]/20 bg-white px-3 py-2.5 text-sm rounded-sm focus:outline-none focus:border-[#D4AF37]"
                />
                {formData.videoUrl.trim() && !previewEmbedUrl && (
                  <p className="text-[11px] text-red-600 font-medium">
                    Invalid YouTube link. Please paste a standard watch, youtu.be, or Shorts URL.
                  </p>
                )}
                {previewEmbedUrl && (
                  <div className="aspect-video w-full rounded-sm overflow-hidden border border-[#D4AF37]/40 bg-black">
                    <iframe
                      src={previewEmbedUrl}
                      title="YouTube How-To Video Preview"
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>

              {/* INCLUDE PRODUCTS IN BUNDLE */}
              <div className="bg-[#FAF9F6] border border-[#023020]/15 p-4 rounded-sm space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#023020]">
                    Bundle Products ({formData.products.length} included)
                  </label>
                  <span className="text-[10px] text-[#023020]/60">
                    Adding products auto-updates Original Price
                  </span>
                </div>

                {formData.products.length > 0 && (
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {formData.products.map((p) => {
                      const pid = p.productId?._id || p.productId;
                      return (
                        <div
                          key={pid}
                          className="flex items-center gap-3 bg-white border border-[#023020]/10 p-2 rounded-sm"
                        >
                          <img
                            src={Array.isArray(p.img) ? p.img[0] : p.img}
                            alt={p.title}
                            className="w-10 h-10 object-cover rounded-sm bg-[#FAF9F6]"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#023020] truncate">
                              {p.title}
                            </p>
                            <p className="text-[10px] text-[#D4AF37] font-bold">
                              KSh {Number(p.originalPrice || 0).toLocaleString()}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveProductFromForm(pid)}
                            className="px-2.5 py-1 text-[10px] font-bold uppercase text-red-700 bg-red-50 rounded-sm hover:bg-red-700 hover:text-white transition"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search store products to add to this bundle..."
                    className="w-full pl-8 pr-3 py-2 bg-white border border-[#023020]/20 rounded-sm text-xs focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                  {filteredStoreProducts.map((prod) => {
                    const alreadyAdded = formData.products.some(
                      (item) => (item.productId?._id || item.productId) === prod._id
                    );
                    return (
                      <button
                        key={prod._id}
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() => handleAddProductToForm(prod)}
                        className={`flex items-center gap-2.5 p-2 rounded-sm border text-left transition ${
                          alreadyAdded
                            ? "bg-emerald-50 border-emerald-200 opacity-70 cursor-default"
                            : "bg-white border-[#023020]/10 hover:border-[#D4AF37]"
                        }`}
                      >
                        <img
                          src={Array.isArray(prod.img) ? prod.img[0] : prod.img}
                          alt={prod.title}
                          className="w-9 h-9 object-cover rounded-sm"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-bold text-[#023020] truncate">
                            {prod.title}
                          </p>
                          <p className="text-[10px] text-[#023020]/60">
                            KSh {Number(prod.originalPrice || prod.discountedPrice || 0).toLocaleString()}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold text-[#D4AF37] px-1.5">
                          {alreadyAdded ? "✓" : "+ Add"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pricing, Badge & Stock */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                    Original (KSh)
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.originalPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, originalPrice: e.target.value })
                    }
                    className="w-full border border-[#023020]/20 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                    Sale Price (KSh)
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.discountedPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, discountedPrice: e.target.value })
                    }
                    className="w-full border border-[#023020]/20 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                    Stock Left
                  </label>
                  <input
                    type="number"
                    value={formData.stockLeft}
                    onChange={(e) =>
                      setFormData({ ...formData, stockLeft: e.target.value })
                    }
                    className="w-full border border-[#023020]/20 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                    Badge
                  </label>
                  <select
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    className="w-full border border-[#023020]/20 px-2 py-2 text-sm rounded-sm bg-white focus:outline-none focus:border-[#D4AF37]"
                  >
                    {BADGE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt || "None"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Target Age Bracket */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-2">
                  Target Age Bracket
                </label>
                <div className="flex flex-wrap gap-2">
                  {AGE_BRACKET_OPTIONS.map((age) => (
                    <button
                      type="button"
                      key={age}
                      onClick={() => setFormData({ ...formData, ageBracket: age })}
                      className={`px-3.5 py-2 text-xs font-bold rounded-sm border transition-all ${
                        formData.ageBracket === age
                          ? "bg-[#023020] text-[#D4AF37] border-[#023020]"
                          : "bg-[#FAF9F6] text-[#023020]/70 border-[#023020]/15 hover:border-[#D4AF37]"
                      }`}
                    >
                      {age === "All Ages" ? "All Ages (Concern)" : `${age} yrs`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Matching Skin Type */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-2">
                  Matching Skin Type(s)
                </label>
                <div className="flex flex-wrap gap-2">
                  {SKIN_TYPE_OPTIONS.map((st) => {
                    const active = formData.skintype.includes(st);
                    return (
                      <button
                        type="button"
                        key={st}
                        onClick={() => toggleMultiSelect("skintype", st)}
                        className={`px-3.5 py-2 text-xs font-bold rounded-sm border transition-all ${
                          active
                            ? "bg-[#023020] text-[#D4AF37] border-[#023020]"
                            : "bg-[#FAF9F6] text-[#023020]/70 border-[#023020]/15 hover:border-[#D4AF37]"
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target Concerns */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                  Target Concern(s)
                </label>
                <p className="text-[11px] text-[#023020]/60 mb-2">
                  Leave empty to automatically default to <strong>Glow</strong>.
                </p>
                <div className="flex flex-wrap gap-2">
                  {CONCERN_OPTIONS.map((c) => {
                    const active = formData.concern.includes(c);
                    return (
                      <button
                        type="button"
                        key={c}
                        onClick={() => toggleMultiSelect("concern", c)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-sm border transition-all ${
                          active
                            ? "bg-[#D4AF37] text-[#023020] border-[#D4AF37]"
                            : "bg-[#FAF9F6] text-[#023020]/70 border-[#023020]/15 hover:border-[#D4AF37]"
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bonus Gift */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#023020] mb-1">
                  Bonus Gift Note
                </label>
                <input
                  type="text"
                  value={formData.bonusGift}
                  onChange={(e) =>
                    setFormData({ ...formData, bonusGift: e.target.value })
                  }
                  className="w-full border border-[#023020]/20 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#023020]/10">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-5 py-2.5 border border-[#023020]/20 text-[#023020] text-xs font-bold uppercase tracking-wider rounded-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploadingImage}
                  className="px-6 py-2.5 bg-[#023020] text-[#D4AF37] text-xs font-bold uppercase tracking-wider rounded-sm hover:bg-[#05402a] transition-all disabled:opacity-60"
                >
                  {isSaving
                    ? "Saving..."
                    : editingId
                    ? "Update Bundle"
                    : "Create Bundle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8 pb-6 border-b border-[#023020]/10">
          <div>
            <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-1">
              Dubois Admin Suite
            </span>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#023020]">
              Beauty Bundles &amp; Sets
            </h1>
            <p className="text-sm text-[#023020]/65 mt-1">
              Upload hero images, attach YouTube how-to videos, pick products &amp; set matching rules.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleSeedAllReviews}
              className="inline-flex items-center px-4 py-3 border border-[#D4AF37] bg-[#D4AF37]/10 text-[#023020] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#D4AF37] transition-all"
            >
              <FaStar className="mr-2 text-[#D4AF37]" />
              Seed Starter Ratings
            </button>
            <button
              onClick={getBundles}
              className="inline-flex items-center px-4 py-3 border border-[#023020]/20 bg-white text-[#023020] rounded-sm text-xs font-bold uppercase tracking-wider hover:border-[#023020] transition-all"
            >
              <FaSync className={`mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={openCreateModal}
              className="bg-[#023020] text-[#D4AF37] px-5 py-3 rounded-sm hover:bg-[#05402a] transition-all flex items-center justify-center space-x-2 text-xs font-bold uppercase tracking-wider shadow-md"
            >
              <FaPlus className="text-xs" />
              <span>Create New Bundle</span>
            </button>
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

        {/* Filters & Search Toolbar */}
        <div className="bg-white rounded-sm shadow-sm border border-[#023020]/10 p-5 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-4 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === "all"
                    ? "bg-[#023020] text-[#D4AF37]"
                    : "bg-[#FAF9F6] text-[#023020]/70 hover:text-[#023020]"
                }`}
              >
                All Bundles ({totalBundles})
              </button>
              <button
                onClick={() => setActiveTab("prebuilt")}
                className={`px-4 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === "prebuilt"
                    ? "bg-[#023020] text-[#D4AF37]"
                    : "bg-[#FAF9F6] text-[#023020]/70 hover:text-[#023020]"
                }`}
              >
                Prebuilt ({prebuiltBundles})
              </button>
              <button
                onClick={() => setActiveTab("custom")}
                className={`px-4 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === "custom"
                    ? "bg-[#023020] text-[#D4AF37]"
                    : "bg-[#FAF9F6] text-[#023020]/70 hover:text-[#023020]"
                }`}
              >
                Custom ({customBundles})
              </button>
            </div>

            <div className="relative w-full md:w-80">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
              <input
                type="text"
                placeholder="Search by name, SKU, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-[#FAF9F6] border border-[#023020]/15 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Loading / Grid / Empty */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedBundles.map((bundle) => {
                const savings = calculateSavings(bundle);
                const displayConcerns =
                  Array.isArray(bundle.concern) && bundle.concern.length > 0
                    ? bundle.concern
                    : ["Glow"];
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
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#D4AF37]">
                          <span className="font-serif text-4xl font-bold">DB</span>
                          <span className="text-[10px] tracking-[0.3em] uppercase mt-1">Bundle Set</span>
                        </div>
                      )}

                      <div
                        className={`absolute top-3 left-3 px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider ${
                          bundle.isPrebuilt
                            ? "bg-[#023020]/90 text-[#D4AF37] border border-[#D4AF37]/40"
                            : "bg-white/95 text-[#023020] border border-[#023020]/20"
                        }`}
                      >
                        {bundle.sku || (bundle.isPrebuilt ? "Prebuilt" : "Custom")}
                      </div>

                      {bundle.badge && (
                        <div
                          className={`absolute top-3 right-3 px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider shadow ${getBadgeStyle(
                            bundle.badge
                          )}`}
                        >
                          {bundle.badge}
                        </div>
                      )}

                      {savings > 0 && (
                        <div className="absolute bottom-3 left-3 bg-[#D4AF37] text-[#023020] px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase tracking-wider shadow">
                          Save KES {savings.toLocaleString()}
                        </div>
                      )}

                      {bundle.videoUrl && getYouTubeEmbedUrl(bundle.videoUrl) && (
                        <div className="absolute bottom-3 right-3 bg-red-600 text-white px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider shadow flex items-center gap-1">
                          <FaYoutube /> Video
                        </div>
                      )}
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <h3 className="font-serif font-bold text-xl text-[#023020] mb-1.5 line-clamp-1">
                        {bundle.name}
                      </h3>
                      <p className="text-[#023020]/65 text-xs mb-3 line-clamp-2 leading-relaxed">
                        {bundle.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-3">
                        <span className="bg-[#023020] text-[#D4AF37] px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase">
                          {bundle.ageBracket === "All Ages" || !bundle.ageBracket
                            ? "All Ages"
                            : `${bundle.ageBracket} yrs`}
                        </span>
                        {bundle.skintype?.map((s) => (
                          <span
                            key={s}
                            className="bg-[#023020]/5 text-[#023020] px-2 py-0.5 rounded-sm text-[10px] font-semibold"
                          >
                            {s}
                          </span>
                        ))}
                        {displayConcerns.map((c) => (
                          <span
                            key={c}
                            className="bg-[#D4AF37]/20 text-[#023020] px-2 py-0.5 rounded-sm text-[10px] font-semibold"
                          >
                            {c}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-baseline justify-between mb-3 pb-3 border-b border-[#023020]/10">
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
                        <div className="flex items-center space-x-1 text-[#D4AF37]">
                          <FaStar className="text-xs" />
                          <span className="text-xs font-bold text-[#023020]">
                            {bundle.averageRating || 4.5} ({bundle.numReviews || 1})
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#023020]/70 mb-4">
                        <div className="flex items-center space-x-1.5 font-medium">
                          <FaBoxOpen className="text-[#D4AF37]" />
                          <span>{bundle.products?.length || 0} items</span>
                        </div>
                        <div className="flex items-center space-x-1.5 font-medium">
                          <FaUsers className="text-[#D4AF37]" />
                          <span>
                            {bundle.sales || 0} sold • {bundle.stockLeft ?? 5} left
                          </span>
                        </div>
                      </div>

                      <div className="mt-auto flex space-x-2.5 pt-2">
                        <button
                          onClick={() => openEditModal(bundle)}
                          className="flex-1 bg-[#023020] text-[#D4AF37] py-2.5 rounded-sm hover:bg-[#05402a] transition-colors flex items-center justify-center space-x-1.5 text-xs font-bold uppercase tracking-wider"
                        >
                          <FaEdit className="text-xs" />
                          <span>Edit</span>
                        </button>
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
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="px-3 py-2 rounded-sm border border-[#023020]/20 bg-white text-[#023020] text-xs font-bold uppercase tracking-wider hover:border-[#023020] disabled:opacity-40 inline-flex items-center gap-1"
                  >
                    <FaChevronLeft className="text-[10px]" /> Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safeCurrentPage === totalPages}
                    className="px-3 py-2 rounded-sm border border-[#023020]/20 bg-white text-[#023020] text-xs font-bold uppercase tracking-wider hover:border-[#023020] disabled:opacity-40 inline-flex items-center gap-1"
                  >
                    Next <FaChevronRight className="text-[10px]" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-14">
            <div className="bg-white rounded-sm shadow-md border border-[#023020]/10 p-10 max-w-md mx-auto">
              <div className="w-16 h-16 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center mx-auto mb-5">
                <FaGift className="text-2xl" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-[#023020] mb-2">
                {bundles.length === 0 ? "No Bundles Created Yet" : "No Bundles Found"}
              </h3>
              <p className="text-sm text-[#023020]/65 mb-6">
                {bundles.length === 0
                  ? "Get started by creating your first skincare bundle set."
                  : "Try adjusting your search or filter criteria."}
              </p>
              <button
                onClick={openCreateModal}
                className="bg-[#023020] text-[#D4AF37] px-6 py-3 rounded-sm hover:bg-[#05402a] transition-colors inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider shadow"
              >
                <FaPlus className="text-xs" />
                <span>Create Bundle</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bundles;